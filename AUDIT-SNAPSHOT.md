# Salah40 Audit Snapshot (2026-12-11, read-only)

> **Superseded.** A snapshot of 2026-12-11, kept as a record. For the current state see [docs/PRODUCTION-READINESS.md](docs/PRODUCTION-READINESS.md).

**V** = VERIFIED: read in code or run during this audit. **U** = UNVERIFIED. Paths starting `S/` are `salah40-server/`, `C/` are `salah40-client/`. The auditor also wrote most of this code, so this is not an independent review.

## 1. Structure (V)
```text
Desktop/Projects/            (also holds unrelated projects: rentora-*, railway-express-tickets)
├─ salah40-client/           Next.js app
│  ├─ src/{app,components,lib}   ├─ public/{sw.js,offline.html,icon-192.png,icon-512.png}
│  ├─ e2e/campaign.spec.js       ├─ docs/ (27 .md) + README.md, AGENTS.md
│  └─ next.config.mjs, playwright.config.js, components.json, jsconfig.json, eslint.config.mjs
└─ salah40-server/           Express API
   ├─ src/{domain,middleware,models,routes,services}, app.js, server.js, config.js, crypto.js, errors.js, mailer.js
   ├─ scripts/{create-admin,recover-admin,e2e-server}.js
   └─ test/{unit,api,safeguards,mentors}.test.js, helpers.js
```
**Git: neither folder is a repository.** No branch, commits or diff exist, so there is no version history to fall back on.

## 2. Stack (V, installed versions)
| Area | Finding |
|---|---|
| Client | Next.js 16.5.1 **App Router**, React 19.3.1, JavaScript (no TypeScript), React Compiler on |
| UI | Tailwind 4.3.3; shadcn present (`C/components.json`, `C/src/components/ui/`, on Base UI) |
| PWA | `C/src/app/manifest.js`, `C/public/sw.js`, `C/public/offline.html`, two icons; worker registers in production only |
| Server | Express 5.3.0, Mongoose 9.13.4, Zod 4.6.7, Node 24.14.1 |
| Auth | Custom database **sessions** (no JWT, no auth library): hashed token in a cookie, CSRF header, argon2 passwords, TOTP second factor for Admin, Mentor and trackers 18+ |
| Tests | Server: `node:test` + mongodb-memory-server. Client: Playwright (`npm run e2e`); no unit tests |

## 3. JSX audit (V)
**0** `.js` files contain JSX; every `.js` file parses as plain JavaScript. All pages and layouts are `.jsx`.

## 4. Environment (V, names only)
| Variable | Needed | In `.env.example` | Set locally |
|---|---|---|---|
| S: `MONGODB_URI`, `APP_ORIGIN`, `ENCRYPTION_KEY` | **Required** | Yes | **Missing: `S/.env` does not exist** |
| S: `SMTP_URL` | Production only; otherwise emails print to the terminal | Yes | No |
| S: `NODE_ENV`, `PORT`, `MAIL_FROM`, `MINOR_REGISTRATION_ENABLED`, `TRACKER_REGISTRATION_ENABLED` | Have defaults | Yes | No |
| S: `TIME_ZONE`, `AUTH_RATE_LIMIT` | Have defaults | **No** | No |
| C: `API_URL` | Defaults to `http://localhost:4000` | Yes | No: `C/.env` exists but is empty |
| C: `NEXT_DIST_DIR` | Optional, used by e2e | **No** | No |

## 5. Models (V, all in `S/src/models/index.js`)
- **User**: role (ADMIN, MENTOR, PARTICIPANT, TRACKER), loginId (email, or child code), name, passwordHash, status (INVITED, ACTIVE, SUSPENDED), emailVerifiedAt, TOTP and lockout fields, participantId, birthDate
- **MentorAuthorization**: userId (unique), email (unique), status (AUTHORIZED, SUSPENDED, REVOKED), authorizedBy, authorizedAt, inviteExpiresAt
- **Session**: userId, tokenHash, csrf, mfa, recovering, expiresAt
- **OneTimeCode**: purpose (INVITE, ACTIVATE, PASSWORD_RESET, MFA_RECOVERY), codeHash, attempts, usedAt, expiresAt
- **Participant**: code (unique), displayName, birthDate, publicCode (unique), publicName, consentStatus, userId, archivedAt
- **ConsentRecord**: participantId, status, method, consentDate, reason, recordedBy
- **Series**: name, timeZone, pauseNext
- **Cycle**: seriesId + number (unique), startDate, endDate, awards[], finalizedAt
- **Enrollment**: participantId + cycleId (unique), **mentorId**, enrolledOn, closedAt
- **AttendanceRequest**: enrollmentId, date, prayer, kind, location, congregation, source, submittedBy, late, status (PENDING, ACCEPTED, REJECTED), reviewedBy, reason
- **PrayerRecord**: same slot + verification (VERIFIED, VOIDED), verifiedBy, late, history[]; one per enrollment/date/prayer
- **QazaRecord**: originalDate, prayer, status (DUE, COMPLETION_PENDING, COMPLETED, VOIDED), completedOn, submittedOn, verifiedBy
- **Milestone**, **Review** (spot check/flag), **RankingSnapshot** (rulesVersion, entries), **PersonalPrayer** (trackers), **DeletionRequest**, **AuditLog**

