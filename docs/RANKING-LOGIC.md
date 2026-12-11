# Ranking Logic

Implements [BR-05](BUSINESS-RULES.md#br-05), [BR-07](BUSINESS-RULES.md#br-07) to [BR-10](BUSINESS-RULES.md#br-10), [BR-33](BUSINESS-RULES.md#br-33) and [BR-38](BUSINESS-RULES.md#br-38). Code: `salah40-server/src/domain/ranking.js`, kept apart so the formula can change alone.

## Order

<!-- ranking-order:start -->
1. Higher number of verified on-time mosque-congregation prayers (maximum 200).
2. If equal, higher number of days with all five prayers performed in mosque congregation.
3. If equal, higher verified Fajr + Isha mosque-congregation count (maximum 80).
4. If all are equal, the participants share the same rank, using dense ranking. No one chooses between them.
<!-- ranking-order:end -->

> **Confirmed 2026-12-11.** The first criterion always takes precedence: 101 prayers and no full days beats 100 prayers and 20 full days. Nothing is counted twice: the old third criterion was the same number as the first, so it was removed.

| Measure | Field | Range |
|---|---|---|
| On-time mosque prayers | `onTimeMosqueCount` | 0–200 |
| Five-prayer mosque days | `fiveMosqueDays` | 0–40 |
| Fajr + Isha | `fajrIshaMosqueCount` | 0–80 |

## Does a prayer count?

```mermaid
flowchart TD
  A["Prayer"] --> B{"Verified by an authorized mentor, and not voided?"}
  B -- No --> X["Does not count"]
  B -- Yes --> C{"On time, not Qaza?"}
  C -- No --> X
  C -- Yes --> D{"At the mosque, in congregation?"}
  D -- No --> X
  D -- Yes --> E["Counts once"]
```

## Dense ranking

```mermaid
flowchart TD
  S["Sort by the three measures"] --> F["First: rank 1"]
  F --> N{"Another participant?"}
  N -- No --> Z["Done"]
  N -- Yes --> M{"All three equal to the previous?"}
  M -- Yes --> T["Same rank"]
  M -- No --> U["Previous rank + 1"]
  T --> N
  U --> N
```

| Participant | Prayers / full days / Fajr + Isha | Rank |
|---|---|---|
| A, B, C | 160 / 25 / 70 | 1 |
| D | 160 / 24 / 72 | 2 |
| E | 150 / 26 / 75 | 3 |

## Who can influence it

No one can set a rank, edit points, choose between ties or reorder the criteria: no screen, route or field exists. The Admin can change underlying attendance only through an audited correction, and archiving a participant does not remove their points. Ranking recalculates by itself and is saved only when results are final.
