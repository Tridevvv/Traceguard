// Phase 4 QA: performance and security checks against the running dev backend (http://localhost:8080).
// Demo accounts are read from the project README (dev profile seed data only). Results go to qa/results/api_results.json.
// Run against a freshly started backend: the public rate-limit check needs an unused one-minute window.
const fs = require("fs");
const path = require("path");
const BASE = (process.env.API_URL || "http://localhost:8080") + "/api";
const README = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8");
const pw = (role) => {
  const row = README.split("\n").find((l) => l.trim().endsWith("| " + role + " |"));
  return row ? [...row.matchAll(/`([^`]+)`/g)].map((x) => x[1])[1] : null;
};
const now = () => Number(process.hrtime.bigint() / 1000n) / 1000; // ms
const pct = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))]; };
const results = {};

async function req(method, path, token, body) {
  const t0 = now();
  const res = await fetch(BASE + path, {
    method,
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: "Bearer " + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const ms = now() - t0;
  let data = null;
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("json")) data = await res.json().catch(() => null); else await res.arrayBuffer();
  return { status: res.status, data, ms, ct };
}
const login = async (email, password) => (await req("POST", "/auth/login", null, { email, password })).data.token;

async function pool(items, size, fn) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: size }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } }));
  return out;
}

(async () => {
  const admin = await login("admin@traceguard.local", pw("ADMIN"));
  const mfr = await login("manufacturer@demo.local", pw("MANUFACTURER"));
  const retailer = await login("retailer@demo.local", pw("MANUFACTURER")); if (!retailer) throw new Error("retailer login failed");
  const cps = (await req("GET", "/checkpoints", mfr)).data;
  const cp = (name) => cps.find((c) => c.name === name).id;

  // ---------- Setup: a pharma product with 400 tags ----------
  const prod = (await req("POST", "/products", mfr, { name: "QA Load Aspirin", productType: "pharma" })).data;
  const batch = (await req("POST", `/products/${prod.id}/batches`, mfr, { label: "QA-LOAD-1" })).data;
  let tags = [];
  for (let k = 0; k < 4; k++) tags = tags.concat((await req("POST", `/batches/${batch.id}/tags?count=100`, mfr)).data.tagIds);
  results.setup = { productId: prod.id, batchId: batch.id, tags: tags.length };

  // ---------- NFR-2: scan ingestion throughput ----------
  // Each tag gets Factory -> Warehouse -> Pharmacy in order (realistic, hours apart); tags run in parallel.
  const route = [["Factory", "REGISTERED", 30], ["Warehouse", "RECEIVED", 24], ["Pharmacy", "DELIVERED", 2]];
  const scanTimes = []; let scanErrors = 0;
  const t0 = now();
  await pool(tags, 25, async (tag) => {
    for (const [name, type, hoursAgo] of route) {
      const r = await req("POST", "/scans/simulate", mfr, { tagId: tag, checkpointId: cp(name), eventType: type, timestamp: new Date(Date.now() - hoursAgo * 3600e3).toISOString() });
      scanTimes.push(r.ms); if (r.status !== 201) scanErrors++;
    }
  });
  const secs = (now() - t0) / 1000;
  results.throughput = { scans: scanTimes.length, errors: scanErrors, seconds: +secs.toFixed(2), scansPerSecond: +(scanTimes.length / secs).toFixed(1),
    p50ms: +pct(scanTimes, 50).toFixed(1), p95ms: +pct(scanTimes, 95).toFixed(1), maxms: +Math.max(...scanTimes).toFixed(1), concurrency: 25 };

  // ---------- NFR-1: verification time (each call verifies a 3-event chain) ----------
  const vTimes = []; const verdicts = {};
  await pool(tags.slice(0, 200), 10, async (tag) => {
    const r = await req("GET", "/verify/" + tag, retailer);
    vTimes.push(r.ms); verdicts[r.data?.verdict] = (verdicts[r.data?.verdict] || 0) + 1;
  });
  results.verifyTime = { calls: vTimes.length, p50ms: +pct(vTimes, 50).toFixed(1), p95ms: +pct(vTimes, 95).toFixed(1), maxms: +Math.max(...vTimes).toFixed(1), verdicts, concurrency: 10 };

  // ---------- Security and integrity checks (live) ----------
  const sec = {};
  const v = async (tag, tok = retailer) => { const r = await req("GET", "/verify/" + tag, tok); return r.data && r.data.verdict ? r.data : { verdict: "HTTP " + r.status + " " + (r.data?.message || ""), reasons: [] }; };
  const codes = (d) => d.reasons.map((x) => x.code);
  let d = await v("TG-DEMO-TAMPERED"); sec.tampering = { verdict: d.verdict, reasons: codes(d) };
  d = await v("TG-DEMO-CLONED"); sec.cloning = { verdict: d.verdict, reasons: codes(d) };
  d = await v("TG-DEMO-FAST"); sec.impossibleTravel = { verdict: d.verdict, reasons: codes(d) };
  d = await v("TG-FAKE-123456"); sec.unregistered = { verdict: d.verdict, reasons: codes(d) };
  d = await v("TG-DEMO-GENUINE"); sec.genuine = { verdict: d.verdict, reasons: codes(d) };
  // Replay: the same scan message (same nonce) sent twice
  const rt = tags[0]; const nonce = "qa-replay-" + Date.now();
  const first = await req("POST", "/scans", mfr, { tagId: tags[1], checkpointId: cp("Pharmacy"), eventType: "DELIVERED", nonce, timestamp: new Date().toISOString() });
  const again = await req("POST", "/scans", mfr, { tagId: tags[1], checkpointId: cp("Pharmacy"), eventType: "DELIVERED", nonce, timestamp: new Date().toISOString() });
  sec.replay = { first: first.status, replayed: again.status, message: again.data?.message };
  // Access control
  sec.noToken = (await req("GET", "/alerts", null)).status;
  sec.badToken = (await req("GET", "/alerts", "not-a-real-token")).status;
  sec.retailerCreatesOrg = (await req("POST", "/organizations", retailer, { name: "Evil Corp", type: "OTHER" })).status;
  sec.retailerReadsAlerts = (await req("GET", "/alerts", retailer)).status;
  sec.wrongPassword = (await req("POST", "/auth/login", null, { email: "admin@traceguard.local", password: "wrong-password" })).status;
  sec.updateEventApi = (await req("PUT", "/tags/" + rt + "/events", admin, {})).status;
  sec.deleteEventApi = (await req("DELETE", "/tags/" + rt + "/events", admin)).status;
  // Public rate limit: 70 quick public lookups
  const statuses = [];
  for (let k = 0; k < 70; k++) statuses.push((await req("GET", "/public/verify/TG-DEMO-GENUINE", null)).status);
  sec.rateLimit = { ok: statuses.filter((s) => s === 200).length, limited: statuses.filter((s) => s === 429).length, firstLimitedAt: statuses.indexOf(429) + 1 };
  // Report exports
  const pdf = await req("GET", "/reports/audit?type=alerts&format=pdf", admin);
  const csv = await req("GET", "/reports/audit?type=events&format=csv", admin);
  sec.reports = { pdf: [pdf.status, pdf.ct], csv: [csv.status, csv.ct], mfrAudit: (await req("GET", "/reports/audit?type=actions&format=csv", mfr)).status };
  results.security = sec;

  fs.mkdirSync(path.join(__dirname, "results"), { recursive: true });
  fs.writeFileSync(path.join(__dirname, "results", "api_results.json"), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
