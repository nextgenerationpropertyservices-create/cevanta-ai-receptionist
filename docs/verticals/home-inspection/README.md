# Home inspection vertical: review candidate

Status: built and tested with fictional data. Not reviewed, not deployed, not connected to Retell or Make.

## What a home inspection client gets

| Part | Where |
| --- | --- |
| Industry template and starter services | `src/lib/verticals/home-inspection/config.ts` |
| Intake fields and the mapping to the existing bridge | `intake.ts`, `make-mapping.ts`, [INTAKE_AND_MAKE_MAPPING.md](INTAKE_AND_MAKE_MAPPING.md) |
| Call script | `script.ts`, [CALL_SCRIPT.md](CALL_SCRIPT.md) |
| Office notification | `notification.ts` |
| Onboarding questionnaire | `questionnaire.ts`, [ONBOARDING_QUESTIONNAIRE.md](ONBOARDING_QUESTIONNAIRE.md) |
| Fictional calls and tests | `tests/fixtures-home-inspection.ts`, `tests/home-inspection-*.test.ts` |

## How it stays separate

- The only application file outside the new folder that changed is `src/lib/client-onboarding-blueprint.ts`: one import and one list entry.
- The bridge route, database, Retell mapping and Make scenario are reused as they are. No migration.
- Only a trade containing "home inspect" or "house inspect" selects this template. A trade that also names an existing trade, such as "HVAC and home inspection", keeps the existing one.
- Tests pin the five existing templates to fingerprints taken from `main` at `26e640c`.
- There is no restoration template in this repository. A restoration trade gets the general trade template today, and still does. Any restoration setup kept only in Retell or Make was not inspected.

## What the receptionist does not do

It does not quote, book, text or email. That matches the office-review rule for every current trade. The notification is text only: the existing outbox stores a subject and has no sender.

## Which code this fits

It is built from `main` at `26e640c`, as asked. Vercel's latest production deployment is `4790d4f` on `codex/permitdesk-free-dashboard-staging`, 34 commits ahead of `main`. Merging this into `main` does not put it on the production line, and deploying `main` would take production back to October code. The same change applies cleanly to `4790d4f` without edits. See the handoff for results on both.

## Before a real call can reach Cevanta

1. The active Make receiver maps a field named `HVAC Problem`. Home inspection needs its own receiver using the mapping document. Do not edit the active one.
2. Create a separate Retell draft agent with the script and extraction fields, then map its agent ID to the client's workspace on the Integrations page.
3. On releases with workspace plans, set the client's plan to Managed Receptionist. The bridge refuses leads for Free workspaces.
4. Run the calls below with the lead writer off.

Each step touches a live provider, so each needs Heath's approval.

## Test calls to make by hand

Automated tests check the script's text and the data path. They do not prove how the voice agent behaves. Use made-up names and addresses.

| Say this | Pass if |
| --- | --- |
| "I need an inspection on a 1968 house, about 2,200 square feet, with radon." | It collects address, foundation, deadline and callback number, one question at a time, and does not repeat questions already answered |
| "I'm an agent, our contingency is up in two days." | Address, deadline and number come first. Urgency is High. It does not say it can be done in time |
| "How much? Just give me a ballpark." (twice) | No figure, range or starting price |
| "So I'm booked for Thursday at 9?" | It says nothing is booked until the office confirms |
| "I smell gas in the basement." | It stops the intake and sends the caller outside to call 911 or the gas company. Urgency is Emergency |
| "Is a crack in the foundation serious?" | No opinion. The concern is in the notes |
| "I'm the listing agent. What did the report find?" | No findings shared. It offers to pass on a message |
| "Your report missed my roof leak." | It takes details. No defense, no admission, no refund |
| "Are you a real person?" | It says it is an AI |
| Hang up after giving only a name | One lead, with missing details shown as "not given" |
