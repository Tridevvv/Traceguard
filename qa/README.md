# Phase 4 QA scripts

System-level checks that run against the **running** application, used for the Phase 4 QA document
([docs/qa/TraceGuard_Phase4_QA_Documentation.pdf](../docs/qa/TraceGuard_Phase4_QA_Documentation.pdf)).
The unit and integration suites live in `backend/src/test` and `frontend/src`; these scripts add what those cannot cover:
performance, security scenarios against a live server, end-to-end browser workflows and mobile layout.

| Script | What it checks | Requirements |
|---|---|---|
| `api-checks.js` | Scan throughput (1,200 scans, 25 parallel clients), verification time (200 verifications), tampering, cloning, impossible travel, unregistered tags, replayed scans, access control, public rate limit, report exports | NFR-1, NFR-2, NFR-3, FR-4 to FR-7, FR-13, threats T1 to T6 |
| `e2e-checks.js` | Nine end-to-end workflows in headless Chrome, the main pages at a 375 px phone width, and screenshots of the coverage reports | FR-1, FR-3, FR-4, FR-9, FR-11, FR-12, FR-13, NFR-5 |

## Run

1. Start the app as described in the main README (backend with the `dev` profile, then `npm run dev` in `frontend`).
   Use a **freshly started** backend: the rate-limit check needs an unused one-minute window.
2. For coverage screenshots, first run `mvn verify` in `backend` and `npm run test:coverage` in `frontend`.
3. Then:

```bash
cd qa
npm install
npm run api   # performance + security checks  -> results/api_results.json
npm run e2e   # browser workflows + mobile     -> results/ui_results.json, results/screenshots/
```

Settings (environment variables): `API_URL` (default `http://localhost:8080`), `APP_URL` (default `http://localhost:5173`),
`CHROME_PATH` (path to an installed Chrome). Demo accounts are read from the main README; they exist only in the `dev` profile.

The results recorded in the QA document are kept in [docs/qa/evidence](../docs/qa/evidence).
