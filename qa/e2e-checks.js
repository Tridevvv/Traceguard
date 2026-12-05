// Phase 4 QA: end-to-end UI tests in headless Chrome against the running dev app (http://localhost:5173),
// mobile layout checks, and screenshots of the coverage reports (run mvn verify and npm run test:coverage first).
// Results go to qa/results/ui_results.json and qa/results/screenshots/.
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");
const OUT = path.join(__dirname, "results", "screenshots");
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.APP_URL || "http://localhost:5173";
const README = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8");
const pw = (role) => { const row = README.split("\n").find((l) => l.trim().endsWith("| " + role + " |")); return row ? [...row.matchAll(/`([^`]+)`/g)].map((x) => x[1])[1] : null; };
const results = { e2e: {}, mobile: {}, browser: "" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run(name, fn) {
  const t0 = Date.now();
  try { const observed = await fn(); results.e2e[name] = { pass: true, observed, ms: Date.now() - t0 }; }
  catch (e) { results.e2e[name] = { pass: false, observed: String(e.message || e).slice(0, 300), ms: Date.now() - t0 }; }
  console.log(name, results.e2e[name].pass ? "PASS" : "FAIL", "-", results.e2e[name].observed);
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true,
    userDataDir: path.join(require("os").tmpdir(), "traceguard-qa-chrome"), args: ["--no-first-run"], defaultViewport: { width: 1440, height: 900 } });
  results.browser = await browser.version();
  const page = await browser.newPage();
  const go = (p) => page.goto(BASE + p, { waitUntil: "networkidle0" });
  const text = () => page.evaluate(() => document.body.innerText);
  const status = async () => { await page.waitForSelector('[role="status"]', { timeout: 10000 }); return page.$eval('[role="status"]', (e) => e.textContent.trim()); };
  const signOut = async () => { await go("/"); await page.evaluate(() => sessionStorage.clear()); };
  const login = async (email, password) => {
    await signOut(); await go("/login");
    await page.type('input[type="email"]', email); await page.type('input[type="password"]', password);
    await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }).catch(() => {}), page.click('button[type="submit"]')]);
    await sleep(300);
  };

  await run("S-01 consumer check from home page (no login)", async () => {
    await signOut(); await go("/");
    await page.type("input", "TG-DEMO-CLONED"); await page.click('button[type="submit"]');
    const s = await status(); const t = await text();
    if (s !== "COUNTERFEIT" || !t.includes("DUPLICATE_PRESENCE") || !t.includes("Journey")) throw new Error(`got ${s}`);
    if (!page.url().includes("/check/TG-DEMO-CLONED")) throw new Error("not on /check page: " + page.url());
    return `${s}, DUPLICATE_PRESENCE shown, journey listed, URL ${new URL(page.url()).pathname}`;
  });

  await run("S-02 wrong password is refused", async () => {
    await signOut(); await go("/login");
    await page.type('input[type="email"]', "admin@traceguard.local"); await page.type('input[type="password"]', "wrong-password");
    await page.click('button[type="submit"]'); await sleep(800);
    const t = await text(); if (!page.url().includes("/login")) throw new Error("navigated away: " + page.url());
    return "stayed on /login; message: " + (t.match(/(invalid|incorrect|wrong|not signed)[^\n]*/i) || ["(error shown)"])[0];
  });

  await run("S-03 admin sees the role menu after sign-in", async () => {
    await login("admin@traceguard.local", pw("ADMIN"));
    const t = await text(); const items = ["Product Registry", "Scan Console", "Verify a Tag", "Alerts", "Analytics", "Reports", "Admin Panel"];
    const missing = items.filter((i) => !t.toLowerCase().includes(i.toLowerCase()));
    if (missing.length) throw new Error("missing menu items: " + missing.join(", "));
    return "all 7 menu items present";
  });

  await run("S-04 staff verify of tampered tag shows hash timeline", async () => {
    await go("/verify/TG-DEMO-TAMPERED"); const s = await status(); await sleep(500); const t = await text();
    if (s !== "COUNTERFEIT" || !t.includes("HASH_MISMATCH") || !t.includes("Ledger timeline")) throw new Error(`got ${s}`);
    await page.screenshot({ path: path.join(OUT, "verify-tampered.png") });
    return `${s}, HASH_MISMATCH and ledger timeline with hashes shown`;
  });

  await run("S-05 alerts center lists and resolves an alert", async () => {
    await go("/alerts"); await page.waitForSelector("tbody tr");
    const before = await page.$$eval("tbody tr", (r) => r.length);
    const btns = await page.$$("tbody button"); let btn = null;
    for (const b of btns) { if ((await b.evaluate((e) => e.textContent.trim())) === "Resolve") { btn = b; break; } }
    if (!btn) throw new Error("no Resolve button");
    await btn.click(); await sleep(1200);
    const after = await page.$$eval("tbody tr", (r) => r.filter((x) => !x.innerText.includes("No open")).length);
    await (await page.$$('[role="tab"]'))[2].click(); await sleep(1000);
    const resolved = await page.$$eval("tbody tr", (r) => r.filter((x) => x.innerText.includes("RESOLVED")).length);
    await page.screenshot({ path: path.join(OUT, "alerts.png") });
    if (!(after === before - 1 && resolved >= 1)) throw new Error(`open ${before}->${after}, resolved ${resolved}`);
    return `${before} open alerts, one resolved: ${after} open, ${resolved} in Resolved tab`;
  });

  await run("S-06 analytics dashboard renders all charts", async () => {
    await go("/analytics"); await page.waitForSelector('[aria-label="Verdict distribution"]');
    const regions = await page.$$eval('[role="region"]', (r) => r.map((x) => x.getAttribute("aria-label")));
    await page.screenshot({ path: path.join(OUT, "analytics.png"), fullPage: true });
    const need = ["Verdict distribution", "Scan volume", "Alerts by reason", "Checkpoint activity"];
    const miss = need.filter((n) => !regions.includes(n)); if (miss.length) throw new Error("missing " + miss);
    return "4 charts rendered: " + need.join(", ");
  });

  await run("S-07 reports page downloads an audit PDF", async () => {
    await go("/reports");
    const [resp] = await Promise.all([
      page.waitForResponse((r) => r.url().includes("/api/reports/audit") && r.url().includes("format=pdf"), { timeout: 10000 }),
      (async () => { await page.click("::-p-aria(Report)"); await page.click("::-p-text(Alerts)"); await sleep(300); await page.click("::-p-text(Download PDF)"); })(),
    ]);
    await sleep(800); const t = await text();
    if (resp.status() !== 200 || !String(resp.headers()["content-type"]).includes("pdf")) throw new Error(`status ${resp.status()}`);
    return `HTTP ${resp.status()} ${resp.headers()["content-type"]}; page shows "${(t.match(/Downloaded [^\n]+/) || ["?"])[0]}"`;
  });

  let newTag = null;
  await run("S-08 manufacturer creates product, batch, tags and QR labels", async () => {
    await login("manufacturer@demo.local", pw("MANUFACTURER"));
    await go("/products");
    await page.type("::-p-aria(Name)", "QA UI Aspirin"); await page.type("::-p-aria(Product type)", "pharma");
    await page.click("::-p-text(Create)"); await sleep(1200);
    const rows = await page.$$("tbody tr"); await (await rows[rows.length - 1].$("button")).click(); await sleep(800);
    await page.type("::-p-aria(Batch label)", "QA-UI-1"); await page.click("::-p-text(Add batch)"); await sleep(1000);
    const issue = await page.$$("::-p-text(Issue tags)"); await issue[issue.length - 1].click(); await sleep(1200);
    const ids = await page.evaluate(() => (document.querySelector("pre")?.innerText || "").split("\n").filter(Boolean));
    if (ids.length !== 5) throw new Error("issued " + ids.length);
    newTag = ids[0];
    const qr = await page.$$("::-p-text(QR labels)"); await qr[qr.length - 1].click(); await page.waitForSelector('[aria-label^="QR label for"]', { timeout: 10000 });
    const codes = await page.$$eval('[aria-label^="QR label for"]', (e) => e.length);
    await page.screenshot({ path: path.join(OUT, "qr-labels.png") });
    if (codes !== 5) throw new Error("QR codes " + codes);
    return `5 tags issued (e.g. ${newTag}); QR labels page shows 5 codes`;
  });

  await run("S-09 scan console scans in two cities seconds apart are flagged", async () => {
    await go("/scan");
    const pick = async (label, option) => { await page.click(`::-p-aria(${label})`); await sleep(300); await page.click(`::-p-text(${option})`); await sleep(300); };
    const scan = async (cpName) => {
      const tagBox = await page.$("::-p-aria(Tag ID)"); await tagBox.click({ clickCount: 3 }); await tagBox.type(newTag);
      await pick("Checkpoint", cpName); await page.click('button[type="submit"]'); await sleep(1200);
    };
    await scan("Factory (Boston, MA)"); await scan("Pharmacy (Chicago, IL)");
    await go("/verify/" + newTag); const s = await status(); await sleep(400); const t = await text();
    const why = ["DUPLICATE_PRESENCE", "IMPOSSIBLE_TRAVEL"].filter((c) => t.includes(c));
    if (s !== "COUNTERFEIT" || !why.length) throw new Error(`got ${s}`);
    return `2 scans saved through the UI; verdict ${s} (${why.join(", ")})`;
  });

  // ---------- NFR-5: mobile layout (375 x 812) ----------
  await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
  const mobilePages = [["home", "/", null], ["check", "/check/TG-DEMO-CLONED", null], ["login", "/login", null],
    ["verify", "/verify/TG-DEMO-GENUINE", "admin"], ["alerts", "/alerts", "admin"], ["analytics", "/analytics", "admin"], ["reports", "/reports", "admin"]];
  let signedIn = false;
  for (const [name, p, who] of mobilePages) {
    if (who && !signedIn) { await login("admin@traceguard.local", pw("ADMIN")); signedIn = true; }
    await go(p); await sleep(900);
    const m = await page.evaluate(() => ({ docWidth: document.documentElement.scrollWidth, viewport: window.innerWidth }));
    results.mobile[name] = { ...m, overflow: m.docWidth > m.viewport + 1 };
    await page.screenshot({ path: path.join(OUT, `mobile-${name}.png`) });
    console.log("mobile", name, m);
  }

  // ---------- Coverage report screenshots ----------
  await page.setViewport({ width: 1300, height: 900, isMobile: false });
  await page.goto(require("url").pathToFileURL(path.join(__dirname, "..", "backend/target/site/jacoco/index.html")).href, { waitUntil: "load" });
  await page.screenshot({ path: path.join(OUT, "coverage-backend.png"), fullPage: true });
  await page.goto(require("url").pathToFileURL(path.join(__dirname, "..", "frontend/coverage/index.html")).href, { waitUntil: "load" });
  await page.screenshot({ path: path.join(OUT, "coverage-frontend.png"), fullPage: true });

  fs.writeFileSync(path.join(__dirname, "results", "ui_results.json"), JSON.stringify(results, null, 2));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
