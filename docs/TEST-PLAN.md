# Test Plan

Targets: at least 80% coverage overall, every branch of ranking and streak logic. Tests are written before the code they test.

| Level | Covers |
|---|---|
| Unit | Ranking, streak, day status, validation |
| Integration | API, permissions, transactions, database constraints |
| End to end | The main journeys of each role |
| Other | Accessibility, security, load, restore rehearsal |

All test data is invented. Real participant data is never used.

## Ranking

<!-- ranking-order:start -->
1. Higher number of verified on-time mosque-congregation prayers (maximum 200).
2. If equal, higher number of days with all five prayers performed in mosque congregation.
3. If equal, higher verified Fajr + Isha mosque-congregation count (maximum 80).
4. If all are equal, the participants share the same rank, using dense ranking. No one chooses between them.
<!-- ranking-order:end -->

| ID | Type | Test | Expected | Edge |
|---|---|---|---|---|
| TC-01 | Normal | 101 prayers and no full days against 100, 20 full days and 40 Fajr + Isha | First wins, live and final | EC-01 |
| TC-02 | Normal | Equal prayers; 6 full days against 5 | First wins |  |
| TC-03 | Normal | Equal prayers and days; Fajr + Isha 25 against 20 | First wins |  |
| TC-04 | Exception | Two, then three, identical | Same rank, dense, no order implied | EC-06 |
| TC-05 | Boundary | All 200 mosque points | 40/80/200 | EC-09 |
| TC-06 | Boundary | No points | 0/0/0 | EC-08 |
| TC-07 | Exception | Pending fifth prayer | Not a five-prayer day | EC-02 |
| TC-08 | Exception | Mosque alone; congregation at home; mixed day | Counted per rule | EC-03 to EC-05 |
| TC-09 | Regression | Different streak, name, join date; same metrics | Still tied | |
| TC-10 | Exception | Correction breaks a tie before finalization | Ranks recalculated, audited | EC-07 |
| TC-11 | Property | Random data | Invariants in RANKING-LOGIC hold; input order has no effect | |

## Qaza and streak

| ID | Type | Test | Expected | Edge |
|---|---|---|---|---|
| TC-12 | Normal | Five on-time prayers | Streak + 1 | |
| TC-13 | Normal | All Qaza of a day completed | Preserved | EC-11 |
| TC-14 | Exception | One of two completed | Provisional | EC-10 |
| TC-15 | Exception | Completed Fajr and Isha Qaza in mosque | No ranking points | EC-12 |
| TC-16 | Exception | Other Qaza in mosque | No points | EC-13 |
| TC-17 | Exception | Completion rejected | Due again, not broken | EC-14 |
| TC-18 | Exception | Pending, unreported or rejected slots | Unresolved, not broken; unreported never becomes missed or Qaza | EC-18 to EC-20 |
| TC-19 | Exception | Qaza record saved with congregation data | Refused | |
| TC-20 | Boundary | Ages 6, 7, 15, 16, 17, 18 | Only 7 and 15 may join | EC-76 |
| TC-21 | Boundary | Qaza at the end of the next day, and a day later; late review | Preserved; broken; waiting | EC-16, EC-21, EC-69 |
| TC-22 | Exception | Wrong classification corrected | Audited and recalculated | EC-17 |
| TC-23 | Normal | Every example in QAZA-AND-STREAK | As listed | |

## Dates

| ID | Type | Test | Expected | Edge |
|---|---|---|---|---|
| TC-24 | Boundary | Day 0, 1, 40, 41 | Only 1 and 40 accepted | EC-24 |
| TC-25 | Boundary | Late joiner | Same end date; earlier days ignored | EC-25 |
| TC-26 | Boundary | Around midnight, foreign time zone | Campaign date used | EC-22, EC-23 |
| TC-27 | Blocked by OQ-12, OQ-15 | Jumu'ah, travel, exemption | To be defined | EC-26, EC-27 |

## Permissions