Specifics:
- **Identity:** all roles share `users`. Unique index is **`loginId + role`**, so one email can hold separate User and Mentor accounts.
- **Attendance:** location = MOSQUE or HOME; congregation = boolean. There is **no `onTime` field**: it is `kind` = ON_TIME or QAZA. `late` means submitted after the prayer's date.

## 6. API routes (V, `S/src/routes/`). P participant, M mentor, A admin, T tracker
- **Public `/api/auth`**: POST `/login` `/accept-invite` `/activate` `/register-tracker` (switched off) `/password/forgot` `/password/reset` `/mfa/recover`; GET `/me`. Also GET `/api/health`
- **Signed in `/api/auth`**: POST `/logout` `/mfa/setup` `/mfa/enable` `/mfa/verify` `/mfa/replace`; PATCH `/language`
- **P M A `/api`**: GET `/cycles` `/cycles/:id/top` `/enrollments` `/enrollments/:id/{progress,attendance,qaza}`
- **P M**: POST `/enrollments/:id/attendance` `/enrollments/:id/qaza/:qazaId/complete`
- **M A**: POST `/participants`; PATCH `/enrollments/:id/participant`
- **M**: GET `/requests`; POST `/requests/:id/review` `/enrollments/:id/qaza/:qazaId/review`
- **P**: GET `/enrollments/:id/milestones`; POST `/enrollments/:id/milestones/seen`
- **T**: GET, PUT `/tracker/prayers`
- **A `/api/admin`**
  - Mentors: GET, POST `/mentors`; POST `/mentors/:id/{invite,suspend,revoke,mfa-recovery}`; GET `/mentors/:id/history` (`suspend` also restores)
  - Campaign: POST `/series` `/series/pause` `/series/resume` `/cycles/:id/finalize`; PUT `/cycles/:id/awards`; GET `/cycles/:id/{ranking,results.csv,spot-check}`
  - People: POST `/enrollments` `/participants/:id/{code,consent,deletion,restore}` `/deletions/:id/{acknowledge,execute}`; PATCH `/enrollments/:id/mentor`; PUT `/participants/:id/public-name`; GET `/participants/:id/consent`
  - Oversight: POST `/records/:id/{flag,correct}` `/reviews/:id/decide`; GET `/reviews` `/audit`

## 7. Features
Status is from reading code (V). "Tested" means the server suite passed in this audit.

| Feature | Status | Evidence and gaps |
|---|---|---|
| Sign-in + role selector | Done, tested | `C/src/components/auth.jsx`, `S/src/services/auth.js` |
| Separate Admin login | Done | "Admin" link on the same page; no separate URL |
| Mentor invite, verify, suspend, revoke, restore | Done, tested | `S/src/services/mentors.js`. A revoked mentor must be authorized again |
| Participant assignment + reassignment | Done, server tested | `S/src/services/participants.js`, `C/src/components/mentors.jsx`. Reassign screen has no browser test; no automatic move on revoke |
| Attendance + mentor verification | Done, tested | `S/src/services/attendance.js`. Mentor entries count at once; children's wait for review |
| Late entry | Done | Allowed until the cycle is finalized, with no shorter limit; flagged `late` |
| Ranking | Done, tested | `S/src/domain/ranking.js`. **Exactly your order**: mosque prayers → five-prayer days → Fajr+Isha → dense rank. Needs verified + on time + mosque + congregation |
| Qaza grace | Done, tested | Same day + next day: `S/src/domain/streak.js` |
| Streaks | **Partial**, tested | Unreported days and home prayers neither count nor break; owner undecided (OQ-02, OQ-03) |
| Milestones | Done, server tested | Every 7 complete days; popup has no browser test |
| Cycles + pause | **Partial**, tested | `S/src/services/cycles.js`. Next cycle starts itself. **Children are not carried over; re-enrolling has no screen** |
| Rule versioning | **Partial** | Version saved only on final results, not on each cycle |
| Awards | **Partial**, tested | Editable only before a cycle starts; auto-started cycles are already active, so theirs cannot be edited unless paused first |
| Audit log | Done, tested | `S/src/services/audit.js`, Admin > Reviews tab |
| Corrections / spot checks | **Partial**, tested | Flag, decide, void have screens; amend is API only. Marking "wrong" makes two separate calls, so a failure between them leaves the review stuck open |
| i18n bn/en | **Partial** | `C/src/lib/i18n.js`: 180 strings in both languages; 18 server errors show only a generic message |
| PWA | **Partial** | Install and offline page; no offline entry or notifications |
| Public ranking identity | Done, tested | Others see nickname or `P-XXXXX` code; only the Admin sees real names |
| Deletion | **Partial**, tested | Two-step archive; restore is API only; permanent erasure missing |
| Tracker accounts | **Partial** | API only, switched off; registering does not verify the email |

