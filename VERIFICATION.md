# Repository verification — 2026-12-24

Current checkout: `main` at `1a13203235a3ec5a03aa81f09a068da2c7b20be0`.

## Local checks

- `npm test`: **146 tests passed in 24 files**; 0 failed.
- `npm run typecheck`: passed.
- `npm run lint -- --quiet`: passed.
- `npm run format:check`: passed; all matched files use Prettier code style.
- `npm run build -- --logLevel error`: passed. Nitro emitted a non-blocking warning that `inlineDynamicImports` is ignored when code splitting is enabled.

These tests use mocked AI and database behavior. They do not establish clinical correctness, hosted authentication, production RLS/Storage behavior, SMTP delivery, or live AI quality. No real user login or production mutation is claimed. No migration was changed or applied.

## Live and deployment limits

An existing session on the supplied hosted URL opened a doctor dashboard showing 0 students, 0 cases awaiting review, and 0 published cases. No fresh doctor login, student login, student workflow, or live authorization test was performed. `README.md` names a different Lovable URL, so deployment identity and deployed commit still need confirmation.

The local environment is missing `SUPABASE_SERVICE_ROLE_KEY` and `LOVABLE_API_KEY`; hosted secret status is unverified. See `DENTBRIDGE_DEPLOYMENT_CHECKLIST.md` for remaining checks and `DENTBRIDGE_TEST_REPORT.md` for exact coverage limits.
