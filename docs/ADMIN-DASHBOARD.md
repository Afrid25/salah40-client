# Admin Dashboard

## Sections

| Tab | Shows | Actions |
|---|---|---|
| Campaign | Every cycle, dates, live or final ranking | Start; pause or resume; set awards; finalize; download results with or without names |
| Mentors | Name, email, authorization, invitation status, children needing a new mentor | Authorize, resend invitation, suspend, restore, revoke, view history, recover a lost authenticator |
| Participants | Current cycle, and whose consent is missing | Add, record or withdraw consent, set a nickname, change mentor, issue a code, delete |
| Reviews | Open flags, random sample, audit log | Flag, decide |

Available in the API but without a screen yet: enroll in another cycle, restore, amend a record.

## Ranking table

Columns: rank, name, on-time congregation, five-prayer days, Fajr + Isha, award. The order is confirmed:

<!-- ranking-order:start -->
1. Higher number of verified on-time mosque-congregation prayers (maximum 200).
2. If equal, higher number of days with all five prayers performed in mosque congregation.
3. If equal, higher verified Fajr + Isha mosque-congregation count (maximum 80).
4. If all are equal, the participants share the same rank, using dense ranking. No one chooses between them.
<!-- ranking-order:end -->

- No drag, edit, sort or override control exists. A note reads "Calculated automatically".

## Settings

Awards can be changed only before a cycle starts, and nothing can change an active cycle ([EVENT-MANAGEMENT.md](EVENT-MANAGEMENT.md)).

## Deletion dialogs

**Confirmation 1:** "Delete [name]? Their login will stop working. 84 attendance records are kept." Buttons: Continue, Cancel.

**Confirmation 2:** "Type DELETE to confirm" and "Reason". Both are required.

Full rules: [DELETION-POLICY.md](DELETION-POLICY.md).

## Spot checks and flags

The system shows ten random entries. Any may be flagged with a reason. A review ends as correct, unclear or wrong; "wrong" voids the record and keeps the original. Routine mentor entries never appear as tasks.

## Statistics

Not built yet. Missing information must read "not reported", never "missed".
