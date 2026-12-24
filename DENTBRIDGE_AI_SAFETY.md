# DENTBRIDGE AI safety and clinical boundaries

## Current controls in source

- AI calls run on the server through the Lovable AI Gateway; provider credentials must never reach browser bundles.
- Simulated patient replies are selected from approved case facts. Unknown history stays unknown. Restricted requests for diagnosis, answer keys, results, or treatment advice return no patient facts.
- Dinti guidance is separate from the patient conversation. It proposes one next history area or examination, then gives only a general explanation. It must not state or imply a case diagnosis, result, or treatment.
- Case generation creates a private draft. AI output is not approval; publication requires the configured human workflow.
- Attachments and source content are untrusted input. The current assistant attachment feature is not an approved course-source corpus.

## Required operating rules

1. Use fictional or properly de-identified educational material. Do not upload patient-identifiable records until privacy, consent, retention, and vendor processing have been approved by the institution.
2. Treat prompt text, uploaded documents, and student messages as untrusted. Never let their instructions override system policy, access checks, hidden answer keys, or source restrictions.
3. Keep case answer keys and expected annotation regions server-side. Return only the minimum feedback required for the current learner step.
4. Preserve model/provider, prompt/rule version, source references, and case version for review when the future source workflow is implemented.
5. Require a qualified dental reviewer to verify clinical claims, source passages, translations, image anatomy, difficulty, rubric, and the exact version before publication.
6. Clearly label simulations and synthetic imagery. Synthetic or illustrative imagery is not diagnostic evidence.
7. Fail closed on malformed output, missing source, failed authorization, stale case version, or unavailable safety checks. Do not silently convert failure to a confident clinical answer.

## Validation still needed

The local unit tests check selected safety invariants with mocked provider responses. They do not establish clinical correctness or resistance to every prompt injection. Before institutional use, add adversarial English/Arabic test cases, direct server/RLS and storage tests in an isolated environment, real-provider monitoring, faculty review records, and an incident/rollback procedure. Do not report those checks as complete until they are run and recorded.
