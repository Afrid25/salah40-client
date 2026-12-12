# Admin Dashboard

A sidebar on a computer, with its own scrolling; on a phone a bottom bar, whose last button, **More**, opens the rest.

| Screen | Shows | Actions |
|---|---|---|
| Overview | The cycle and its day, participants, mentors, submissions waiting, flagged records | Shortcuts |
| Mentors | Name, email, state, whether they have signed in | Authorize, send the welcome or a reset link, suspend, restore, revoke, history |
| Participants | Everyone in a cycle, with who added them. Between cycles, those of the last one. Deleted children stay listed, marked Deleted | Add, record or withdraw consent, set a nickname, **add everyone to the new cycle**, delete, restore a deleted child |
| Campaign | Cycles and dates | Start, pause or resume, set awards |
| Reviews | Records that were flagged | Decide: correct, unclear, or wrong (which voids the record) |
| Spot checks | Ten random records | Flag, with a reason |
| Results and awards | The ranking, live or final | Finalize, download with or without names |
| Audit log | Everything that was done, newest first | Filter by action, by who acted (Admin, mentor, participant, system) and by outcome |
| Settings | | Language, theme, password, sign out |

Available in the API but without a screen: changing a record other than by voiding it (AMEND).

## Signing in

The Admin signs in at `/admin/login`, which is linked from nowhere, with email and password or with Google. Both land on the Overview at `/`.

- Someone already signed in as a mentor or a participant on that browser sees the form replaced by "আপনি মেন্টর হিসেবে সাইন ইন আছেন — সাইন আউট করে এডমিন হিসেবে প্রবেশ করুন" and a sign-out button, which brings them back to the form. The page no longer sends them to their own home.
- Any other `/admin/...` path goes to `/`, which shows each person their own home: the Admin the Overview, a mentor `/mentor`.
- The Admin opening a `/mentor/...` page is sent to `/`.
- The server decides who is the Admin: role ADMIN **and** an address in `ADMIN_EMAILS`, checked on every request. Setting role ADMIN by hand in the database gives nothing.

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
