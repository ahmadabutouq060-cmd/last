# DENTBRIDGE architecture and verified boundaries

**Source reviewed:** `main` at `abbcc4039cc4eb29c7340b14dbfb8157e717b1dd` before this change. This document describes the checked-out source, not the live deployment.

## Runtime map

- **Web app:** TanStack Start with React, bilingual English/Arabic UI, route-level pages in `src/routes/`, reusable flows in `src/components/`.
- **Authentication:** Lovable Cloud Auth. `src/lib/cloud-auth.middleware.ts` verifies bearer identity for server functions; account and role checks live in server modules. Client-visible role state is not an authorization boundary.
- **Data:** Supabase-backed application data. Browser uses the publishable key. Privileged operations remain server-side. Lovable owns schema and migration changes under `AGENTS.md`.
- **AI:** `@lovable.dev/ai-gateway` calls from server modules. `LOVABLE_API_KEY` is server-only. Clinical simulation, case draft generation, hints, and rubric evaluation are separate functions.
- **Files:** signed/private storage flows; assistant attachments are context for Q&A. They are not a course source ingestion pipeline.
- **Verification:** Vitest unit/component suite, TypeScript, ESLint, Prettier check, and Vite production build. Existing automated tests mock database/auth/provider behavior.

## Clinical learning flow

1. An authorized doctor creates or edits a fictional case draft. AI draft generation accepts a text brief and returns one draft; images are uploaded separately.
2. The doctor reviews and submits a case through version-aware server transitions. Approval and publication remain separate clinical actions.
3. A student begins an encounter. The simulated patient selects only approved case facts and canonical identity/complaint; it does not author patient facts.
4. The student records history, requests available exams, and submits reasoning. Server-side assessment uses the configured rubric and answer data.
5. **Dinti** gives a separate, limited next-step hint. It is not the patient, does not retrieve approved course sources, and is guarded against revealing diagnosis/results. Faculty supervision is still required.

## Not evidenced as implemented

- Managed course source library, OCR/extraction jobs, page citations, identifier quarantine, malware scanning, and source-linked multi-case generation.
- Generated diagnostic images or an image authenticity/anatomy validation workflow.
- Dinti grounded in a doctor-approved corpus or broad conversational tutoring across cases.
- Live RLS/Storage verification, hosted account lifecycle testing, invitation inbox delivery, or measured login latency percentiles.
- Playwright end-to-end coverage or clinically validated case quality.

## Deployment identity

The two inspected Lovable-hosted app links were visibly different app versions and exposed different Lovable project references. The repository README names a third project reference. This does not prove which source commit or Supabase project backs either deployment. Do not publish until the owner confirms the canonical project, repository connection, auth settings, and backend association.
