# Attendance, Review and Correction Workflows

Qaza is in [QAZA-AND-STREAK.md](QAZA-AND-STREAK.md), accounts in [ACCOUNT-ACTIVATION.md](ACCOUNT-ACTIVATION.md), cycles in [EVENT-MANAGEMENT.md](EVENT-MANAGEMENT.md), results in [REWARD-WORKFLOW.md](REWARD-WORKFLOW.md).

## Submitting and verifying

```mermaid
flowchart TD
  A["Choose a day and prayer"] --> B["Choose: mosque in congregation, mosque alone, home, or Qaza"]
  B --> C{"Allowed date, cycle open, slot free, own or any active mentor?"}
  C -- No --> X["Refused with the reason"]
  C -- Yes --> D{"Who submitted?"}
  D -- "Mentor" --> E["Verified at once: official"]
  D -- "Participant" --> F["Pending"]
  F --> G{"Any active mentor checks"}
  G -- "Accepts" --> E
  G -- "Rejects, with a reason" --> H["Not counted; may be submitted again"]
  E --> I["Counts in dashboards, and in ranking if mosque congregation"]
```

| | Submission | Review |
|---|---|---|
| Trigger | A prayer is performed | A participant submits |
| Actor | Participant or mentor | Any active mentor ([BR-58](BUSINESS-RULES.md#br-58)) |
| Preconditions | Date within the cycle, not in the future or before joining | Still pending, cycle not final |
| Success | `ACCEPTED` from a mentor, `PENDING` from a participant | Record verified, or rejected with a reason |
| Failure | Slot taken, date refused, cycle closed | Already reviewed: `409` naming who did |
| Authorization | Own, or any active mentor; the server decides how it is treated | Any active mentor, never their own |
| Database changes | `attendancerequests`, `prayerrecords` | Same |
| Audit | `ATTENDANCE_SUBMITTED`, `ATTENDANCE_RECORDED` | `ATTENDANCE_ACCEPTED`, `ATTENDANCE_REJECTED` |
| Edge cases | EC-22 to EC-33 | EC-30, EC-31 |

### Reviewing one participant at a time

`/mentor/verify` lists one card per participant with anything waiting, oldest first. Opening one (`/mentor/verify/[id]`) shows their waiting items by prayer day, oldest day first, Fajr to Isha within a day. Each item can be approved, or rejected with a reason. **Approve all for this day** first lists exactly what it will approve; there is no button for every day at once. The server (`POST /enrollments/:id/requests/approve-day`) checks every item belongs to that participant and that day, is still pending and is not the mentor's own; it saves them in one transaction, audits each as `ATTENDANCE_ACCEPTED` (with `bulk: true`), and skips and reports any another mentor decided first, so repeating it changes nothing. Qaza completions waiting are in their own section.

A mentor's entry states that they personally checked the child was in that congregation at the proper time ([BR-05](BUSINESS-RULES.md#br-05)). Sending the same request again never saves it twice.

## What each record stores

These facts are kept apart, never merged into one status:

| Fact | Field |
|---|---|
| Prayer and its original date | `prayer`, `date` |
| Place | `location`: `MOSQUE` or `HOME` |
| Congregation | `congregation` |
| On time or Qaza | `kind` |
| Who submitted, and as what | `submittedBy`, `source` |
| Verification and who verified | `verification`, `verifiedBy` |
| When submitted, and whether late | `submittedOn`, `late` |

A prayer with no record is **unreported**. It is never called missed or Qaza.

## Late attendance

```mermaid
flowchart LR
  A["Earlier prayer was never reported"] --> B["Mentor discusses it with the participant"]
  B --> C{"Mentor satisfied it is true?"}
  C -- No --> D["Stays unreported"]
  C -- Yes --> E["Submitted: original date kept, real submission date kept, marked late"]
```

Late describes the **report**, not the prayer: an on-time prayer reported late can still count. Until when this is allowed is [OQ-03](OPEN-QUESTIONS.md#oq-03) and [OQ-11](OPEN-QUESTIONS.md#oq-11).

## Spot checks and corrections

```mermaid
flowchart TD
  A["Ten random verified entries shown to the Admin"] --> B{"Suspicious?"}
  B -- No --> Z["Nothing changes"]
  B -- Yes --> C["Flagged with a reason; keeps counting"]
  C --> D["Admin asks the mentor, outside the app"]
  D --> E{"Decision, with a reason"}
  E -- "Correct or unclear" --> F["Entry stands"]
  E -- "Wrong" --> G["Record voided; original kept in its history"]
  G --> H["Ranking, streak and milestones recalculate"]
```

| | |
|---|---|
| Trigger | Admin doubts an entry |
| Actor | Admin |
| Preconditions | Cycle not final |
| Success | Review decided; the record stands, is amended, or is voided |
| Failure | Already decided; results final |
| Authorization | Admin only. One Admin may do it alone, pending [OQ-19](OPEN-QUESTIONS.md#oq-19) |
| Database changes | `reviews`, `prayerrecords`, `qazarecords` |
| Audit | `SPOT_CHECK_VIEWED`, `RECORD_FLAGGED`, `REVIEW_DECIDED`, `RECORD_CORRECTED` with before and after |
| Edge cases | EC-07, EC-17, EC-53, EC-78 to EC-80, EC-84 |

A mentor cannot undo their own mistake; they tell the Admin. Results cannot be finalized while any flag is open. **Not built yet:** messages to the mentor inside the app, and automatic flagging.

## Adding a child, and a guardian's objection

*Owner decision 2026-12-13 ([BR-62](BUSINESS-RULES.md#br-62)).* A mentor adds a child (name and birth date), optionally makes their login at once or later, and can record their attendance straight away. There is no consent step, tick or form. Children added before this, including those whose consent was missing, pending or withdrawn, work at once with no extra step.

If a guardian objects, the Admin opens **Participants → Remove**, confirms twice and gives a reason. The child is archived: their login ends, they leave every list and the top three, and every record is kept. **Restore** undoes it.
