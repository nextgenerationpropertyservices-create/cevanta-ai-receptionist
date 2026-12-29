# CEV-HOME-INSPECT-190A: Home inspection vertical

Requested by Heath on 2026-12-29. Morgan may renumber this task.

- Owner: Claude (author). Morgan coordinates.
- State: implemented, awaiting review
- Scope: An isolated home inspection configuration, call script, intake fields, notification template, onboarding questionnaire and fictional acceptance tests on the existing receptionist pipeline. No deployment, spending, or change to live Retell, Make, HVAC or restoration workflows.
- Dependencies: Existing onboarding blueprint, Make bridge route and `ingest_retell_call_lead`.
- Allowed files: `src/lib/verticals/home-inspection/**`, `src/lib/client-onboarding-blueprint.ts` (one import, one entry), `tests/*home-inspection*`, `docs/verticals/home-inspection/**`, this task, its handoff, `vercel.json` (branch deploy switch only).
- Prohibited files: Migrations, API routes, server actions, existing templates, existing tests.
- Acceptance criteria:
  - The five existing templates and shared setup content are unchanged.
  - Home inspection trades select the new template. Other trades select what they did before.
  - Ten fictional calls pass through the unchanged bridge route with the right name, phone, priority and details.
  - With the real migrations, a home inspection call and an HVAC call each land only in their own workspace, and a retry adds no lead.
  - The script and notification never quote or confirm a booking.
- Required evidence: Type check, lint, full tests, embedded database suites, production build.
- Reviewers: Quinn (quality and security). Atlas, because a shared contract file changed. Morgan accepts.
- Branch: `claude/home-inspection-vertical`, from `main` at `26e640c`.
- Exact next action: Quinn and Atlas review, then Morgan decides.