| ID | Type | Test | Expected | Edge |
|---|---|---|---|---|
| TC-28 | Normal | Every endpoint with every role and scope | Matches matrix | |
| TC-29 | Exception | Participant or mentor out of scope | `404` | EC-33 |
| TC-30 | Exception | Two mentors review the same item | One wins; the other gets `409` with the winner's name | EC-32 |
| TC-31 | Exception | Anyone reviews an entry they submitted | Refused | EC-31, EC-34 |
| TC-32 | Exception | Client sends `status`, `rank`, `verifiedBy` | Refused | |

## Attendance

| ID | Type | Test | Expected | Edge |
|---|---|---|---|---|
| TC-33 | Exception | Repeat, or two people for one slot | One request | EC-28, EC-29 |
| TC-34 | Exception | Two reviewers at once | One wins | EC-30 |
| TC-35 | Exception | Audit write fails | Change undone | |

## Accounts and privacy

| ID | Type | Test | Expected | Edge |
|---|---|---|---|---|
| TC-36 | Normal | Create, record, activate | Same ID, history and audit; one profile | EC-39 |
| TC-37 | Exception | Simultaneous redemption | One succeeds | EC-35 |
| TC-38 | Exception | Expired, reused, or guessed code | Refused, locked | EC-36 |
| TC-39 | Boundary | Many unactivated profiles | All allowed (unique index ignores null) | |
| TC-40 | Exception | Siblings; same names; lost phone; merge | As in EDGE-CASES | EC-37, EC-38, EC-40, EC-41 |
| TC-41 | Exception | Register a minor while registration is off | Refused | EC-42 |
| TC-42 | Blocked by OQ-13 | Erase; then restore a backup | Data stays erased | EC-43, EC-44 |
| TC-43 | Normal | PWA cache after use and sign-out | No personal data | |
| TC-44 | Exception | Signed-out visitor calls every endpoint; participant and mentor call rankings | No history or ranking exposed (BR-24) | |

## Required by the owner

The 20 scenarios from the remediation request, in the same order.

| ID | # | Test | Expected | Edge |
|---|---|---|---|---|
| TC-45 | 1 | Mentor tries to delete attendance, in the app and by API | No control; `403`; audited; record unchanged | |
| TC-46 | 2 | Mentor tries to delete a participant | Same | |
| TC-47 | 3 | Mentor opens a participant another mentor added; and an id that is not enrolled | Allowed; `404` | EC-52 |
| TC-48 | 4 | Mentor reviews their own entry; a suspended mentor reviews anything | `403`; `401` | EC-31 |
| TC-49 | 5 | Admin skips a step, reverses steps, mistypes, lets it expire, repeats it | Archived only after both confirmations, once | EC-54 to EC-56, EC-59 |
| TC-50 | 6 | Deletion succeeds, is refused, and fails | Each audited with Admin, time, reason, resource, result | EC-58 |
| TC-51 | 7 | Admin changes awards after a cycle starts | Refused | EC-45, EC-48 |
| TC-52 | 8 | Pause during a cycle, then compare records | Identical; all kept | EC-45, EC-49 |
| TC-53 | 9 | Admin sends a rank or points to every endpoint; archives attendance | Refused; ranking unchanged | EC-57 |
| TC-54 | 10 | Three identical top results | All rank 1 | EC-06 |
| TC-55 | 11 | One lower result | Rank 2, never 4; the next rank 3 | EC-06 |
| TC-56 | 12 | Two people share rank 1 | Both get the same award; no way to choose | EC-06 |
| TC-57 | 13 | Seven days submitted, one unverified; streak reads 7 | No milestone | EC-60 |
| TC-58 | 14 | Seven verified days; also a middle day verified last | Popup shown once | EC-61 |
| TC-59 | 15 | Reopen, sign in again, use another phone, correct and restore a day | Not repeated | EC-62, EC-63 |
| TC-60 | 16 | Popup in Bangla and English, at 320 px and desktop, by keyboard | Correct text, dismissible | EC-64 |
| TC-61 | 17 | Listed Bangla words in every component, on Android, Windows and iPhone | No clipping or broken joins | EC-65 |
| TC-62 | 18 | View ranking and awards after finalizing and archiving the event; attempt a correction | Available, unchanged; refused | EC-53 |
| TC-63 | 19 | Call every endpoint directly as each role and signed out | Matches matrix | EC-33, EC-66 |
| TC-64 | 20 | Two finalizations at once | One saved | EC-47 |

