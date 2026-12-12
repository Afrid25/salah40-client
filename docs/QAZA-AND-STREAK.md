# Qaza and Streak

Implements [BR-06](BUSINESS-RULES.md#br-06), [BR-11](BUSINESS-RULES.md#br-11) to [BR-15](BUSINESS-RULES.md#br-15) and [BR-44](BUSINESS-RULES.md#br-44). Code: `salah40-server/src/domain/streak.js`.

> Still open: home prayers ([OQ-02](OPEN-QUESTIONS.md#oq-02)), unreported days ([OQ-03](OPEN-QUESTIONS.md#oq-03)), details of preserved days ([OQ-16](OPEN-QUESTIONS.md#oq-16)), and review after the deadline ([OQ-35](OPEN-QUESTIONS.md#oq-35)).

## Rules

1. Qaza may be completed on its original day or the next day.
2. If **every** Qaza of a day is completed by the end of the next day, the streak is preserved.
3. If **any** is not, the streak breaks.
4. Qaza is never on time and never earns a ranking point.
5. An unreported prayer never becomes Qaza by itself.
6. The deadline is fixed and has no setting. For the last day, it is the day after the cycle ends, so results cannot be final before then.

## Workflow

```mermaid
flowchart TD
  A["Prayer reported as Qaza"] --> B{"By the mentor, or accepted by the mentor?"}
  B -- No --> U["Not Qaza yet"]
  B -- Yes --> C["DUE"]
  C --> D{"Who reports it completed?"}
  D -- Mentor --> F["COMPLETED"]
  D -- Participant --> E["COMPLETION_PENDING"]
  E --> G{"Mentor's decision"}
  G -- Accepts --> F
  G -- Rejects --> C
  F --> H{"All of that day's Qaza done by the end of the next day?"}
  H -- Yes --> P["Day preserved"]
  H -- No --> X["Streak breaks"]
```

| | |
|---|---|
| Trigger | A prayer is reported as Qaza |
| Actors | Participant, mentor |
| Preconditions | Enrolled, cycle open, date within the cycle |
| Success | Qaza recorded; day preserved or broken by the rule above |
| Failure | Completion date before the prayer or in the future; Qaza not due; own completion reviewed |
| Authorization | Participant own; any active mentor ([BR-58](BUSINESS-RULES.md#br-58)); nobody confirms their own |
| Database changes | `attendancerequests`, `prayerrecords`, `qazarecords` |
| Audit | `ATTENDANCE_*`, `QAZA_COMPLETION_SUBMITTED`, `QAZA_COMPLETION_ACCEPTED`, `QAZA_COMPLETION_REJECTED` |
| Edge cases | EC-10 to EC-21, EC-69 to EC-75 |

Each Qaza keeps its original date, completion date, submission date, submitter and verifier. A correction voids it without erasing it.

## Day status

The first matching row applies. The current day is not judged until it ends, and days before joining are ignored.

| Status | When | Streak |
|---|---|---|
| `BROKEN` | Any Qaza not completed in time | Returns to 0 |
| `AWAITING` | Anything unreported or pending, Qaza still due, or a full day including a home prayer | Unchanged; shown as provisional |
| `PRESERVED` | All five accounted for, with Qaza completed in time | Kept, but not increased |
| `COMPLETE` | All five verified, on time, at the mosque | + 1 |

| Five days | Result |
|---|---|
| Complete ×5 | Streak 5 |
| Complete, Complete, Preserved, Complete, Complete | Streak 4 |
| Complete, Complete, Awaiting, Complete, Complete | Streak 4, 1 awaiting |
| Complete, Complete, Broken, Complete, Complete | Streak 2 |

**Known weakness:** saying nothing keeps a provisional streak, while honestly reporting Qaza may lose it. OQ-03 should close this. A streak never affects ranking. Popups use a stricter test: [MILESTONES.md](MILESTONES.md).
