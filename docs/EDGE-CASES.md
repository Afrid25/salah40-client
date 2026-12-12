# Edge Cases

## Ranking

<!-- ranking-order:start -->
1. Higher number of verified on-time mosque-congregation prayers (maximum 200).
2. If equal, higher number of days with all five prayers performed in mosque congregation.
3. If equal, higher verified Fajr + Isha mosque-congregation count (maximum 80).
4. If all are equal, the participants share the same rank, using dense ranking. No one chooses between them.
<!-- ranking-order:end -->

| ID | Case | Expected |
|---|---|---|
| EC-01 | More mosque prayers but fewer five-prayer days | Ranks higher, always |
| EC-02 | Four prayers verified in congregation, fifth pending | Not a five-prayer day yet |
| EC-03 | Four in mosque, one at home | Not a five-prayer day; four count to the total |
| EC-04 | In mosque but alone | Not a mosque point |
| EC-05 | In congregation at home | Not a mosque point |
| EC-06 | Three fully tied at the top, then one lower | Ranks 1, 1, 1, 2; same award for the three |
| EC-07 | Tied, then a record is corrected before finalizing | Ranks recalculated; tie may end |
| EC-08 | Everyone has zero | All rank 1; whether any award is due is OQ-09 |
| EC-09 | All 200 slots in congregation | 40 / 80 / 200 |

## Qaza and streak

| ID | Case | Expected |
|---|---|---|
| EC-10 | One of two Qaza completed | Day stays open, streak provisional |
| EC-11 | All five prayers Qaza and completed | Day preserved, no mosque points |
| EC-12 | Fajr Qaza made up in mosque congregation | No Fajr + Isha point |
| EC-13 | Same for Dhuhr, Asr or Maghrib | No point |
| EC-14 | Completion rejected | Returns to due, streak not broken |
| EC-15 | Any Qaza not completed by the end of the next day | Streak breaks |
| EC-16 | Completion submitted before, reviewed after the deadline | OQ-35 |
| EC-17 | Marked Qaza by mistake | Audited correction; Qaza record voided |
| EC-18 | Nothing submitted for a day | Unreported: not missed, not Qaza |
| EC-19 | Participant's own entry not reviewed for a week | Stays pending, streak not broken |
| EC-20 | Day has an unreported slot and an open Qaza | Unresolved |
| EC-21 | Qaza from day 40 | Depends on OQ-11 |

## Dates

| ID | Case | Expected |
|---|---|---|
| EC-22 | Isha prayed after midnight | Belongs to its prayer date (OQ-10) |
| EC-23 | Phone in another time zone | Campaign time zone is used |
| EC-24 | Date before day 1, after day 40, or in the future | Refused |
| EC-25 | Joined on day 10 | Ends on day 40; days 1–9 not missed; recording them is OQ-14 |
| EC-26 | Friday Dhuhr as Jumu'ah | OQ-15 |
| EC-27 | Traveller, ill, or otherwise exempt | OQ-12 and OQ-15 |

## Attendance and permissions

| ID | Case | Expected |
|---|---|---|
| EC-28 | Submit pressed twice | One request |
| EC-29 | Participant and mentor submit the same slot | Second refused; the mentor reviews the first |
| EC-30 | Same request reviewed twice at once | First wins, second gets `409` |
| EC-31 | Someone reviews their own submission | Always refused |
| EC-32 | Two mentors review the same item | The first counts; the second gets `409` with the first one's name, and nothing is saved twice ([BR-58](BUSINESS-RULES.md#br-58)) |
| EC-33 | Participant requests another's history | `404` |
| EC-34 | Only one Admin exists, and a correction is needed | OQ-19 |

## Accounts and privacy

| ID | Case | Expected |
|---|---|---|
| EC-35 | Code redeemed twice at once | One succeeds |
| EC-36 | Code expired, or five wrong tries | Refused; Admin sends a new one |
| EC-37 | Siblings share a phone | Separate codes and logins |
| EC-38 | Two participants with the same name and birth date | Admin is asked to confirm; a mentor is not told, and it is logged for the Admin |
| EC-39 | Activated with a request pending | Request unaffected |
| EC-40 | Participant loses the phone | Reset on the same user |
| EC-41 | Duplicate found after both have history | Admin merge |
| EC-42 | Consent withdrawn mid-campaign | Recording stops |
| EC-43 | Permanent erasure requested after results | Unavailable until OQ-13; proposed: results anonymized |
| EC-44 | Restored backup contains deleted person | Deletion applied again |

## Events and settings

