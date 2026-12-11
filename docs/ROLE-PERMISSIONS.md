# Role-Permission Matrix

**Own** = only themselves. **Assigned** = only children assigned to that mentor **in that cycle**. **—** = refused. There is no guardian role ([BR-36](BUSINESS-RULES.md#br-36)) and no public sign-up.

| Action | Participant (7–15) | Mentor | Admin |
|---|---|---|---|
| View attendance, Qaza, streak and progress | Own | Assigned | All |
| Submit attendance | Own; waits for review | Assigned; official at once | — |
| Complete Qaza | Own; waits for review | Assigned; official at once | — |
| Accept or reject a submission | — | Assigned, never own | — |
| Add a participant | — | Yes; becomes their mentor | Yes |
| Correct a participant's name | — | Assigned | Yes |
| Create a child's login; reset its password | — | Assigned, current mentor only | — |
| Record consent | — | By a tick, when creating a login | Yes |
| Withdraw consent; set a nickname | — | — | Yes |
| Change who mentors someone; enroll in another cycle | — | — | Yes |
| Change own password | — | Own | Own |
| Authorize, suspend, restore or revoke mentors; email them links | — | — | Yes |
| Start the campaign; pause or resume between cycles | — | — | Yes |
| Set awards before a cycle starts | — | — | Yes |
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
4. Assignment is checked on every action; reassigning ends access at once.
5. The reviewer may never be the submitter.
