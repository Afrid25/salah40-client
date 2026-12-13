# Role-Permission Matrix

**Own** = only themselves. **Any** = every participant enrolled, for every active, authorized mentor ([BR-58](BUSINESS-RULES.md#br-58), owner decision 2026-12-12). **—** = refused. There is no guardian role ([BR-36](BUSINESS-RULES.md#br-36)) and no public sign-up.

| Action | Participant (7–15) | Mentor | Admin |
|---|---|---|---|
| View attendance, Qaza, streak and progress | Own | Any | All |
| Submit attendance | Own; waits for review | Any; official at once | — |
| Complete Qaza | Own; waits for review | Any; official at once | — |
| Accept or reject a submission, one at a time or a day at once | — | Any, never own | — |
| Add a participant | — | Yes; shown as "Added by" them | Yes |
| Correct a participant's name | — | Any | Yes |
| Create a child's login; reset its password | — | Any | — |
| Set a nickname | — | — | Yes |
| Handle a guardian's objection (two-step deletion, which archives) | — | — | Yes |
| Enroll in another cycle | — | — | Yes |
| Change own password | — | Own | Own |
| Authorize, suspend, restore or revoke mentors; email them links | — | — | Yes |
| Start the campaign; pause or resume between cycles | — | — | Yes |
| Set awards until results are final | — | — | Yes |
| Spot check, flag, decide, correct | — | — | Yes |
| See the top three, as codes or nicknames | Own cycle | Own cycle | All |
| See the full ranking; finalize; export | — | — | Yes |
| **Set or change ranks, points or winners** | **No** | **No** | **No** |
| Delete (archive) and restore | — | — | Two confirmations |
| Read the audit log | — | — | Yes |

The **Project Owner** is a person, not a role here ([BR-45](BUSINESS-RULES.md#br-45)).

## Enforcement

1. Every route lists the roles allowed. A hidden button is never authorization. Refused attempts are audited.
2. Scope comes from the session and database. Anything outside it answers `404`.
3. A mentor's authorization, and an Admin's place in `ADMIN_EMAILS`, are checked on **every request**.
4. A mentor may act on any enrolled participant; who added them is information only. Only one review of an item counts: a second one gets `409` with the first reviewer's name.
5. The reviewer may never be the submitter.

*2026-12-13: recording and withdrawing consent were removed, because consent is no longer required ([BR-62](BUSINESS-RULES.md#br-62)). Nobody records or checks it.*
