# DENTBRIDGE Lovable implementation handoff

This is an implementation sequence for the confirmed source gaps. It is not an applied migration or a request to replace the current project. `AGENTS.md` assigns schema changes to Lovable; do not edit local migrations or production data from this repository.

## Before editing

1. Confirm the canonical Lovable project and its repository/branch connection. The repository README reference and the two read-only inspected app references do not match.
2. In Lovable, inspect the live schema, auth provider, RLS helpers, grants, buckets, and current university/role relationships. Record a schema snapshot and verify staging restore first.
3. Confirm service configuration through secret-presence checks only. Keep service-role and AI keys server-only. Do not replace existing Supabase project credentials.

## Safe additive delivery order

1. **Doctor help requests:** add university-scoped request, message, attachment metadata, assignment, status, and notification outbox support. Preserve append-only messages and audit state transitions.
2. **Educational sources:** add private source metadata, processing/quarantine state, checksums, and source-to-draft links. Add extraction, malware scanning, and identifier detection only after service owners approve them.
3. **Radiograph annotations:** add doctor-authored reference regions and expected findings, student-owned annotations, and server-side comparisons. Do not expose answer geometry in student payloads.
4. **Academic requirements:** add versioned programs/specialties/requirements, completion records, and separate doctor approval records. Keep practice/AI scores distinct from recognized completion.
5. Add UI and server handlers after the schema and policies pass staging isolation tests. Enable notifications last.

## SQL, policy, storage, and rollback proposal

The existing [`LOVABLE-FOLLOW-UP.md`](./LOVABLE-FOLLOW-UP.md) contains the detailed table/field/relationship/foreign-key/unique/index/RLS matrix, a proposal-only additive SQL sketch, private Storage requirements, application order, and rollback notes. Lovable must adapt it to the actual hosted schema and apply it as reviewed additive migrations through the approved workflow. No SQL in that document has been applied by this audit.

Minimum policy requirements:

- Every record and object is scoped through the authenticated user's university and the existing role helpers.
- Students can access only their own requests, encounters, annotations, and progress. Doctors are limited to assigned or otherwise authorized same-university records. University admins are limited to their institution.
- Clients cannot set another user's identity or university. Service-role code validates caller and parent ownership before privileged writes.
- Buckets stay private; signed links are short-lived. Deny public reads and client deletion. Validate MIME by file bytes and enforce size limits.
- Test both allowed and denied access across two universities, including direct table/API and Storage object paths.

Rollback means disabling new UI/writes and workers first, then reviewing retained records and object retention. Do not drop tables, cascade-delete, truncate, or delete buckets with user files as a routine rollback.

## Product acceptance gates

- Doctor source upload creates a private, quarantined record; unsupported, oversized, malformed, or unsafe files are blocked with a clear status.
- Extraction and generated drafts retain source/page references and idempotency keys. Every draft remains private until a doctor reviews the exact version.
- Images have provenance and explicit reviewer status. No synthetic image is presented as diagnostic evidence.
- Dinti answers from an explicitly approved source set only when that retrieval path exists; otherwise it remains the current one-step hint feature.
- Role-based E2E and direct RLS/Storage tests run against isolated test accounts; live login, invitation, email, and latency results are recorded separately from mocked tests.
