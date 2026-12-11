# Documentation Consistency Report

> **Historical record.** It describes an earlier design with personal trackers, invitations and authenticator apps, which are gone.

**Date:** 2026-12-11, after the post-implementation review.

**Result:** links, IDs and ranking text pass an automated check. The documents and code were written by the same author, so an independent review is still needed.

## Decisions replaced

| Earlier | Now | Rule |
|---|---|---|
| Five-prayer days rank first | On-time mosque prayers rank first | BR-08 |
| Two lapsed days break a streak | One does | BR-13 |
| Admin sets a Qaza deadline, no default | End of the following day | BR-15 |
| Only the Admin creates profiles | Mentors too | BR-16 |
| Only the Admin reviews submissions | The participant's mentor | BR-30 |
| Admin approves awards | Automatic | BR-21 |
| Guardian accounts | None | BR-36 |
| Settings may change mid-event; events may pause | Future cycles only; pause between cycles | BR-27, BR-50 |
| Admin-only rankings | Top three shown to participants, as codes or nicknames | BR-24, BR-53 |

## Conflicts inside the latest request

| Conflict | How it was handled |
|---|---|
| The new first ranking criterion equals the old third | Confirmed by the owner; the duplicate was removed (BR-08) |
| "Admin configures the Qaza deadline" but it "ends at the end of the following day" | Confirmed as fixed; the stored setting was removed |
| "Maximum 80 points", but no points formula exists | 80 is the most Fajr and Isha prayers in 40 days; nothing was invented |
| Mentors have "guardian-like" duties, but consent must be approved | Mentors cannot give consent (OQ-07) |
| Next cycle starts at once, but the Admin configures future cycles | Works only if paused first; listed as a gap in EVENT-MANAGEMENT |

## Not verified

- No diagram has been rendered.
- No legal, safeguarding, religious-scholar or native-Bangla review.
- Tests run in Chrome on one computer only.
