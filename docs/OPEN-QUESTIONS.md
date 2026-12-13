# Open Questions

Only the Project Owner can close a question. Recommendations are proposals, not decisions.

**27 open, 19 resolved, 1 merged.**

- **Blocks launch: yes** means no real child may use the app until it is answered.
- **Before cycle 1** means the app works with a safe assumption, but rules cannot change during a cycle, so decide before the first one starts.
- **Blocks building** means a feature cannot be built until answered.

| ID | Topic | Blocks building | Blocks launch |
|---|---|---|---|
| [OQ-07](#oq-07) | Parental consent process | **Closed 2026-12-13** | No |
| [OQ-46](#oq-46) | Nicknames in the top three | No | **Yes** |
| [OQ-13](#oq-13) | Retention and erasure | Yes: erasure | **Yes** |
| [OQ-10](#oq-10) | Where a day begins | No | **Yes** |
| [OQ-02](#oq-02) | Home prayers in streaks | No | Before cycle 1 |
| [OQ-03](#oq-03) | Unreported attendance | No | Before cycle 1 |
| [OQ-16](#oq-16) | Qaza details | No | Before cycle 1 |
| [OQ-35](#oq-35) | Review pending at a deadline | No | Before cycle 1 |
| [OQ-09](#oq-09) | Award policy | No | Before cycle 1 |
| [OQ-11](#oq-11) | Closing period | No | Before cycle 1 |
| [OQ-12](#oq-12) | Exemptions | Yes: exemptions | Before cycle 1 |
| [OQ-14](#oq-14) | Late joiners | No | Before cycle 1 |
| [OQ-15](#oq-15) | Jumu'ah and travel | No | Before cycle 1 |
| [OQ-33](#oq-33) | Leaving a cycle | No | Before cycle 1 |
| [OQ-39](#oq-39) | Flagged entries | No | Before cycle 1 |
| [OQ-19](#oq-19) | Approving corrections | Yes: a second approver | No |
| [OQ-28](#oq-28) | Reopening final results | Yes: reopening | No |
| [OQ-21](#oq-21) | Mentor assignments | Yes: co-mentors | No |
| [OQ-23](#oq-23) | Offline and notifications | Yes: both | No |
| [OQ-18](#oq-18) | Seeing your own rank | No | No |
| [OQ-34](#oq-34) | Language defaults | No | No |
| [OQ-36](#oq-36) | Outages | No | No |
| [OQ-37](#oq-37) | Admin safety | No | No |
| [OQ-43](#oq-43) | Birthdays during a cycle | No | No |

## Resolved by the Project Owner

### OQ-01
**Qaza deadline.** The end of the following day ([BR-15](BUSINESS-RULES.md#br-15)).

### OQ-04
**Verifying mentor submissions.** Mentors are trusted; no routine approval; Admin spot checks ([BR-42](BUSINESS-RULES.md#br-42)).

### OQ-05
**Evidence of mosque congregation.** The mentor's verification ([BR-05](BUSINESS-RULES.md#br-05)).

### OQ-06
**Qaza in ranking.** Excluded everywhere ([BR-05](BUSINESS-RULES.md#br-05)).

### OQ-17
**Registration.** Mentors create participants ([BR-16](BUSINESS-RULES.md#br-16)).

### OQ-20
**Tie review.** Ties share a rank under dense ranking ([BR-09](BUSINESS-RULES.md#br-09)).

### OQ-22
**Languages.** Bangla and English ([BR-40](BUSINESS-RULES.md#br-40)).

### OQ-25
**Duties Track.** The five daily prayers ([BR-43](BUSINESS-RULES.md#br-43)).

### OQ-26
**Retroactive changes.** Never ([BR-29](BUSINESS-RULES.md#br-29)).

### OQ-27
**Pausing.** Only between cycles ([BR-50](BUSINESS-RULES.md#br-50)).

### OQ-29
**Guardian linking.** No guardian accounts ([BR-36](BUSINESS-RULES.md#br-36)).

### OQ-30
**Mentor powers.** Now create, submit, and review participants' own submissions ([BR-30](BUSINESS-RULES.md#br-30)).

### OQ-31
**Owner.** A person, not an application role; two Admins are not required ([BR-45](BUSINESS-RULES.md#br-45)).

### OQ-32
**Milestones.** Recur every seven consecutive qualifying days ([BR-39](BUSINESS-RULES.md#br-39)).

### OQ-38
**Who reviews participants' submissions.** Their mentor ([BR-30](BUSINESS-RULES.md#br-30)).

### OQ-40
**Form of the Qaza deadline.** The end of the following day ([BR-15](BUSINESS-RULES.md#br-15)).

### OQ-41
**Two consecutive days.** One lapsed day breaks the streak ([BR-13](BUSINESS-RULES.md#br-13)).

### OQ-42
**Ranking formula.** On-time mosque congregation always decides first ([BR-08](BUSINESS-RULES.md#br-08)).

### OQ-47
**Late-reported prayers in ranking.** *Decided 2026-12-13:* a prayer reported after its day still counts once a mentor verifies it as on time at the mosque in congregation; the `late` flag is kept but never lowers a rank ([BR-61](BUSINESS-RULES.md#br-61)). Raised by the production-readiness audit as D4.

## Merged

### OQ-08
**Participant identity and login.** Signing in uses the participant code and a password. What remained is the same question as [OQ-44](#oq-44).

## Blocks launch

### OQ-07
**Closed 2026-12-13 by owner decision [BR-62](BUSINESS-RULES.md#br-62): consent is not required.** Guardians always allow participation, and an objection is handled by the Admin's archive or deletion. The questions below no longer apply and are kept as history.

*Superseded:* **Parental consent process.** *Decided 2026-12-11:* the mentor ticks it when creating the child's login; a paper form checked by the Admin also works ([ACCOUNT-ACTIVATION.md](ACCOUNT-ACTIVATION.md#consent)). **Still open, and worth legal advice:**

1. Does consent last for one cycle or for all of them? *Built: until withdrawn.*
2. A mentor enters the child's name and birth date **before** consent is recorded, so the Admin knows whose form it is. Is that acceptable, and how soon must an unconsented profile be removed? *Built: kept, but unable to take part.*
3. How long are paper forms kept, and by whom?
4. Who reviews this legally and for safeguarding?

*Why it matters:* There may be legal duties when recording children's religious activity. A paper form has **not** been shown to be legally sufficient.

| Option | Risk |
|---|---|
| Signed paper, Admin confirms | Paperwork; signatures can be forged |
| In person, mentor records | A mentor could invent it |
| In the app | Excludes families without phones |

*Recommended:* Local legal and safeguarding advice before real children register.

*Blocks building:* no. *Blocks launch:* the Project Owner decides.

### OQ-46
**Nicknames in the top three.** By default others see only a neutral code such as `P-7K2MQ`. May the Admin show a nickname instead? (There is no consent form since [BR-62](BUSINESS-RULES.md#br-62).)

*Why it matters:* Classmates may recognise a nickname, so it can still identify a child.

| Option | Risk |
|---|---|
| Codes only | Less rewarding for children |
| Nickname, set by the Admin | The Admin decides case by case |

*Recommended:* Nickname, with its own line on the form.

*Blocks building:* no. *Blocks launch:* yes. *Project Owner approval needed.*

### OQ-13
**Retention and erasure.** How long are personal records kept, and when is permanent erasure allowed?

*Why it matters:* History must be preserved, yet families may have a right to erasure.

| Option | Risk |
|---|---|
| Keep a fixed time, then anonymize | Past detail lost |
| Keep indefinitely | Privacy and legal risk |
| Erase only on request | Data gathers over time |

*Recommended:* Anonymize a set time after a person's last event; erase on a verified request; keep anonymous results.

*Blocks building:* yes: erasure. *Blocks launch:* yes. *Project Owner approval needed.*

### OQ-44
**Resolved 2026-12-11:** there are no codes; the mentor creates the login. *The original question:* **Delivering activation codes.** *Includes the former OQ-08.* How does a child receive their code?

*Why it matters:* A mentor who sees the code could take over the account, so only the Admin sees it, yet the mentor is the person who meets the child.

| Option | Risk |
|---|---|
| Admin gives it directly or in a sealed note | More work for the Admin |
| Mentor passes it on | Mentor could use it first |

*Recommended:* Admin, sealed.

*Blocks building:* no. *Blocks launch:* yes. *Project Owner approval needed.*

### OQ-24
**Resolved 2026-12-11:** Vercel and Atlas, free plans; see `salah40-server/docs/DEPLOY.md`. Backups are still to be chosen. *The original question:* **Hosting.** Which host, budget, domain, and acceptable downtime and data loss?

*Why it matters:* Deployment.

| Option | Risk |
|---|---|
| Managed services | Monthly cost |
| Own server | Maintenance work |

*Recommended:* Managed services.

*Blocks building:* no. *Blocks launch:* yes. *Project Owner approval needed.*

### OQ-10
**Where a day begins.** Does a day run midnight to midnight?

*Why it matters:* The Admin sets dates, but day boundaries affect Isha after midnight. Time zone is settled: Bangladesh, configurable.

| Option | Risk |
|---|---|
| Midnight to midnight by prayer date | None significant |
| Fajr to Fajr | More complex |

*Recommended:* Midnight to midnight; a prayer belongs to its own date.

*Blocks building:* no. *Blocks launch:* yes. *Project Owner approval needed.*

## Decide before the first cycle

### OQ-02
**Home and other prayers in streaks.** Does an on-time prayer at `HOME`, or alone in a mosque, keep the streak and complete the day?

*Why it matters:* Streaks and the weekly popup depend on it.

| Option | Risk |
|---|---|
| Any verified on-time prayer | Streak does not reward the mosque |
| Mosque congregation only | Excludes people who cannot attend |
| Only Fajr and Isha need the mosque | More complex to explain |

*Recommended:* Any verified on-time prayer.

*Blocks building:* no. *Blocks launch:* before cycle 1. *Project Owner approval needed.*

### OQ-03
**Unreported attendance: remaining details.** "Unreported" is now a confirmed separate status. *Decided 2026-12-13:* a prayer may be reported late until results are final, and then counts like any other once verified ([OQ-47](#oq-47)). Still open: does an unreported day break a streak, and who may confirm a prayer as missed?

*Why it matters:* Without this, submitting nothing protects a streak, while honestly reporting Qaza may lose it.

| Option | Risk |
|---|---|
| Unreported days end the streak | May feel harsh if someone only forgot |
| They never affect it | Rewards silence |
| Late entry allowed within a limit, then the streak ends | One more deadline to set |

*Recommended:* Allow late entry until a limit set by the Admin, then end the streak without calling the prayer missed. Only the Admin confirms "missed", with a reason.

*Blocks building:* no. *Blocks launch:* before cycle 1. *Project Owner approval needed.*

### OQ-16
**Qaza details.** Does a Qaza-preserved day add one to the streak? Does it count toward a seven-day popup? Does a new streak start on the next successful day? Does the place of a Qaza matter?

*Why it matters:* Preserving the streak is confirmed; these details are not. The popup and streak cannot be finished without them.

| Option | Risk |
|---|---|
| Adds to the streak and counts for the popup | Treats made-up prayers like on-time ones |
| Adds to the streak only | Two different rules to explain |
| Neither | Feels like a penalty |

*Recommended:* Adds to the streak, but not the popup; new streak starts on the next successful day; place does not matter.

*Blocks building:* no. *Blocks launch:* before cycle 1. *Project Owner approval needed.*

### OQ-35
**Verification pending at a deadline.** If a Qaza completion or attendance entry was submitted in time but not reviewed by the deadline, does it count?

*Why it matters:* A slow review could cost a child their streak or rank. Until decided, nothing breaks and nothing is preserved. Mentor entries are not affected.

| Option | Risk |
|---|---|
| Count if later approved | Final results wait for reviewers |
| Must be approved by the deadline | Punishes participants for others' delay |

*Recommended:* Count by submission time.

*Blocks building:* no. *Blocks launch:* before cycle 1. *Project Owner approval needed.*

### OQ-09
**Award policy.** Which ranks receive awards, is there a minimum score, what disqualifies someone, and what if prizes run short?

*Why it matters:* Shared ranks may mean many winners. If everyone scored zero, all would be rank 1.

| Option | Risk |
|---|---|
| Ranks 1 to 3 with a minimum | Number of prizes unknown |
| Certificates instead of prizes | May disappoint |
| Limit the number | Conflicts with equal awards |

*Recommended:* Ranks 1 to 3, a minimum score, and awards that can be multiplied.

*Blocks building:* no. *Blocks launch:* before cycle 1. *Project Owner approval needed.*

### OQ-11
**Closing period.** After the last day, how long may entries, reviews and Qaza continue, and what happens to anything still pending?

*Why it matters:* Determines when results are final.

| Option | Risk |
|---|---|
| Fixed period, then pending is refused | Some lose out |
| Wait until all reviewed | May never finish |

*Recommended:* A fixed period; finalizing waits until no request is pending.

*Blocks building:* no. *Blocks launch:* before cycle 1. *Project Owner approval needed.*

### OQ-12
**Exemptions.** Ages are now settled ([BR-46](BUSINESS-RULES.md#br-46)). How are people treated who cannot attend a mosque: girls, the ill, the disabled, those far away? Are there exempt days?

*Why it matters:* The ranking rests on the mosque, so they cannot compete.

| Option | Risk |
|---|---|
| One ranking for all | Excludes some |
| A separate category | More rules |
| Exempt days | Needs private reasons, which should not be recorded |

*Recommended:* Ask your scholars. This affects fairness more than any other question.

*Blocks building:* yes: exemptions. *Blocks launch:* before cycle 1. *Project Owner approval needed.*

### OQ-14
**Late joiners.** May they record earlier days, and do they compete and win normally?

*Why it matters:* Inclusion is confirmed; treatment is not.

| Option | Risk |
|---|---|
| Normal ranking, no earlier days | Fewer possible points |
| Separate ranking | More rules |
| Allow earlier days | Hard to verify |

*Recommended:* Normal ranking, no earlier days.

*Blocks building:* no. *Blocks launch:* before cycle 1. *Project Owner approval needed.*

### OQ-15
**Jumu'ah and travel.** Does Jumu'ah fill Friday Dhuhr? How are combined or shortened prayers recorded?

*Why it matters:* Affects Fridays and travel.

| Option | Risk |
|---|---|
| Jumu'ah fills Dhuhr | None technical |
| Separate type | Extra design |

*Recommended:* Ask your scholars.

*Blocks building:* no. *Blocks launch:* before cycle 1. *Project Owner approval needed.*

### OQ-33
**Leaving a cycle.** If a child is archived (consent is no longer withdrawn, [BR-62](BUSINESS-RULES.md#br-62)), do they keep their rank and award?

*Why it matters:* Removing them can move everyone below up, so it can influence ranking.

| Option | Risk |
|---|---|
| Keep until a documented rule excludes them | Inactive people listed |
| Remove at once | Open to misuse |

*Recommended:* Keep.

*Blocks building:* no. *Blocks launch:* before cycle 1. *Project Owner approval needed.*

### OQ-39
**Flagged entries.** Does a flagged entry keep counting while under review, and how may a participant report a wrong entry?

*Why it matters:* Removing points at once could punish the innocent; keeping them could reward the guilty for a time.

| Option | Risk |
|---|---|
| Keeps counting until decided | Live ranking may be wrong for a while |
| Stops counting at once | One flag could lower a child's rank |

*Recommended:* Keeps counting; results cannot be finalized while any flag is open.

*Blocks building:* no. *Blocks launch:* before cycle 1. *Project Owner approval needed.*

## Can wait

### OQ-45
**Withdrawn 2026-12-11:** there are no personal trackers. *The original question:* **Personal tracker registration.** May anyone register as a tracker? Do 16–17-year-olds need consent, and must their email be verified?

*Why it matters:* 16–17-year-olds are still minors in many laws.

| Option | Risk |
|---|---|
| Open with email verification | Consent still needed for 16–17 |
| Invitation only | Fewer users |

*Recommended:* Keep it off until decided. The code refuses registration by default.

*Blocks building:* yes: its screen. *Blocks launch:* trackers only. *Project Owner approval needed.*

### OQ-19
**Approving corrections.** May one Admin both start and approve a correction?

*Progress:* You confirmed the Admin may authorize corrections with a reason and audit. One Admin can do so in the code now.

*Why it matters:* Corrections can change ranks, and only the Admin can now make them.

| Option | Risk |
|---|---|
| One Admin, with reason, evidence and audit | Relies on trusting one person |
| A second Admin approves | Needs two Admins, which you have not approved |
| You approve each one | Slow |

*Recommended:* One Admin, with a list of all corrections shown to you before results are finalized.

*Blocks building:* yes: a second approver. *Blocks launch:* no. *Project Owner approval needed.*

### OQ-28
**Reopening final results.** Can finalized results be reopened?

*Why it matters:* Real errors may surface after awards.

| Option | Risk |
|---|---|
| Never | Errors stay |
| With your recorded approval; original kept | Awards may need reversing |

*Recommended:* Only with your recorded approval, keeping the original.

*Blocks building:* yes: reopening. *Blocks launch:* no. *Project Owner approval needed.*

### OQ-21
**Mentor assignments.** Can a participant have more than one mentor in an event? Can a mentor compete? Who covers an absent mentor?

*Why it matters:* Access and fairness.

| Option | Risk |
|---|---|
| One, plus cover | Needs cover when absent |
| Several | Wider access |

*Recommended:* One plus cover; mentors do not compete.

*Blocks building:* yes: co-mentors. *Blocks launch:* no. *Project Owner approval needed.*

### OQ-23
**Offline and notifications.** Are offline submission or push notifications needed?

*Why it matters:* Both store or show private data on phones.

| Option | Risk |
|---|---|
| Neither at first | Needs a connection |
| Both | Privacy review needed |

*Recommended:* Neither at first.

*Blocks building:* yes: both. *Blocks launch:* no. *Project Owner approval needed.*

### OQ-18
**Seeing your own rank.** May a participant see their own rank outside the top three?

*Why it matters:* It may encourage some children and discourage others.

*Recommended:* Not at first. The code does not show it.

*Blocks building:* no. *Blocks launch:* no. *Project Owner approval needed.*

### OQ-34
**Language defaults.** Which language is the default, and are Bangla digits used in Bangla?

*Why it matters:* First impression.

| Option | Risk |
|---|---|
| Bangla with Bangla digits | None significant |
| English first | Less familiar |

*Recommended:* Bangla with Bangla digits.

*Blocks building:* no. *Blocks launch:* no. *Project Owner approval needed.*

### OQ-36
**Outages.** If the system fails or data is restored, are deadlines extended?

*Why it matters:* Deadlines might pass through no one's fault.

| Option | Risk |
|---|---|
| Extend for everyone | Event may close later |
| No extension | Unfair |

*Recommended:* Extend, as an audited change.

*Blocks building:* no. *Blocks launch:* no. *Project Owner approval needed.*

### OQ-37
**Admin safety.** How many Admins are there, and who adds or removes them?

*Why it matters:* One Admin holds much power, and if they lose access nobody can manage the event. You have not approved requiring two.

| Option | Risk |
|---|---|
| One | No backup if they lose access |
| Two or more | Another trusted person needed |

*Recommended:* A second Admin as a backup only.

*Blocks building:* no. *Blocks launch:* no. *Project Owner approval needed.*

### OQ-43
**Birthdays during a cycle.** If a child turns 16 during a cycle, do they finish it?

*Why it matters:* The rule gives ages but not the day they are measured.

| Option | Risk |
|---|---|
| Age on the first day decides | None significant |
| Removed on the birthday | Harsh mid-campaign |

*Recommended:* Age on the first day. This is what the code does now.

*Blocks building:* no. *Blocks launch:* no. *Project Owner approval needed.*

## How the code behaves until you decide

| Question | Behavior now |
|---|---|
| OQ-07 | Closed: consent is not required ([BR-62](BUSINESS-RULES.md#br-62)). A child can be added when `MINOR_REGISTRATION_ENABLED` is `true` |
| OQ-46 | Others see a code, or a nickname if the Admin set one |
| OQ-33 | Records and ranks stay, but the child is hidden from others |
| OQ-02 | A full on-time day containing a home prayer waits: it neither adds to nor breaks a streak |
| OQ-03 | An unreported day waits, and late entries are allowed until results are final |
| OQ-16 | A Qaza-preserved day keeps the streak but does not add to it, and ends a run toward a popup |
| OQ-35 | A Qaza submitted in time but unreviewed breaks nothing |
| OQ-11 | Entries stay open after day 40 until results become final: day 42, by themselves, or later if items are pending |
| OQ-14 | Late joiners rank normally; earlier days are refused |
| OQ-28 | Final results cannot be reopened |
| OQ-39 | A flagged entry keeps counting, and results cannot be final while a flag is open |
| OQ-13 | Nothing is ever permanently erased |
