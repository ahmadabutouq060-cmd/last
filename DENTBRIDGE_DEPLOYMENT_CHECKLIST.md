# DENTBRIDGE deployment checklist

Use this checklist with the existing Lovable project. Do not add secrets to Git and do not apply local migrations: `AGENTS.md` assigns schema changes to Lovable.

## Project identity and release

- [ ] Confirm the canonical production URL. Repository `README.md` currently names `dentbridge-learning-studio.lovable.app`; the recently inspected URL was `last-mile-web-publishing.lovable.app`.
- [ ] Confirm the Lovable project connected to this repository and the commit included in its deployment.
- [ ] Use a staging/preview environment for account, upload, AI, and RLS tests.
- [ ] Keep production data and student attempts untouched during tests.

## Server and browser configuration

Presence was checked locally without printing values. Current local status: the Supabase URL/public-key aliases and `APP_URL` are configured; `SUPABASE_SERVICE_ROLE_KEY` and `LOVABLE_API_KEY` are missing. Hosted status remains unverified.

| Variable | Scope | Purpose and safe setup |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Browser | Public Supabase endpoint. Keep matched to the existing project. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser | Public client key. Never substitute a service-role key. |
| `SUPABASE_URL` | Server | Existing Supabase project endpoint for server operations. |
| `SUPABASE_PUBLISHABLE_KEY` | Server | Public project key used by server auth clients. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server secret only | Required by privileged account/storage helpers. Set in Lovable’s server Secrets. Never use a `VITE_` prefix. |
| `APP_URL` | Server/deployment setting | Canonical HTTPS origin for invitation and auth redirects. Set to the verified production domain. |
| `LOVABLE_API_KEY` | Server secret only | Lovable AI Gateway access. Configure only in Lovable Secrets. |
| `VITE_SUPPORT_EMAIL` | Browser, optional | Public support contact only. |

The application uses Supabase Auth email delivery. `RESEND_API_KEY` and `SMTP_*` are not application variables in the inspected source; configure SMTP/provider settings in the existing Supabase/Lovable project instead. Do not invent or add email credentials.

Safe verification: confirm variable names are present in the correct dashboard without copying values into chat, logs, frontend bundles, or Git. Verify the public URL and auth redirect allowlist. Confirm email delivery from a recipient inbox and provider logs; a saved invitation row alone is insufficient.

## Database and storage workflow

- [ ] Have the project owner/Lovable review and apply the already prepared, unapplied proposal in `LOVABLE-FOLLOW-UP.md` (`Additive schema proposal`, `Proposed additive SQL shape`, RLS/Storage requirements, and order/rollback notes). Do not apply it directly from the local checkout.
- [ ] Require university foreign keys and tenant-scoped RLS for every new row.
- [ ] Use a private Storage bucket. Bind object paths to university and uploader; test SELECT/INSERT/UPDATE/DELETE and signed URL expiry.
- [ ] Include file byte limits, content/signature validation, processing limits, quarantine state, retention/deletion rules, and audit events.
- [ ] Keep service-role operations server-only and verify no browser-facing function bypasses tenant checks.
- [ ] Review and apply changes only through the approved Lovable workflow; do not reset or edit production data.

## Clinical content and images

- [ ] Use only course material with permission and remove patient-identifying content before AI processing.
- [ ] Keep generated cases as private drafts.
- [ ] Record source version and exact page/slide plus supporting passage; reject invented references.
- [ ] Separate portraits/illustrations from clinical evidence images and label synthetic assets clearly.
- [ ] Require a qualified dental reviewer to check each case, its image, translations, references, answer key, and rubric.
- [ ] Bind approval to the exact case version; any material change requires a new review.
- [ ] Test student visibility only after a doctor intentionally approves and publishes a verified case in staging.

## Role and recovery testing

- [ ] Create isolated student, doctor, and university-admin test accounts in staging.
- [ ] Test sign-in, wrong password, sign-out, expired session, email confirmation, reset, invitation acceptance, suspension, and role removal.
- [ ] Test student answer-key/rubric secrecy with direct server/API requests.
- [ ] Test university A/B isolation across rows, search, background work, and Storage URLs.
- [ ] Confirm role changes are server-enforced and logged.
- [ ] Measure auth, profile, membership, authorization, dashboard, and total-ready durations without recording credentials or sensitive case data.
- [ ] Report observed p50/p95/p99 and sample conditions; do not present target values as measured results.

## Current blockers

- No doctor course-material ingestion/source-traceability pipeline.
- No configured malware/OCR/extraction service evidenced in the repository.
- Dinti is a limited one-step hint, not an approved-source conversational assistant.
- No Playwright E2E suite or isolated hosted role test accounts verified.
- Production secret values, RLS/Storage policy state, email delivery, canonical deployment, and live login timings are not verified.
- No 20-case clinical content set was created or approved; faculty-supplied sources and review are required.
