# Admin Dashboard

A sidebar on a computer, with its own scrolling; on a phone a bottom bar, whose last button, **More**, opens the rest.

| Screen | Shows | Actions |
|---|---|---|
| Overview | The cycle and its day, participants, mentors, submissions waiting, flagged records | Shortcuts |
| Mentors | Name, email, state, whether they have signed in, children who need a new mentor | Authorize, send the welcome or a reset link, suspend, restore, revoke, history |
| Participants | Everyone in a cycle. Between cycles, those of the last one | Add, record or withdraw consent, set a nickname, change mentor, **add everyone to the new cycle**, delete |
| Campaign | Cycles and dates | Start, pause or resume, set awards |
| Reviews | Records that were flagged | Decide: correct, unclear, or wrong (which voids the record) |
| Spot checks | Ten random records | Flag, with a reason |
| Results and awards | The ranking, live or final | Finalize, download with or without names |
| Audit log | Everything that was done | |
| Settings | | Language, theme, password, sign out |

Available in the API but without a screen: restoring a deleted child, and changing a record other than by voiding it.

## Ranking

<!-- ranking-order:start -->
1. Higher number of verified on-time mosque-congregation prayers (maximum 200).
2. If equal, higher number of days with all five prayers performed in mosque congregation.
3. If equal, higher verified Fajr + Isha mosque-congregation count (maximum 80).
4. If all are equal, the participants share the same rank, using dense ranking. No one chooses between them.
<!-- ranking-order:end -->

It is calculated automatically. No control exists to drag, edit or override it.

## Rules

- Awards can be changed only before a cycle starts ([EVENT-MANAGEMENT.md](EVENT-MANAGEMENT.md)).
- Deleting takes two confirmations ([DELETION-POLICY.md](DELETION-POLICY.md)).
- Missing information reads "not reported", never "missed".
