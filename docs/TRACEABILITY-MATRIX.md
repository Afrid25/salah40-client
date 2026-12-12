# Traceability Matrix

> **Historical record.** It traces earlier requests. Trackers, activation codes and authenticator apps have since been removed; [BUSINESS-RULES.md](BUSINESS-RULES.md) is current.

Where each owner requirement is documented and tested. **The third table is current.** The first two record earlier requests; where they disagree with it, it wins.

## First remediation request

| § | Requirement | Documents | Rules | Tests | Status |
|---|---|---|---|---|---|
| 2 | Every active mentor sees every enrolled participant (owner decision 2026-12-12, BR-58) | ROLE-PERMISSIONS, DATABASE-DESIGN | BR-20, BR-28 | TC-47, TC-68 | Documented |
| 2 | Mentor cannot delete or change history, settings, ranks, awards | ROLE-PERMISSIONS, API-DESIGN | BR-30 | TC-45, TC-46, TC-63 | Documented |
| 2 | No password control or impersonation | ACCOUNT-ACTIVATION | BR-32 | TC-70 | Documented |
| 2 | No self-approval | ROLE-PERMISSIONS, WORKFLOWS | BR-31 | TC-48 | Documented |
| 2 | Verification workflow for mentor submissions | WORKFLOWS | BR-31 | TC-48, TC-79 | Documented: trusted mentors |
| 3 | Admin manages events and active settings | EVENT-MANAGEMENT, API-DESIGN | BR-26, BR-27 | TC-51, TC-66 | Documented; superseded |
| 3 | Admin cannot influence ranking | RANKING-LOGIC, ROLE-PERMISSIONS | BR-33 | TC-53 | Documented |
| 4 | Two-step deletion, audit, archive | DELETION-POLICY, ADMIN-DASHBOARD | BR-34, BR-35 | TC-49, TC-50 | Documented |
| 4 | Permanent erasure is separate | DELETION-POLICY, SECURITY-AND-PRIVACY | BR-35 | TC-42 | **Open: OQ-13** |
| 5 | Automatic ranking, maximum 80 | RANKING-LOGIC | BR-08, BR-10 | TC-01 to TC-11 | Documented |
| 5 | Dense ranks | RANKING-LOGIC | BR-09 | TC-54, TC-55, TC-74 | Documented |
| 5 | Equal awards for equal ranks | REWARD-WORKFLOW | BR-37 | TC-56 | Documented; OQ-09 open |
| 5 | Recalculation and final protection | RANKING-LOGIC, WORKFLOWS | BR-38 | TC-10, TC-62 | Documented; OQ-28 open |
| 5 | Duties Track | BUSINESS-RULES, QAZA-AND-STREAK, MILESTONES | BR-43 | TC-57 | Documented: five prayers |
| 6 | History preserved, versioned settings | EVENT-MANAGEMENT, DATABASE-DESIGN | BR-27 | TC-51, TC-52 | Documented |
| 6 | No retroactive change without approval | EVENT-MANAGEMENT | BR-29 | TC-65 | Documented; resolved |
| 7 | Seven-day popup, once, verified only | MILESTONES | BR-39 | TC-57 to TC-60 | Documented; OQ-02, OQ-16 open |
| 8 | Bangla and English | LOCALIZATION, UI-UX-SPEC | BR-40 | TC-60, TC-71 | Documented |
| 8 | Fonts and Bangla rendering | LOCALIZATION, PWA-SPEC | BR-40 | TC-61 | Documented |
| 8 | Bangladesh time zone, configurable | EVENT-MANAGEMENT, SYSTEM-ARCHITECTURE | BR-27 | TC-26 | Documented |
| 9 | Guardian sees linked children only | ACCOUNT-ACTIVATION, SECURITY-AND-PRIVACY | BR-36 | TC-69 | Superseded: no guardian accounts |
| 9 | Permissions enforced by the API | API-DESIGN | BR-19, BR-20 | TC-28, TC-63 | Documented |
| 9 | Sessions, recovery, audit privacy | SECURITY-AND-PRIVACY, AUDIT-LOGGING | BR-23 | TC-38, TC-72 | Documented |
| 11 | Diagrams | See the consistency report | — | — | Written; **not rendered** |
| 12 | Twenty test scenarios | TEST-PLAN | — | TC-45 to TC-64 | Documented |
| 13 | Late joiners included and tracked | BUSINESS-RULES, MILESTONES | BR-41 | TC-25 | Documented; OQ-14 open |
| 13 | Open questions kept | OPEN-QUESTIONS | — | — | 29 open |

## Second remediation request

