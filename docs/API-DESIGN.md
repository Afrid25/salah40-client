# API Design

REST under `/api`, as built in `salah40-server/src/routes`. Permissions follow [ROLE-PERMISSIONS.md](ROLE-PERMISSIONS.md).

## A request's path

```mermaid
flowchart TD
  A["Request"] --> P{"Came through the website? (production)"}
  P -- No --> X["403"]
  P -- Yes --> B["Rate limit, per visitor"]
  B --> C["A change must come from the app's own page (Origin)"]
  C --> D{"Signed in, access still valid, role allowed?"}
  D -- No --> Y["401 or 403"]
  D -- Yes --> E{"Input valid?"}
  E -- No --> Z["400"]
  E -- Yes --> F{"In scope?"}
  F -- No --> W["404"]
  F -- Yes --> G["Business rules, change and audit"]
```

## Conventions

```json
{ "success": true, "data": {}, "error": null, "meta": { "total": 0, "page": 1, "limit": 25 } }
```

- Unknown fields are refused, so nobody can send `status`, `rank` or `verifiedBy`.
- Errors are codes; the website shows Bangla or English. Lists hold 100 at most.
- No `DELETE` exists. Answers are never cached. `/api/auth` is BetterAuth's and has no envelope.

| Code | Meaning |
|---|---|
| 400 | Invalid input |
| 401 | Not signed in, or wrong details |
| 403 | Role or page refused |
| 404 | Not found, or out of scope |
| 409 | Conflict: slot taken, already reviewed, duplicate, items pending |
| 413 | More than 50 kB |
| 422 | Breaks a rule, such as `NOT_ELIGIBLE`, `CYCLE_CLOSED`, `PRAYER_NOT_STARTED` |
| 429 | Too many attempts, or locked out |
| 503 | `BUSY`: the database is slow. Nothing was saved; try again |

## Endpoints

P = participant, M = mentor, A = Admin.

### Accounts

| Method and path | Who | Purpose |
|---|---|---|
| POST `/auth/sign-in/username` | P | Child sign-in |
| POST `/auth/sign-in/email`, `/auth/sign-in/social` · GET `/auth/callback/google` | M A | Email or Google. Header `x-portal`: `mentor` or `admin` |
| POST `/auth/request-password-reset`, `/auth/reset-password` | M A | Forgotten password |
| POST `/auth/sign-out` | All | |
| GET `/me` · PATCH `/me/language` | All | Own account |
| POST `/me/password` | M A | Change own password |

### Campaign

| Method and path | Who | Purpose |
|---|---|---|
| GET `/cycles` | P M A | Cycles. Also does whatever time has made due |
| GET `/cycles/:id/top` | P M A | `{ rank, label, mine }` for the top three. Never a real name |
| POST `/participants` | M A | Add a child and enroll them |
| GET `/enrollments` | P M A | Those in scope: own for a participant, everyone for a mentor or the Admin. For mentors and the Admin, `addedBy` gives the name of who added the child; `mentorId` stays an id |
| PATCH `/enrollments/:id/participant` | M A | Correct a name |
| GET, POST `/enrollments/:id/login` · POST `/enrollments/:id/login/password` | M | A child's login |
| GET `/enrollments/:id/progress`, `/attendance`, `/qaza` | P M A | Progress and records. For mentors and the Admin: `addedBy`, and the names of who recorded and verified each record |
| POST `/enrollments/:id/attendance` | P M | Submit a prayer |
| POST `/enrollments/:id/qaza/:qazaId/complete` | P M | Qaza completed |
| POST `/enrollments/:id/qaza/:qazaId/review` | M | Accept or reject it |
| GET `/requests[?enrollmentId=]` · POST `/requests/:id/review` | M | Everything waiting, or one participant's, oldest day first, with who sent it and when. A second review gets `409 ALREADY_REVIEWED` with `details: { status, by }` |
| POST `/enrollments/:id/requests/approve-day` | M | `{ date, requestIds }` (1–20): accepts one participant's one day in one transaction, each audited. Mixed dates `422 MIXED_DATES`; another participant's `404`; own `403`. Returns `{ approved, skipped: [{ id, status, by }] }`; repeating it changes nothing |
| GET `/roster?cycleId=` or `?enrollmentId=` | M | Read only. Everyone enrolled in a cycle (or one participant), for any active mentor, paged: name, code, deleted or not, `addedBy`, campaign age, username (null with no login), one day's records, waiting submissions and Qaza, and `review: { pendingCount, pendingQazaCount, oldestPendingDate, hasLate, hasQaza, allVerified }` over the whole cycle. `meta.date` is the day shown: today, or the last day once the cycle ends. `meta.waiting` counts participants with anything waiting, for the Verify tab. For a cycle, `meta.prayers` is `{ FAJR: { mosque, pending }, … }` for that day: verified mosque-congregation records and waiting submissions, with `meta.total` as everyone enrolled. Never a password or birth date |
| POST `/requests/:id/undo` | M | A mentor voids their own record, using the `id` their save returned, within 2 minutes of making it (audited `RECORD_UNDONE`, same void as an Admin correction). Another mentor's `403 NOT_YOUR_RECORD`; later `422 UNDO_EXPIRED`; a child's request or one already voided `404` |
| GET `/enrollments/:id/milestones` · POST `/enrollments/:id/milestones/seen` | P | Popups |

