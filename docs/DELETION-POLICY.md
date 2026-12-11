# Deletion Policy

Implements [BR-34](BUSINESS-RULES.md#br-34) and [BR-35](BUSINESS-RULES.md#br-35). Only the Admin can delete.

## Three different things

| Term | Meaning | Reversible |
|---|---|---|
| Archive (ordinary deletion) | Hidden from normal screens; kept as evidence | Yes |
| Cancel or void | A business decision with its own workflow, such as cancelling an event or correcting a record | Audited |
| Permanent erasure | Destroyed | No; unavailable until the policy is approved ([OQ-13](OPEN-QUESTIONS.md#oq-13)) |

## Two confirmations

```mermaid
flowchart TD
  A["Admin presses Delete"] --> B{"Allowed and not protected?"}
  B -- No --> R["Refused, attempt audited"]
  B -- Yes --> C["Confirmation 1: what, whose, related records, reversible or not"]
  C --> D{"Continue?"}
  D -- No --> Q["Cancelled, audited"]
  D -- Yes --> E["Confirmation 2: type DELETE and give a reason"]
  E --> F{"Correct, unexpired and record unchanged?"}
  F -- No --> S["Refused, audited, start again"]
  F -- Yes --> G["Archived with audit entry in one transaction"]
  G --> H["Restore available"]
```

The server enforces both steps. Calling the API directly cannot skip one:

| State | Meaning |
|---|---|
| `PREVIEWED` | Deletion opened and impact calculated |
| `ACKNOWLEDGED` | Confirmation 1 given |
| `EXECUTED` | Confirmation 2 given, record archived |

Safeguards against accidents:

- A request belongs to one Admin and one record, and expires after 10 minutes.
- It can be executed once. Repeating it is refused.
- If the record changes after the preview, it must be previewed again.
- Attempts are audited separately from the deletion, so a failed attempt is still recorded.

The Admin types `DELETE` in both languages.

## What can be archived

| Record | Rule |
|---|---|
| Participant | Yes: hidden and login suspended. Attendance is kept and **still counts**, so deletion cannot change a ranking ([OQ-33](OPEN-QUESTIONS.md#oq-33)) |
| Mentor | Suspended, not deleted |
| Attendance | Never deleted; voided only by an audited correction |
| Cycles, final results, audit entries, original submissions | **Never** |

## Recorded for every attempt

Admin, time, reason, affected record, step reached, result. Personal values are not copied into the log.
