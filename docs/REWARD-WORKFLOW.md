# Results and Awards

Implements [BR-21](BUSINESS-RULES.md#br-21), [BR-37](BUSINESS-RULES.md#br-37) and [BR-38](BUSINESS-RULES.md#br-38).

```mermaid
flowchart TD
  A["Admin sets the award for each rank before the cycle starts"] --> B["40 days pass"]
  B --> C{"Is day 41, the last Qaza day, over?"}
  C -- No --> X["Finalizing refused"]
  C -- Yes --> D{"Anything pending or flagged?"}
  D -- Yes --> Y["Waits until resolved"]
  D -- No --> E["Final, by itself or by the Admin: cycle locked, ranking calculated and saved"]
  E --> F["Everyone at a rank gets that rank's award"]
  F --> G["Admin downloads the results file"]
```

| | |
|---|---|
| Trigger | The first visit or daily job from day 42, or the Admin's button |
| Actor | The system (`SYSTEM` in the audit log), or the Admin |
| Preconditions | Day 41 has passed, so the last day's Qaza has had its full time; nothing pending or flagged |
| Success | Results locked for good; two files are available: one safe to share, with ranks, codes or nicknames and awards; one private, with real names and figures, for giving out awards |
| Failure | Not ended, items pending, or already final |
| Authorization | Admin only |
| Database changes | `cycles`, `enrollments`, `rankingsnapshots` |
| Audit | `AWARDS_CHANGED`, `CYCLE_FINALIZED`, `RESULTS_EXPORTED` |
| Edge cases | EC-06 to EC-08, EC-47, EC-49, EC-53, EC-58 |

## Rules

- **Nobody chooses winners.** Awards come from the ranking, and equal ranks get equal awards.
- Someone with no qualifying prayers gets no award, so a cycle with no entries has no winners. *Recommended detail.*
- Prizes are never written into the code.
- Ties mean the number of winners is unknown in advance. Minimum scores, and what happens if prizes run short, are [OQ-09](OPEN-QUESTIONS.md#oq-09).
- There is no public news feed. Dashboards show the top three ranks, including everyone tied, as codes or approved nicknames with no figures.
- Final results cannot be corrected, so spot checks must be done by the end of day 41. An open flag holds results back.
- Results cannot be reopened ([OQ-28](OPEN-QUESTIONS.md#oq-28)).

| Participant | Rank | Award |
|---|---|---|
| A, B, C | 1 | All three receive the rank 1 award |
| D | 2 | Rank 2 award |
| E | 3 | Rank 3 award |
