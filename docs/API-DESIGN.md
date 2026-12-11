# API Design

REST under `/api`, **as built** in `salah40-server/src/routes`. Permissions follow [ROLE-PERMISSIONS.md](ROLE-PERMISSIONS.md).

## A request's path

```mermaid
flowchart TD
  A["Request"] --> B["Rate limit"]
  B --> C["Session loaded; CSRF token checked on changes"]
  C --> D{"Role allowed, second factor done?"}
  D -- No --> X["401 or 403"]
  D -- Yes --> E{"Input valid?"}
  E -- No --> Y["400"]
  E -- Yes --> F{"In scope?"}
  F -- No --> Z["404"]
  F -- Yes --> G["Business rules, change and audit"]
  G --> H["Answer, never cached"]
```

## Conventions

```json
{ "success": true, "data": {}, "error": null, "meta": { "total": 0, "page": 1, "limit": 25 } }
```

- Unknown fields are refused, so nobody can send `status`, `rank` or `verifiedBy`.
- Errors are codes; the client shows Bangla or English. `meta` appears on paged lists (100 at most).
- No `DELETE` method exists.

| Code | Meaning |
|---|---|
| 400 | Invalid input |
| 401 | Not signed in, or wrong details |
| 403 | Role refused, CSRF, second factor needed, or own submission |
| 404 | Not found, or out of scope |
| 409 | Conflict: slot taken, already reviewed, duplicate, items pending |
| 422 | Breaks a rule, such as `NOT_ELIGIBLE`, `CYCLE_CLOSED`, `CONSENT_REQUIRED` |
| 429 | Too many attempts |

## Endpoints

T = tracker, P = participant, M = mentor, A = Admin.

### Accounts: `/api/auth`

| Method and path | Who | Purpose |
|---|---|---|
| POST `/login`, `/accept-invite`, `/activate` | Public | Sign in, with `accountType` `USER`, `MENTOR` or `ADMIN`; staff invitation; participant activation or reset |
| POST `/register-tracker` | Public | Off until [OQ-45](OPEN-QUESTIONS.md#oq-45) |
| GET `/me` · POST `/logout` · PATCH `/language` | Signed in | Own account |
| POST `/mfa/setup`, `/mfa/enable`, `/mfa/verify` | Signed in | Second factor |
| POST `/mfa/replace` | M A | Change phones: password and a code |
| POST `/password/forgot`, `/password/reset` | Public; staff accounts | Reset by emailed link. Always the same answer |
| POST `/mfa/recover` | Public, with a link | Lost phone: link and password |

### Campaign: `/api`

| Method and path | Who | Purpose |
|---|---|---|
| GET `/cycles` · GET `/cycles/:id/top` | P M A | Cycles; `{ rank, label, mine }` for the top three. Never a real name |
| POST `/participants` | M A | Create and enroll |
| GET `/enrollments` | P M A | Those in scope |
| PATCH `/enrollments/:id/participant` | M A | Correct a name |
| GET `/enrollments/:id/progress`, `/attendance`, `/qaza` | P M A | Progress and records |
| POST `/enrollments/:id/attendance` | P M | Submit a prayer |
| POST `/enrollments/:id/qaza/:qazaId/complete` | P M | Report Qaza completed |
| POST `/enrollments/:id/qaza/:qazaId/review` | M | Accept or reject |
| GET `/requests` · POST `/requests/:id/review` | M | Review participants' submissions |
| GET `/enrollments/:id/milestones` · POST `/enrollments/:id/milestones/seen` | P | Popups |
| GET, PUT `/tracker/prayers` | T | Personal prayers |
| GET `/health` | Public | Server check |

### Admin: `/api/admin`

| Method and path | Purpose |
|---|---|
| GET, POST `/mentors` · POST `/mentors/:id/invite`, `/mentors/:id/suspend`, `/mentors/:id/revoke`, `/mentors/:id/mfa-recovery` · GET `/mentors/:id/history` | Mentor registry. `suspend` also restores |
| POST `/series`, `/series/pause`, `/series/resume` | Campaign |
| PUT `/cycles/:id/awards` | Awards, before the cycle starts |
| GET `/cycles/:id/ranking`, `/cycles/:id/results.csv`, `/cycles/:id/spot-check` | View, export, sample. The export has real names only with `?names=true` |
| POST `/cycles/:id/finalize` | Lock results |
| POST `/enrollments` · PATCH `/enrollments/:id/mentor` | Enroll again; reassign |
| GET, POST `/participants/:id/consent` · PUT `/participants/:id/public-name` | Consent; nickname |
| POST `/participants/:id/code` | Activation or reset code |
| POST `/records/:id/flag`, `/records/:id/correct` · GET `/reviews` · POST `/reviews/:id/decide` | Investigate and correct |
| POST `/participants/:id/deletion`, `/deletions/:id/acknowledge`, `/deletions/:id/execute`, `/participants/:id/restore` | Two-step deletion |
| GET `/audit` | Audit log |

## Ranking

<!-- ranking-order:start -->
1. Higher number of verified on-time mosque-congregation prayers (maximum 200).
2. If equal, higher number of days with all five prayers performed in mosque congregation.
3. If equal, higher verified Fajr + Isha mosque-congregation count (maximum 80).
4. If all are equal, the participants share the same rank, using dense ranking. No one chooses between them.
<!-- ranking-order:end -->

No route sets a rank, points or a winner.
