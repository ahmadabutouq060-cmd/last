# Incremental clinical learning release

Preserve existing records, TanStack Start, bilingual RTL and Lovable integration. Production migration stays deferred. Never publish automatically or claim clinical validation.

## Current implementation evidence
- [x] Doctor case authoring, editing, readiness checks, version-aware approval and publication exist in source.
- [x] Student case library, encounter workflow, submission and assessment logic exist in source.
- [x] Study assistant supports limited private educational attachments and has answer-secrecy and uncertainty rules.
- [x] Automated tests, typecheck, lint, format check and production build pass locally; see `DENTBRIDGE_TEST_REPORT.md`.
- [ ] Hosted role-based workflows, production RLS/Storage, invitations and account recovery still require isolated live testing.
- [ ] Doctor course-material ingestion, source/page traceability and AI case generation from uploaded material are not implemented.
- [ ] No Dinti-named approved-source assistant or login latency telemetry was found.
- [ ] Complete image provenance and independent clinical image review are not implemented as a publication gate.

## Deferred / dependencies
- Lovable-managed additive schema, RLS and private Storage work for educational source documents and source-linked cases. Do not edit local migrations.
- OCR/extraction, malware scanning and sensitive-identifier quarantine require an approved provider or infrastructure service.
- Real doctor and student accounts, canonical deployment URL and provider/email settings are needed for live role tests.
- Dental faculty must verify every clinical case, image, source, translation and rubric before publication.
- Playwright E2E, cross-tenant direct API tests, and representative login performance telemetry remain to be added and run in a non-production environment.
