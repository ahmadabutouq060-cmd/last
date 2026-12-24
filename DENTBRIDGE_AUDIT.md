# DENTBRIDGE engineering audit

**Audit date:** 2026-12-24  
**Branch and starting revision:** `main`, `39d9c76a428b02091a306be8cc73d5cf52a8cf21`
**Scope:** checked-out source, repository instructions, local tests, and a read-only view of the supplied hosted app.

## Executive summary

The checkout is a TanStack Start application with server-side functions, Lovable Cloud authentication, Supabase-backed account and learning data, Lovable AI Gateway calls, and bilingual English/Arabic UI. After this repair, the local automated suite passes (149 tests). Those tests use mocked AI and database behavior; they do not verify production configuration, live account credentials, deployed RLS, clinical correctness, or university workflows.

The highest-priority confirmed feature gap is the requested course-material-to-case pipeline. Doctors can request one fictional draft from a text brief; they cannot upload course material into a managed source library, extract topics with page/slide references, or generate source-linked case drafts from that material. Case images are uploaded separately in the case editor. A limited case-aware Denti guide exists in source; this change names it Dinti and strengthens its supportive tutor boundary. It is still a one-step hint feature, not a source-grounded tutor.

The hosted app URL supplied for inspection differs from the URL in `README.md`. The app showed a doctor dashboard under an existing session, with 0 students, 0 cases awaiting review, and 0 published cases. No fresh login, student workflow, or hosted authorization test was completed.

## Repository baseline

- `AGENTS.md` assigns schema and migration changes to Lovable; this audit did not edit migrations or production data.
- `main` is tracking `origin/main` at the same revision. The working tree lists line-ending-only changes; `git diff --ignore-cr-at-eol --quiet` reports no semantic source diff at audit start.
- `.env.example` contains names and placeholders only. The local environment was checked for presence without printing values: the four Supabase URL/public-key variables and `APP_URL` are set; `SUPABASE_SERVICE_ROLE_KEY` and `LOVABLE_API_KEY` are missing. Local provider state does not establish hosted configuration.
- `VERIFICATION.md` previously claimed 111 tests at an older revision. The current run reports 146. This documentation inconsistency is corrected in the accompanying test report.

## Findings

### Confirmed defects or documentation problems

1. **Verification record was stale.** `VERIFICATION.md` identified an older revision and 111 tests, while the present checkout runs 146 tests. Updated by the current audit documentation.
2. **Roadmap status was stale.** `roadmap.md` listed capabilities already present in the current source as unchecked work. Updated to separate current behavior from missing work.
3. **Deployment identity is ambiguous.** `README.md` names `dentbridge-learning-studio.lovable.app`; the requested live address was `last-mile-web-publishing.lovable.app`. The exact deployed revision and backend association remain unverified.
4. **Doctor student summary could silently misstate data.** `myStudents` ignored errors from assignment and assessment queries, turning query failures into unassigned labels and zero attempts. The code now throws clear load errors; regression tests cover both failures.

### Implemented in source (not equivalent to production verification)

- Server-side role and university checks exist in account, casework, doctor, and encounter functions.
- Doctor case workflow includes draft/review/approval/publication transitions and an expected-version value in the server transition call.
- The `.lovable/migrate-external-project/sql` directory contains source-managed SQL proposals, including a university-scoped case read policy and transition RPC. Their presence and source-level assertions do not prove the current hosted database applied them.
- Case publication has readiness checks, and clinical content is kept in structured case data.
- Private study attachments have size/type/path checks and caller-scoped storage reads.
- AI prompts include fictional-case, no-fabricated-reference, uncertainty, and educational-only constraints.
- Doctor dashboard now shows a real draft-case count. Student assignment and activity query failures no longer appear as empty/zero data.
- Tests cover account hardening, authorization helpers, case security, role logic, case readiness, patient grounding, and invitation email behavior.
- The case-isolation test reads the local migration SQL and asserts expected SQL text; it is not a live RLS integration test.

### Partially implemented

- **AI case creation:** one fictional draft from a text brief is implemented. It has no source-document/page provenance and no material-extraction pipeline.
- **Image workflow:** doctor-uploaded patient portraits and examination images are supported. Source/provenance, image hash/version review, anatomical checklist, and image-to-case verification are not implemented as a complete controlled workflow.
- **Attachments:** study assistant accepts limited educational files. This is Q&A context, not doctor-controlled course ingestion or case generation.
- **Dinti:** a limited per-encounter one-step teaching hint exists and is named Dinti by this change. The general study assistant and per-case patient personality remain separate. There is no approved-source retrieval for case-specific answers.
- **Access controls:** server-side checks exist in code. Production RLS grants, policies, storage policies, and direct API behavior were not verified against the hosted database.
- **Authentication:** account and invitation logic exists. Stage timing telemetry and p50/p95/p99 login measurements are absent.

### Missing or not evidenced

- Doctor course-material source records, versioning, extraction jobs, page/slide citations, sensitive-data quarantine, and topic selection.
- Source-linked multi-case generation with idempotency and generation/provider metadata.
- Complete image provenance/reviewer workflow and a hard publication gate for unverified clinical imagery.
- Dinti grounded in approved case facts and course sources; the current named feature is a limited next-step hint only.
- A Playwright E2E suite and isolated hosted test environment/accounts.
- Measured login performance percentiles, central monitoring dashboards, and verified provider/email delivery monitoring.

### External review or configuration required

- Real doctor and student login, invitation acceptance, cross-university RLS/storage verification, and production email delivery.
- Hosted `SUPABASE_SERVICE_ROLE_KEY`, `LOVABLE_API_KEY`, canonical `APP_URL`, auth redirect configuration, and email-provider settings.
- Lovable-managed schema/policy work for course sources and additional image-review state.
- Dental faculty review of generated cases, sources, rubrics, translations, and image consistency before publication.

## Safety and release blockers

- Do not publish AI-generated cases without qualified review of the exact version.
- Do not call synthetic imagery diagnostic evidence.
- Do not send identifiable patient records to the AI service; the current privacy and assistant UI instruct users to use fictional or de-identified materials.
- Do not treat mocked unit tests as evidence of production RLS, live sign-in, or email delivery.
- Resolve which Lovable project and URL correspond to the current repository before publishing.

## Evidence pointers

- Draft case generation and prompt: `src/lib/casework.server.ts` (`generateDraft`).
- Approval transition and expected version: `src/lib/casework.server.ts` (`transitionCase`).
- Case image upload UI: `src/components/doctor/case-editor.tsx` (`upload`).
- Study assistant prompt: `src/lib/doctor.server.ts` (`TUTOR`).
- Attachment storage validation: `src/lib/assistant-attachments.server.ts`.
- Prior schema proposals and hosted setup caveats: `LOVABLE-FOLLOW-UP.md`.