### Admin: `/api/admin`

| Method and path | Purpose |
|---|---|
| GET, POST `/mentors` · POST `/mentors/:id/welcome`, `/password`, `/suspend`, `/revoke` · GET `/mentors/:id/history` | Mentors. `suspend` also restores |
| POST `/series`, `/series/pause`, `/series/resume` | Campaign |
| PUT `/cycles/:id/awards` | Awards, until the results are final (then `422 CYCLE_FINALIZED`); audited with before and after |
| GET `/cycles/:id/ranking`, `/results.csv`, `/spot-check` · POST `/cycles/:id/finalize` | Results. Real names only with `?names=true` |
| POST `/enrollments` | Enroll in another cycle. (Changing a child's mentor was removed on 2026-12-12: every mentor serves every child, [BR-58](BUSINESS-RULES.md#br-58)) |
| PUT `/participants/:id/public-name` | Nickname. (GET and POST `/participants/:id/consent` were removed on 2026-12-13: consent is not required, [BR-62](BUSINESS-RULES.md#br-62)) |
| GET `/waiting` | How many submissions and flags are open |
| POST `/records/:id/flag`, `/records/:id/correct` · GET `/reviews` · POST `/reviews/:id/decide` | Investigate and correct |
| POST `/participants/:id/deletion`, `/deletions/:id/acknowledge`, `/deletions/:id/execute`, `/participants/:id/restore` | Two-step deletion |
| GET `/audit` | Audit log, newest first. Optional filters `action` (A–Z and _), `actorRole` (ADMIN, MENTOR, PARTICIPANT, SYSTEM), `outcome` (OK, REFUSED); anything else `400` |

### The server itself

| Method and path | Who | Purpose |
|---|---|---|
| GET `/health` | Public | Is the database connected? |
| GET, POST `/cron/daily` | `CRON_SECRET` | The daily job |

## Ranking

<!-- ranking-order:start -->
1. Higher number of verified on-time mosque-congregation prayers (maximum 200).
2. If equal, higher number of days with all five prayers performed in mosque congregation.
3. If equal, higher verified Fajr + Isha mosque-congregation count (maximum 80).
4. If all are equal, the participants share the same rank, using dense ranking. No one chooses between them.
<!-- ranking-order:end -->

No route sets a rank, points or a winner.

*2026-12-13, consent removed ([BR-62](BUSINESS-RULES.md#br-62)):* `POST /enrollments/:id/login` takes `{ username, password }`. An older page that still sends `consent` is accepted, and the value is ignored. No response includes `consentStatus` any more.