| ID | Case | Expected |
|---|---|---|
| EC-45 | Settings changed during a cycle | Current cycle unaffected |
| EC-46 | Admin tries to change a rule for past days | Impossible |
| EC-47 | Two Admins finalize at once | One succeeds |
| EC-48 | A child turns 16 mid-cycle | Finishes the cycle (OQ-43) |
| EC-49 | Attendance saved while results are being finalized | Either counted or refused, never lost |
| EC-50 | Admin pauses during a cycle | It continues; only the next one is held back |
| EC-51 | One person in two cycles | One profile, separate attendance and rank |
| EC-52 | Mentor serves in two cycles | Sees everyone enrolled in each ([BR-58](BUSINESS-RULES.md#br-58)) |
| EC-53 | Correction requested after finalization | Refused (OQ-28) |

## Deletion

| ID | Case | Expected |
|---|---|---|
| EC-54 | Admin confirms once and closes the page | Nothing deleted; attempt expires |
| EC-55 | Delete pressed twice, or request repeated | One deletion |
| EC-56 | Record changes between confirmations | Refused; preview again |
| EC-57 | Attendance archived | Still counts toward ranking |
| EC-58 | Finalized award deletion | Refused, audited |
| EC-59 | Phrase typed wrongly | Refused, audited |

## Milestones and language

| ID | Case | Expected |
|---|---|---|
| EC-60 | Streak shows 7 but a day is pending | No popup |
| EC-61 | Pending middle day verified later | Popup once |
| EC-62 | Milestone earned, then a day corrected | Revoked quietly; not repeated if re-earned |
| EC-63 | New phone after seeing the popup | Not shown again |
| EC-64 | Language switched with the popup or a form open | Text changes; entries kept |
| EC-65 | Same Bangla name typed in two Unicode forms | Treated as the same text |

## Mentor authorization

| ID | Case | Expected |
|---|---|---|
| EC-66 | Someone not authorized tries to become a mentor | Refused: no sign-up exists, and an unknown Google account leaves nothing behind |
| EC-67 | Mentor suspended while signed in | Access ends at once |
| EC-68 | Welcome link opened twice or after 24 hours | Refused; the Admin sends another |

## Qaza deadline, age and cycles

| ID | Case | Expected |
|---|---|---|
| EC-69 | One day lapsed, next day fine | Streak broke on the lapsed day |
| EC-70 | Lapsed, unreported, lapsed | Breaks at each lapsed day |
| EC-71 | Two Qaza from different dates, one completed | Counts only for its named date |
| EC-72 | Qaza completed after the next day ended | Recorded; the streak is still broken; no points |
| EC-73 | Completion pending when the deadline passes | Not lapsed, not preserved; OQ-35 |
| EC-74 | Admin tries to change the Qaza deadline | Impossible |
| EC-75 | Correction shows a lapsed Qaza was really on time | Streak re-evaluated; audited |
| EC-76 | Participant older than 15 or younger than 7 | Refused for the campaign |
| EC-77 | Results while a submission or flag is open on day 42 | They wait; final on the next visit after it is dealt with |

## Mentor trust and review

| ID | Case | Expected |
|---|---|---|
| EC-78 | Mentor enters something wrong | Cannot edit; tells the Admin, who starts a correction |
| EC-79 | Mentor does not answer a question | Admin may still decide |
| EC-80 | Review decides "wrong" | Original kept; only a correction changes the record |
| EC-81 | Cycle ends with the next one paused | No new cycle until resumed with a start date |
| EC-82 | Mentor submits 200 entries in a minute | Accepted. Automatic flagging is not built yet |
| EC-83 | Mentor submits after assignment ended | Refused |
| EC-84 | Entry flagged | Keeps counting; blocks finalizing (OQ-39) |

## Consent and recovery

| ID | Case | Expected |
|---|---|---|
| EC-85 | Attendance is being saved as consent is withdrawn | Saved before it, or refused |
| EC-86 | Consent withdrawn with a submission waiting | Mentor may reject it, not accept it |
| EC-87 | Deleted child restored after consent was withdrawn | Profile returns; login does not |
| EC-88 | Password link used twice, late, or by a suspended mentor | Refused |
| EC-89 | The API stops while saving | The next save may be refused with `BUSY` for up to a minute; trying again never saves twice |
| EC-90 | Someone asks to reset an address that has no account | Same answer; no email |

## Signing in and mentor registry

| ID | Case | Expected |
|---|---|---|
| EC-91 | Right password, wrong page for the role | Refused |
| EC-92 | An email already in use is added as a mentor | Refused: one account per email |
| EC-93 | Mentor revoked while using the app | Next request refused |
| EC-94 | Revoked mentor is added again | Works again with the same account; old sessions stay ended |
| EC-95 | Revoked mentor had children | Admin sees the count and moves them |
