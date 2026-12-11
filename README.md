# Salah40 Documentation

**Salah40**, powered by the **Rizazul Fazar Campaign**: a repeating 40-day prayer campaign for about 500 children aged 7–15.

> **Status: in development, not ready for real children.** The core works and is tested, but child and tracker registration are switched off until open questions are answered: see [OPEN-QUESTIONS.md](docs/OPEN-QUESTIONS.md).

## Run it

You need Node 22 or later and MongoDB as a replica set. The API is in the sibling folder `salah40-server`. Setup steps are in [DEPLOYMENT-AND-OPERATIONS.md](docs/DEPLOYMENT-AND-OPERATIONS.md#running-it).

| Built | Not built yet |
|---|---|
| Sign-in by account type, second factor, Admin-controlled mentors, activation, staff recovery | An approved consent process; recovery for trackers |
| Cycles, attendance, Qaza, streaks, milestones | Re-enrolling people in a new cycle (API only); editing awards for a running series |
| Ranking, awards, results files; consent records; privacy codes | Own-rank display; statistics |
| Spot checks, corrections, two-step deletion, audit log | In-app messages to mentors; automatic flagging; screens for restoring and amending |
| Bangla and English, installable app | Tracker registration screen; permanent erasure |

## Start here

1. [PROJECT-OVERVIEW.md](docs/PROJECT-OVERVIEW.md): purpose, scope, glossary
2. [BUSINESS-RULES.md](docs/BUSINESS-RULES.md): the authoritative rules
3. [OPEN-QUESTIONS.md](docs/OPEN-QUESTIONS.md): decisions needed from you
4. [DOCUMENTATION-CONSISTENCY-REPORT.md](docs/DOCUMENTATION-CONSISTENCY-REPORT.md): audit result
5. [TRACEABILITY-MATRIX.md](docs/TRACEABILITY-MATRIX.md): where each requirement is documented and tested

## Rules and workflows

| Document | Covers | Diagrams |
|---|---|---|
| [REQUIREMENTS.md](docs/REQUIREMENTS.md) | Functional and non-functional requirements | |
| [ROLE-PERMISSIONS.md](docs/ROLE-PERMISSIONS.md) | Role-permission matrix | Yes |
| [EVENT-MANAGEMENT.md](docs/EVENT-MANAGEMENT.md) | Campaign cycles | Yes |
| [DELETION-POLICY.md](docs/DELETION-POLICY.md) | Two-step deletion and archiving | Yes |
| [MILESTONES.md](docs/MILESTONES.md) | Weekly completion popup | Yes |
| [WORKFLOWS.md](docs/WORKFLOWS.md) | Attendance, spot checks, correction | Yes |
| [QAZA-AND-STREAK.md](docs/QAZA-AND-STREAK.md) | Qaza workflow, streak calculation | Yes |
| [RANKING-LOGIC.md](docs/RANKING-LOGIC.md) | Automatic ranking, dense ranks | Yes |
| [REWARD-WORKFLOW.md](docs/REWARD-WORKFLOW.md) | Results and awards | Yes |
| [ACCOUNT-ACTIVATION.md](docs/ACCOUNT-ACTIVATION.md) | Mentor invitations, profiles, activation | Yes |

## Technical design

| Document | Covers | Diagrams |
|---|---|---|
| [SYSTEM-ARCHITECTURE.md](docs/SYSTEM-ARCHITECTURE.md) | Architecture, data flow | Yes |
| [DATABASE-DESIGN.md](docs/DATABASE-DESIGN.md) | ERD, collections, constraints | Yes |
| [API-DESIGN.md](docs/API-DESIGN.md) | Endpoints and permissions | Yes |
| [SECURITY-AND-PRIVACY.md](docs/SECURITY-AND-PRIVACY.md) | Security, child privacy, consent, retention | |
| [AUDIT-LOGGING.md](docs/AUDIT-LOGGING.md) | What is logged and how | |

## Experience, quality and operations

| Document | Covers | Diagrams |
|---|---|---|
| [UI-UX-SPEC.md](docs/UI-UX-SPEC.md) | Screens, responsive design, accessibility | |
| [ADMIN-DASHBOARD.md](docs/ADMIN-DASHBOARD.md) | Admin tabs and dialogs | |
| [LOCALIZATION.md](docs/LOCALIZATION.md) | Bangla and English, fonts | Yes |
| [PWA-SPEC.md](docs/PWA-SPEC.md) | Installation, caching, offline | |
| [TEST-PLAN.md](docs/TEST-PLAN.md) | Test cases | |
| [EDGE-CASES.md](docs/EDGE-CASES.md) | Unusual situations and expected results | |
| [DEPLOYMENT-AND-OPERATIONS.md](docs/DEPLOYMENT-AND-OPERATIONS.md) | Deployment, backup, recovery, maintenance | Yes |

## Conventions

`BR` rule · `OQ` open question · `FR`/`NFR` requirement · `EC` edge case · `TC` test case. **Confirmed**, **Recommended** and **Open** are always distinguished. To change a decision, edit BUSINESS-RULES.md first, then close the question and update the documents it lists.
# salah40-client
