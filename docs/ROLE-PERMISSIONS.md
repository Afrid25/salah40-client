# Role-Permission Matrix

**Own** = only themselves. **Assigned** = only participants assigned to that mentor **in that cycle**. **—** = refused. There is no guardian role ([BR-36](BUSINESS-RULES.md#br-36)).

| Action | Tracker (16+) | Participant (7–15) | Mentor | Admin |
|---|---|---|---|---|
| Record personal prayers, outside the campaign | Own | — | — | — |
| View attendance, Qaza, streak and progress | — | Own | Assigned | All |
| Submit attendance | — | Own; waits for review | Assigned; official at once | — |
| Complete Qaza | — | Own; waits for review | Assigned; official at once | — |
| Accept or reject a participant's submission | — | — | Assigned, never own | — |
| Create a participant | — | — | Yes; becomes their mentor | Yes |
| Correct a participant's name | — | — | Assigned | Yes |
| Record or withdraw consent; set a nickname | — | — | **Never** | Yes |
| Change who mentors someone; enroll in another cycle | — | — | — | Yes |
| Issue activation or reset codes | — | — | **Never** | Yes |
| Recover own password and authenticator | Not built | Through the Admin | Own | Own |
| Approve a mentor's authenticator recovery | — | — | — | Yes |
| Authorize, re-invite, suspend, restore or revoke mentors; see their history | — | — | — | Yes |
| Start the campaign; pause or resume between cycles | — | — | — | Yes |
| Set awards before a cycle starts | — | — | — | Yes |
| Spot check, flag, decide, correct | — | — | **Never** | Yes |
| See the top three, as codes or nicknames | — | Own cycle | Own cycle | All |
| See the full ranking; finalize; export | — | — | — | Yes |
| **Set or change ranks, points or winners** | **No** | **No** | **No** | **No** |
| Delete (archive) and restore | — | — | **Never** | Two confirmations |
| Read the audit log | — | — | — | Yes |

The **Project Owner** is a person, not a role here ([BR-45](BUSINESS-RULES.md#br-45)).

```mermaid
flowchart LR
  A["Admin"] -- "starts and pauses" --> C["Campaign cycles"]
  A -- "authorizes" --> M["Mentor"]
  M -- "creates, submits for, reviews: assigned only" --> P["Participant"]
  P -- "enrolled in" --> C
  C --> R["Automatic ranking"]
  A -. "cannot change" .-> R
  M -. "cannot change" .-> R
  T["Personal tracker"] --> D["Own records, separate from the campaign"]
```

## Enforcement

1. Every route lists the roles allowed. A hidden button is never authorization. Refused attempts are audited.
2. Scope comes from the session and database. Anything outside it answers `404`.
3. A mentor's authorization and verified email are checked on **every request**, so suspension and revocation work at once. The account type chosen at sign-in grants nothing.
4. Assignment is checked on every action; reassigning or suspending ends access at once.
5. Admins and mentors can do nothing until their second factor is complete.
6. The reviewer may never be the submitter.