TC-57 to TC-60 also depend on [OQ-02](OPEN-QUESTIONS.md#oq-02) and [OQ-16](OPEN-QUESTIONS.md#oq-16).

## Additional

| ID | Type | Test | Expected | Edge |
|---|---|---|---|---|
| TC-65 | Exception | Change a rule for past days | Refused, audited | EC-46 |
| TC-66 | Exception | Every invalid lifecycle transition | Refused | |
| TC-67 | Normal | Pause and resume | Only the next cycle is affected | EC-50, EC-81 |
| TC-68 | Normal | One person and one mentor in two cycles | Fully separate | EC-51, EC-52 |
| TC-69 | Exception | Mentor welcome link: wrong, expired, reused, suspended | All refused | EC-67, EC-68 |
| TC-70 | Exception | Mentor requests a login code | `403` |  |
| TC-71 | Normal | Every text key exists in both languages; switch mid-form | Nothing missing or lost | EC-64 |
| TC-72 | Security | Other origins, query injection, sign-in limits and lockout, hidden child email | All refused |  |
| TC-73 | Exception | Any mentor approves a correction through any endpoint | `403` | |
| TC-74 | Property | Random results | Dense ranks: start at 1, no gaps, equal only when all metrics equal | |

## Second owner request

The 17 scenarios from the second remediation, in the same order.

| ID | # | Test | Expected | Edge |
|---|---|---|---|---|
| TC-75 | 1 | Mentor submits for any enrolled participant | Verified at once, mentor recorded |  |
| TC-76 | 2 | Mentor creates a profile | Allowed; shown as added by that mentor |  |
| TC-77 | 3 | Mentor reviews own submission | `403` | EC-31 |
| TC-78 | 4 | Mentor requests a correction | `403` | EC-78 |
| TC-79 | 5 | Mentor submits; no Admin acts | Counts in ranking; no Admin task created | |
| TC-80 | 6 | Admin runs a spot check | System picks; reviews open; entries unchanged | |
| TC-81 | 7 | Flag, decide; also a burst of entries | Audited; open flag blocks finalizing | EC-79 to EC-82, EC-84 |
| TC-82 | 8 | Each review decision | Audited with reason; original unchanged | EC-80 |
| TC-83 | 9 | Admin looks for a Qaza deadline setting | None exists | EC-74, EC-77 |
| TC-84 | 10 | All Qaza of a day completed next day in time; then only some | Preserved; not preserved | EC-71 |
| TC-85 | 11 | One lapsed day | Streak breaks | EC-15, EC-70 |
| TC-86 | 12 | Qaza completed after the deadline | Streak broken, no points | EC-72 |
| TC-87 | 13 | Completion pending as the deadline passes | Not lapsed, streak not broken, finalizing refused | EC-73 |
| TC-88 | 14 | Every Qaza state, submitted by mentor and participant, in a mosque | Never a Fajr or Isha point | EC-12 |
| TC-89 | 15 | 21 verified days; 14, then a break, then 7 | Popups at 7, 14, 21; at 7, 14, then one more | |
| TC-90 | 16 | Late verification of an old day joins two runs | No repeat and no overlap | EC-61, EC-63 |
| TC-91 | 17 | Change every setting, then correct a record | Submissions, old versions and past results intact | EC-45, EC-75 |

## Third owner request

| ID | Type | Test | Expected | Edge |
|---|---|---|---|---|
| TC-93 | Normal | 4 mosque + 1 home | 4, 1 and 5; congregation at home refused | |
| TC-94 | Normal | Late entry | Keeps original date, real submission date, marked late | |
| TC-95 | Boundary | Cycle of 40 days; next starts by itself, even if checked twice | One new cycle, the day after | EC-81 |
| TC-96 | Exception | Attendance during finalizing | Counted or refused | EC-49 |
| TC-97 | Normal | Results file with Bangla names and a formula-like name | Readable; formula made harmless | |
| TC-98 | Normal | Top three with ties | Everyone tied is listed, with no figures | |

## Post-implementation review

| ID | Type | Test | Expected | Edge |
|---|---|---|---|---|
| TC-99 | Boundary | Finalize on the day after a cycle ends, then the next | Refused; allowed | |
| TC-100 | Exception | Child without consent: attendance, code, next cycle | All refused | |
| TC-101 | Exception | Mentor, child or stranger records consent | Refused | |
| TC-102 | Normal | Withdraw, then give consent again | Stops at once, history kept; resumes | EC-85 to EC-87 |
| TC-103 | Privacy | Top three seen by another child | Code or nickname only | |
| TC-104 | Privacy | Both results files | Names only in the private one; both logged | |
| TC-105 | Security | Every campaign and Admin route without signing in; every Admin route as mentor and child | All refused | |
| TC-106 | Security | Password reset: used, expired, suspended, unknown, locked | Safe each time | EC-88, EC-90 |

## Mentor authorization and sign-in

The owner's eleven required tests, in order, then two more.

| ID | # | Test | Expected | Edge |
|---|---|---|---|---|
| TC-108 | 1 | Unregistered email signs in as Mentor | Refused | |
| TC-109 | 2 | Ordinary User chooses Mentor | Refused | EC-91 |
| TC-110 | 3 | Authorized, unverified email | Refused | |
| TC-111 | 4 | Verified, unauthorized email | Refused | |
| TC-112 | 5 | Authorized and verified Mentor | Signs in | |
| TC-113 | 6 | Suspended Mentor | Refused; works again once restored | |
| TC-114 | 7 | Revoked Mentor | Refused; cannot simply be restored | |
| TC-115 | 8 | Sign in as User | Never any Mentor permission | EC-91 |
| TC-116 | 9 | Role changed in the request | Refused or ignored | |
| TC-117 | 10 | Mentor APIs after revocation | All refused | EC-93 |
| TC-118 | 11 | History after revocation | Identical | |
| TC-120 | | Add a revoked Mentor again | Verified again; their children were served by others meanwhile | EC-94, EC-95 |

## Automated today

| Suite | Covers |
|---|---|
| `salah40-server/test/unit.test.js` | Ranking, Qaza, streak, milestones, dates, ages |
| `salah40-server/test/api.test.js`, `safeguards.test.js` | Permissions, attendance, cycles, results, consent, privacy, deletion |
| `salah40-server/test/auth.test.js`, `identity.test.js`, `mentors.test.js`, `childLogins.test.js`, `passwords.test.js` | Signing in, each role's door, the mentor registry, children's logins, passwords and email |
| `salah40-server/test/attendanceTimeout.test.js` | Every prayer, place and role; a save after the API died mid-save |
| `salah40-server/test/deploy.test.js` | The daily job twice, Bangladesh days under other clocks, the proxy, cookies, production settings, wiping data |
| `salah40-client/e2e/campaign.spec.js` | Chrome: the main journey |
| `salah40-client/e2e/smoke.spec.js` | Chrome: every other feature, by each role |
| `salah40-client/e2e/visual.spec.js` | Chrome: every screen at 320, 375, 768 and 1280 px, in Bangla and English, light and dark |

Server tests use a real MongoDB in memory and real HTTP.

Commands: `npm test` and `npm run coverage` in the server; `npm run lint`, `npm run build` and `npm run e2e` in the client.

**Not automated yet:** load, screen readers, Firefox, Safari and real phones, backup restore, milestone popup on screen (TC-60), and listed Bangla words in every component (TC-61). A case in this plan is a specification; only those the suites cover have been run.

## Release checks

- End to end: Admin signs up and starts a cycle; mentor joins, adds a child and records a prayer; child signs in and submits; mentor accepts; Admin deletes with two confirmations.
- Load: 500 participants submitting within 10 minutes.
- Accessibility: automated checks plus a manual keyboard and screen-reader pass.
