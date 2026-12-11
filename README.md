# Salah40

**Salah40**, powered by the **Rizazul Fazar Campaign**: a repeating 40-day prayer campaign for about 500 children aged 7–15.

> **Status: ready to deploy, not deployed.** To put it online, follow `salah40-server/docs/DEPLOY.md`. Open questions, including legal advice on consent, are in [OPEN-QUESTIONS.md](docs/OPEN-QUESTIONS.md).

## Run it

You need Node 22 or later and MongoDB as a replica set. The API is in the sibling folder `salah40-server`. Setup steps are in [DEPLOYMENT-AND-OPERATIONS.md](docs/DEPLOYMENT-AND-OPERATIONS.md#running-it-on-your-own-computer).

| Command here | Does |
|---|---|
| `npm run dev` | Runs the website on <http://localhost:3000>; the API must be running too |
| `npm run e2e` | Tests it in Chrome, with its own throwaway database |
| `npm run lint`, `npm run build` | Checks and builds |

| Built | Not built |
|---|---|
| Sign-in for children, mentors and Admins; password recovery by email | A second factor |
| Cycles that repeat by themselves; moving children to the next one | Editing awards for a running series |
| Attendance, Qaza, streaks, milestones, ranking, results files | Seeing your own rank |
| Consent, privacy codes, spot checks, corrections, deletion, audit log | Screens for restoring a deleted child or amending a record; permanent erasure |
| Bangla and English, light and dark, installable app | Notifications; offline submission |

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
| [ACCOUNT-ACTIVATION.md](docs/ACCOUNT-ACTIVATION.md) | Accounts, signing in, consent, passwords | Yes |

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
| [DEPLOYMENT-AND-OPERATIONS.md](docs/DEPLOYMENT-AND-OPERATIONS.md) | Databases, running it, backups, calendar | |

## Conventions

`BR` rule · `OQ` open question · `FR`/`NFR` requirement · `EC` edge case · `TC` test case. **Confirmed**, **Recommended** and **Open** are always distinguished. To change a decision, edit BUSINESS-RULES.md first, then close the question and update the documents it lists.
# salah40-client
