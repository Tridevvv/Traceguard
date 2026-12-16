# Project phases and checklists

Tick items as they are finished. Move to the next phase only when the current one is done.

## Phase 1: Planning and Design (Weeks 1-2)

- [x] Create GitHub repository, branching rules, PR template
- [x] Requirements document with traceable IDs ([requirements.md](requirements.md))
- [x] System architecture and NIST SP 800-183 mapping ([architecture.md](architecture.md))
- [x] UML diagrams: class, sequence, use case ([uml.md](uml.md))
- [x] Threat model ([threat-model.md](threat-model.md))
- [x] Database schema draft ([database-schema.md](database-schema.md))
- [x] API design draft ([api-design.md](api-design.md))
- [x] Wireframe plan ([wireframes.md](wireframes.md))
- [ ] Install JDK 17, Maven, Node.js, Docker on both machines
- [ ] Set up Jira/Confluence (or Trello) board and link to this repo
- [ ] Both teammates review the docs and agree on the design
- [ ] Final SRS document submitted

## Phase 2: Development, Core Features (Weeks 3-4)

- [x] Spring Boot project skeleton (Web, Security, Data JPA)
- [x] React + TypeScript app (login, role-based menu, product registry, scan console, verify, admin)
- [x] Authentication with JWT and role-based access control
- [x] Database integration; CRUD for organizations, products, batches
- [x] Tag issuing; `Reader` interface and `SimulatedReader`
- [x] Signed, hash-chained ledger (SHA-256, ECDSA)
- [x] GitHub Actions CI (build and test on every PR)

## Phase 3: Verification and Intelligence (Weeks 5-7)

- [x] Verification engine and route policies (backend)
- [x] Anomaly detection rules and alerts center (status filter, acknowledge, resolve)
- [x] Scan console and verification page (UI: show verdict, reasons, timestamp field for demos)
- [x] Analytics dashboard and public consumer verification page with printable QR labels
- [x] Batch recall and CSV/PDF downloads for audit and product-history reports
- [x] Phase 3 README with requirement mapping, design changes, testing and team contributions

## Phase 4: Testing and QA (Weeks 8-9)

QA document: [docs/qa/TraceGuard_Phase4_QA_Documentation.pdf](qa/TraceGuard_Phase4_QA_Documentation.pdf) (scripts in [qa/](../qa)).

- [x] Unit and integration tests (80% coverage on verification engine and ledger): verify 100%, ledger 91.4%, backend 86.3%, frontend 77.0%
- [x] API tests (MockMvc suites plus live checks in `qa/api-checks.js`)
- [x] Security tests: tampering, cloning, replay, access control, rate limit
- [ ] User acceptance testing (team walkthrough only; no sessions with outside users yet)
- [x] Performance and load tests (398 scans/s and verification p95 55 ms, measured locally)
- [ ] Bug fixes and optimization (open: D-01 mobile Alerts table, D-02 401 instead of 403, D-03 TLS, D-07, D-08)

## Phase 5: Deployment and Documentation (Week 10)

Slides: [docs/presentation/TraceGuard_Final_Presentation.pdf](presentation/TraceGuard_Final_Presentation.pdf). Release: [v1.0.0](https://github.com/Tridevvv/Traceguard/releases/tag/v1.0.0) (with the backup demo video).

- [x] Dockerize (`compose.deploy.yml`, see [olist-replay.md](olist-replay.md))
- [ ] Deploy to the cloud behind Nginx with TLS (not done; the demo runs locally)
- [x] User guide (README setup and primary use case) and API docs (Swagger UI at `/swagger-ui.html`)
- [ ] Final threat model update (Phase 1 [threat-model.md](threat-model.md) is unchanged)
- [x] Demo video and presentation
- [x] Final submission: README complete, release `v1.0.0` tagged on `main`