Admin's Participants tab is **empty between cycles** (it needs an active or scheduled one): `C/src/components/admin.jsx`, `AdminHome`.

## 8. Guardian and consent leftovers (V)
- **Guardian:** no role, login or route. Only a comment in `S/src/models/index.js` and error text in `C/src/lib/i18n.js`.
- **Consent gating: active throughout.** Without recorded consent, a child cannot be activated, re-enrolled, have attendance recorded, or appear in the public ranking.
  - Server: `S/src/models/index.js`, `S/src/domain/rules.js`, `S/src/services/{attendance,auth,participants,progress,deletion}.js`, `S/src/routes/{admin,schemas}.js`
  - Client: `C/src/components/{consent,admin,people}.jsx`
  - Separately, `MINOR_REGISTRATION_ENABLED` (default off) blocks creating **any** participant.
- It was built because the owner's earlier instructions required consent. Removing it needs the owner's explicit decision.

## 9. Tests
| Suite | Result |
|---|---|
| Server `npm test` | V: **170 run, 170 passed, 0 failed** |
| Client `npm test` | V: fails, because **no `test` script exists** |
| Client `npm run e2e` | U: not rerun, outside this audit's allowed commands (2 of 2 passed earlier today) |

## 10. localhost:3000 error (V)
I used the dev server already running on port 3000 (not started by me, left running), so did not start a second one.
- **Screen:** "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।" (Something went wrong. Try again.)
- **Browser console:** `Failed to load resource: the server responded with a status of 500` for `GET /api/auth/me`
- **Terminal log:** `Failed to proxy http://localhost:4000/api/auth/me AggregateError`; a separate dev run earlier today showed the cause as `ECONNREFUSED` on port 4000

**Root cause: the API is not running.** `C/next.config.mjs` forwards `/api` to port 4000, where nothing listens. It also cannot start: `S/.env` is missing, so `S/src/config.js` rejects the three required variables. Nothing listens on MongoDB's default port 27017 either, and the app needs MongoDB **as a replica set** for transactions.

## 11. Docs (V)
27 in `C/docs/`: ACCOUNT-ACTIVATION, ADMIN-DASHBOARD, API-DESIGN, AUDIT-LOGGING, BUSINESS-RULES, DATABASE-DESIGN, DELETION-POLICY, DEPLOYMENT-AND-OPERATIONS, DOCUMENTATION-CONSISTENCY-REPORT, EDGE-CASES, EVENT-MANAGEMENT, LOCALIZATION, MILESTONES, OPEN-QUESTIONS, PROJECT-OVERVIEW, PWA-SPEC, QAZA-AND-STREAK, RANKING-LOGIC, REQUIREMENTS, REWARD-WORKFLOW, ROLE-PERMISSIONS, SECURITY-AND-PRIVACY, SYSTEM-ARCHITECTURE, TEST-PLAN, TRACEABILITY-MATRIX, UI-UX-SPEC, WORKFLOWS. I checked about half against the code.

Contradictions:
- REQUIREMENTS: **FR-25 means two different things**, and FR-26 is listed twice
- REQUIREMENTS FR-17 promises data export and erasure; neither is built
- REQUIREMENTS FR-09 says corrections go through approval; one Admin corrects alone
- API-DESIGN says `/mfa/replace` is for mentors and Admins, and `/me` needs sign-in; code allows any signed-in user with an authenticator, and `/me` is public (answers `null`)
- ROLE-PERMISSIONS lets the Admin correct names; the API does, but no screen exists
- LOCALIZATION says inputs have no fixed height; `C/src/components/ui/input.jsx` sets one
- UI-UX-SPEC's sketches and status labels differ from the app (it calls them a "design target")

**27 owner questions are open**; six block launch: OQ-07 consent, OQ-46 nicknames, OQ-13 retention, OQ-44 activation codes, OQ-24 hosting, OQ-10 day boundary.

## 12. Deployment
- V: no deploy config, hosting link or live URL in either Salah40 folder; only localhost addresses. The `.vercel` folders nearby belong to the unrelated rentora projects.
- U: nothing appears to be live, but hosting accounts were not checked.
- **Risk if deployed as is (V, from code):** sign-in allows 30 attempts per address per 15 minutes, and only a local proxy is trusted, so a separately hosted API may treat all users as one address.
