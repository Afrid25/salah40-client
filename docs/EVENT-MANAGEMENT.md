# Campaign Cycles

Implements [BR-01](BUSINESS-RULES.md#br-01), [BR-26](BUSINESS-RULES.md#br-26) to [BR-29](BUSINESS-RULES.md#br-29) and [BR-50](BUSINESS-RULES.md#br-50). Formerly "events": one event is now one 40-day cycle of the series.

## Lifecycle

A cycle's state is worked out from its dates, so nobody can set it by hand.

```mermaid
stateDiagram-v2
  [*] --> SCHEDULED: created
  SCHEDULED --> ACTIVE: start date arrives
  ACTIVE --> ENDED: day 40 is over
  ENDED --> FINALIZED: day 42, or Admin finalizes
```

```mermaid
flowchart TD
  A["Day 40 ends"] --> B{"Next cycle paused?"}
  B -- No --> C["Next cycle starts the following day, by itself"]
  B -- Yes --> D["Waits"]
  D --> E["Admin resumes and chooses a start date"]
  E --> C
```

| | |
|---|---|
| Trigger | Admin starts the campaign; afterwards it happens on the next visit, or by the daily job just after midnight |
| Actor | Admin, system |
| Preconditions | Start date today or later; one series for now |
| Success | Exactly 40 days; the end date is calculated |
| Failure | Past start date; a second series |
| Authorization | Admin only |
| Database changes | `series`, `cycles` |
| Audit | `SERIES_CREATED`, `CYCLE_STARTED`, `NEXT_CYCLE_PAUSED`, `NEXT_CYCLE_RESUMED` |
| Edge cases | EC-45 to EC-53, EC-81 |

## Rules

- **An active cycle cannot be paused.** Pausing holds back only the next one.
- Each cycle keeps its own awards. The Qaza deadline is a fixed rule, not a setting.
- Awards can be set only before a cycle starts, so a change can never favor someone. A new cycle copies the previous one's awards.
- Participants must be enrolled in each new cycle; assignments belong to one cycle. Participants → **Add everyone** does it at once, each with the mentor they had.
- Ended cycles and their results stay available. Entries remain possible until results are final: from day 42, by themselves, once nothing waits for review.
- Dates use Bangladesh time.

## Known gaps

- Because the next cycle starts as soon as one ends, its awards cannot be edited unless the next cycle is paused and resumed with a later date. Likewise, a campaign that starts today has no chance to set awards. **Choose a start date at least one day ahead.**
- Only one series can exist.

## Project Owner

The Project Owner is a person, not an app role ([BR-45](BUSINESS-RULES.md#br-45)). Their approvals, such as permanent erasure or reopening results, happen outside the app and should be kept in writing.
