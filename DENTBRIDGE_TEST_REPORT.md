# DENTBRIDGE test report

**Run date:** 2026-12-24  
**Starting revision:** `39d9c76a428b02091a306be8cc73d5cf52a8cf21`; this run includes doctor dashboard data-error handling and regression tests.
**Environment:** local checkout, Node/npm project dependencies; AI, auth, and database behavior in automated tests is mocked.

## Commands and actual results

| Command | Result |
| --- | --- |
| `npm test` | PASS — 25 test files, 149 tests passed, 0 failed. |
| `npm run typecheck` | PASS — `tsc --noEmit` exited 0. |
| `npm run lint -- --quiet` | PASS — exited 0. |
| `npm run format:check` | PASS — all matched files use Prettier code style. |
| `npm run build -- --logLevel error` | PASS — exited 0. Nitro printed a non-blocking warning that `inlineDynamicImports` is ignored when code splitting is enabled. |

## Automated coverage present

The current test tree includes routing, account hardening, authorization, case security/readiness, clinical integrity, patient grounding/turn behavior, attachments, invitation handling, role behavior, study history, and recovery/cache flows.

These are local unit/component tests. They do not exercise actual hosted Supabase RLS, real provider responses, email inbox delivery, signed URL expiration against production, or real account login.

The case-isolation regression test reads a local `.lovable` SQL migration and checks for expected policy/RPC text. This guards the source proposal from accidental broadening but does not run that SQL against a database.

## Live browser observation

- Supplied app: `https://last-mile-web-publishing.lovable.app/`.
- An existing doctor session opened a doctor dashboard; it displayed 0 students, 0 cases awaiting review, and 0 published cases.
- No fresh doctor login, student login, case creation, approval, publication, or student assessment was performed.
- No login performance sample was collected; p50/p95/p99 are unknown.
- `README.md` names a different Lovable URL (`dentbridge-learning-studio.lovable.app`). The deployment identity and deployed revision need owner confirmation.

## Not tested / blocked

- Student/doctor/admin authentication lifecycle and password reset with real isolated accounts.
- Invitation email receipt, verification and activation using a real recipient inbox.
- Cross-university and cross-student direct API access, production RLS, grants, and Storage rules.
- Upload-driven course extraction, identifier quarantine, malware scanning, OCR, source citations, and duplicate-generation recovery.
- Playwright E2E: no Playwright setup/dependency was found in the current package scripts/dependencies.
- AI answer quality, clinical correctness, case/image consistency, or faculty approval.

No failed tests were hidden or skipped. A successful local build is not proof of deployment or production readiness.
