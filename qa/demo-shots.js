// Captures screenshots of the primary use case from the running dev app for the Phase 5 deck and demo video.
// Run (app must be running): node demo-shots.js <output-folder>
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");
const OUT = process.argv[2] || path.join(__dirname, "results", "demo");
fs.mkdirSync(OUT, { recursive: true });
const BASE = "http://localhost:5173";
const README = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8");
const pw = (role) => { const row = README.split("\n").find((l) => l.trim().endsWith("| " + role + " |")); return [...row.matchAll(/`([^`]+)`/g)].map((x) => x[1])[1]; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true,
    args: ["--no-first-run"], defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1.5 } });
  const page = await browser.newPage();
  const go = (p) => page.goto(BASE + p, { waitUntil: "networkidle0" });
  const shot = async (name, opts = {}) => { await sleep(500); await page.screenshot({ path: path.join(OUT, name + ".png"), ...opts }); console.log("saved", name); };
  const status = () => page.waitForSelector('[role="status"]', { timeout: 10000 });
  const signOut = async () => { await go("/"); await page.evaluate(() => sessionStorage.clear()); };
  const login = async (email, password, snap) => {
    await signOut(); await go("/login");
    await page.type('input[type="email"]', email); await page.type('input[type="password"]', password);
    if (snap) await shot(snap);
    await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }).catch(() => {}), page.click('button[type="submit"]')]);
    await sleep(400);
  };
  const scrollTo = (text) => page.evaluate((t) => {
    const el = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6,p,span,div")].find((e) => e.childElementCount === 0 && e.textContent.trim().startsWith(t));
    if (el) el.scrollIntoView({ block: "start" }); window.scrollBy(0, -80);
  }, text);

  // Consumer, no login
  await signOut(); await go("/"); await shot("01-landing");
  await go("/check/TG-DEMO-CLONED"); await status(); await shot("02-public-check");

  // Manufacturer: product, batch, tags, QR labels
  await login("manufacturer@demo.local", pw("MANUFACTURER"), "03-login");
  await shot("04-dashboard");
  await go("/products");
  await page.type("::-p-aria(Name)", "Amoxicillin 500 mg"); await page.type("::-p-aria(Product type)", "pharma");
  await page.click("::-p-text(Create)"); await sleep(1200);
  const rows = await page.$$("tbody tr"); await (await rows[rows.length - 1].$("button")).click(); await sleep(800);
  await page.type("::-p-aria(Batch label)", "AMX-2026-12"); await page.click("::-p-text(Add batch)"); await sleep(1000);
  const issue = await page.$$("::-p-text(Issue tags)"); await issue[issue.length - 1].click(); await sleep(1200);
  const ids = await page.evaluate(() => (document.querySelector("pre")?.innerText || "").split("\n").filter(Boolean));
  const tag = ids[0];
  await page.evaluate(() => document.querySelector("pre")?.scrollIntoView({ block: "center" }));
  await shot("05-products");
  const qr = await page.$$("::-p-text(QR labels)"); await qr[qr.length - 1].click();
  await page.waitForSelector('[aria-label^="QR label for"]', { timeout: 10000 }); await shot("06-qr-labels");

  // Scan console: the same new tag at Boston, then Chicago seconds later
  await go("/scan");
  const pick = async (label, option) => { await page.click(`::-p-aria(${label})`); await sleep(300); await page.click(`::-p-text(${option})`); await sleep(300); };
  const scan = async (cp, snap) => {
    const box = await page.$("::-p-aria(Tag ID)"); await box.click({ clickCount: 3 }); await box.type(tag);
    await pick("Checkpoint", cp); if (snap) await shot(snap);
    await page.click('button[type="submit"]'); await sleep(1200);
  };
  await scan("Factory (Boston, MA)", "07-scan-console");
  await scan("Pharmacy (Chicago, IL)"); await shot("08-scan-saved");
  await go("/verify/" + tag); await status(); await shot("09-verify-new-tag");

  // Staff verification of the demo scenarios
  await login("admin@traceguard.local", pw("ADMIN"));
  await go("/verify/TG-DEMO-GENUINE"); await status(); await shot("10-verify-authentic");
  await scrollTo("Ledger timeline"); await shot("11-ledger-timeline");
  await go("/verify/TG-DEMO-DETOUR"); await status(); await shot("12-verify-suspect");
  await go("/verify/TG-DEMO-TAMPERED"); await status(); await shot("13-verify-tampered");
  await go("/alerts"); await page.waitForSelector("tbody tr"); await shot("14-alerts");
  await go("/analytics"); await page.waitForSelector('[aria-label="Verdict distribution"]'); await sleep(800); await shot("15-analytics");
  await go("/reports"); await shot("16-reports");
  await go("/admin"); await sleep(800); await scrollTo("Route policies"); await shot("17-admin-route-policy");
  fs.writeFileSync(path.join(OUT, "tag.txt"), tag);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