| § | Decision | Documents | Rules | Tests | Status |
|---|---|---|---|---|---|
| 2 | OQ-25: five daily prayers | BUSINESS-RULES, PROJECT-OVERVIEW, QAZA-AND-STREAK | BR-43 | TC-57 | Documented |
| 2 | OQ-30: mentors view and submit only | ROLE-PERMISSIONS | BR-30 | TC-75 to TC-78 | Superseded |
| 2 | OQ-31: owner is a person, not a role | EVENT-MANAGEMENT, ROLE-PERMISSIONS | BR-45 | — | Documented: a process outside the app |
| 2 | OQ-32: popup every seven days | MILESTONES, DATABASE-DESIGN | BR-39 | TC-89, TC-90 | Documented |
| 3 | OQ-01: Qaza deadline per event | EVENT-MANAGEMENT, QAZA-AND-STREAK | BR-15 | TC-20, TC-83 | Superseded |
| 4 | Next-day Qaza preserves the streak | QAZA-AND-STREAK | BR-12 | TC-84 | Documented |
| 4 | Two consecutive days break it | QAZA-AND-STREAK | BR-13 | TC-85 | Superseded: one day breaks it |
| 4 | Six evaluation situations | QAZA-AND-STREAK | BR-12, BR-13, BR-44 | TC-84 to TC-87, TC-91 | Documented; OQ-35 open |
| 4 | Original and completion dates kept | DATABASE-DESIGN | BR-44 | TC-84, TC-86 | Documented |
| 4 | Admin limits over Qaza | QAZA-AND-STREAK | BR-44 | TC-53, TC-82 | Documented |
| 5 | Separate attendance statuses | WORKFLOWS | BR-06 | TC-18 | Documented; OQ-03 open |
| 6 | OQ-04: trusted mentors, spot checks, disputes | WORKFLOWS, ADMIN-DASHBOARD | BR-42 | TC-79 to TC-82 | Documented; OQ-39, OQ-19 open |
| 7 | Earlier decisions intact | All | BR-08, BR-09, BR-33, BR-34, BR-40 | TC-01 to TC-11, TC-45 to TC-64 | Kept |
| 8 | Questions re-evaluated | OPEN-QUESTIONS | — | — | 6 resolved, 4 new |
| 9 | Diagrams | Consistency report | — | — | Written; **not rendered** |
| 10 | Seventeen tests | TEST-PLAN | — | TC-75 to TC-91 | Documented |

## Third request: rules and first build

| § | Requirement | Rules | Tests | Status |
|---|---|---|---|---|
| 2 | Age and account rules | BR-46, BR-47 | TC-20, TC-92 | Built, tested; registration switched off (OQ-07, OQ-45) |
| 3 | Mentor authorization by email | BR-48 | TC-69 | Built, tested |
| 3 | Mentor creates, submits, reviews; any enrolled participant | BR-30, BR-31 | TC-47, TC-48, TC-75 to TC-77 | Built, tested |
| 3 | Activation keeps history; no guardian role | BR-17, BR-18, BR-32, BR-36 | TC-36 to TC-38, TC-70 | Built, tested |
| 4 | Mosque or home; three counts; late entries | BR-05, BR-06, BR-49 | TC-93, TC-94 | Built, tested |
| 5 | Ranking priority and dense ranking | BR-08, BR-09, BR-33 | TC-01 to TC-11, TC-53, TC-74 | Built, tested; confirmed |
| 6 | Qaza until the end of the next day | BR-12 to BR-15 | TC-21, TC-84 to TC-88 | Built, tested; fixed by rule |
| 7 | 40-day cycles, pause between them | BR-01, BR-26, BR-50 | TC-67, TC-95 | Built, tested; awards and re-enrollment gaps |
| 8 | Admin limits, two-step deletion | BR-33 to BR-35 | TC-49, TC-50, TC-53 | Built, tested |
| 9 | Awards, milestones, results file | BR-21, BR-37 to BR-39 | TC-56, TC-58, TC-59, TC-96 to TC-98 | Built, tested |
| 10 | Bangla and English, PWA | BR-40 | TC-43, TC-71 | Built; checked in Chrome only; native review needed |
| 11 | Second factor, hashed secrets, server-side permissions | BR-51 | TC-28, TC-72 | Built, tested; staff recovery built |
| 11 | Consent and safeguarding | BR-23 | TC-41 | Workflow built; **approval open: OQ-07** |
| 12 | Retention | BR-25 | TC-42 | **Open: OQ-13** |
| 14 | Diagrams | — | — | Updated; **not rendered** |

## Post-implementation review

| § | Requirement | Rules | Tests | Status |
|---|---|---|---|---|
| 1 | Ranking confirmed | BR-08 | TC-01 to TC-11 | Built, tested |
| 2 | Qaza deadline fixed | BR-12 to BR-15 | TC-21, TC-83, TC-99 | Built, tested |
| 3 | Mentor is not consent | BR-36, BR-52 | TC-101 | Built, tested |
| 4 | Consent workflow | BR-52 | TC-100 to TC-102 | Built, tested; **not approved: OQ-07** |
| 5 | Children's privacy | BR-53 | TC-103 to TC-105 | Built, tested; OQ-46 open |
| 6 | Account recovery | BR-54 | TC-106, TC-107 | Built, tested; no independent security review |

## Mentor authorization and role-based sign-in

| § | Requirement | Rules | Tests | Status |
|---|---|---|---|---|
| 1, 5 | Admin controls mentors | BR-55, BR-57 | TC-113, TC-114, TC-118, TC-120 | Built, tested |
| 2 | Choose User or Mentor | BR-56 | TC-108, TC-109, TC-112, TC-115 | Built, tested |
| 3 | Verification is not authorization | BR-55 | TC-110, TC-111 | Built, tested |
| 4 | Server enforces the role | BR-56, BR-57 | TC-116, TC-117, TC-119 | Built, tested |
