# Production readiness: Salah40

Audit of 2026-12-13, before real users: about 500 children and 10 mentors at one mosque. Client is this repository (Next.js 16), server is `salah40-server` (Express 5, Mongoose 9, BetterAuth 1.7.30). Hosting is Vercel Hobby for both and MongoDB Atlas Free (M0).

Method:

- Everything below was read in code or run, unless marked *estimate*.
- Live checks were GET requests only.
- Load tests ran locally against a production-mode API on a throwaway in-memory database. Nothing was written to the live site or its database.
- The auditor also wrote most of this code, so this is not an independent review.

## Verdict

**No-go until two configuration items are done. After that, go for the first cycle**, with the storage decision made before cycle 4.

1. **Set the server's production environment** (finding C1). Today the live API answers anyone directly and runs without its production checks.
2. **Take the first backup**, and put the weekly routine in someone's calendar (C2, [OPERATIONS.md](OPERATIONS.md)).

The code itself is in good shape:

- The business rules are enforced on the server and covered by 325 tests.
- Concurrent writes are safe.
- Every hot query uses an index.
- Children's data is kept to the minimum each role needs.

## Launch checklist status (2026-12-13, afternoon)

| Item | State |
|---|---|
| `PROXY_SECRET` on both projects (same value), `CRON_SECRET` on the API | ✅ set and deployed. The API now refuses direct requests (`403 DIRECT_ACCESS`); the website reaches it |
| Cron without its secret | ✅ `401` |
| Google sign-in | ✅ reaches Google's account picker; no `redirect_uri_mismatch` |
| `NODE_ENV=production` on the API | ❌ **still `development`.** Production refuses to start without `SMTP_URL` and `MAIL_FROM`, and neither exists yet, so switching now would take the API down. Add the two, then switch (see below) |
| `SMTP_URL`, `MAIL_FROM` | ❌ missing: needs a Gmail app password. Until then, mentor welcome and reset emails are written to the API's logs instead of being sent |
| First backup | ❌ the owner runs it |
| Uptime monitor on `/api/health` | ❌ the owner sets it up |
| Unused variables on the API (`PORT`, `BETTER_AUTH_URL`, `ENCRYPTION_KEY`) | Harmless; can be deleted |

## 1. Scorecard

| Area | | Summary |
|---|---|---|
| A. Correctness and business logic | ✅ ready | Rules verified in code and tests. New tests for the Dhaka midnight and Fajr boundaries. One wording question on late entries (D4) |
| B. Concurrency | ⚠️ fixed now | Unique indexes and per-enrollment write locks hold. A double-clicked submission returned 409, and now returns the first answer |
| C. Performance and scale | ❌ needs decision | Fast at expected load. Atlas Free's **100 operations per second** and **512 MB** are the real limits (D1, D2). Top-3 cache raised from 1 to 5 minutes and one index added |
| D. Rate limits and shared networks | ⚠️ fixed now / ❌ config | Per-address limits raised for mosque Wi-Fi. Correct visitor addresses need `PROXY_SECRET` set on both projects (C1) |
| E. Security | ❌ config | Code: ✅ (auth, roles, zod, no mass assignment, lockout, no enumeration, headers, 0 vulnerabilities, no secrets). Production config: direct API access is open (C1) |
| F. Privacy | ✅ ready | Children see only themselves; the public ranking shows nickname or code only; mentors never receive a birth date; logs hold codes and ids only |
| G. Reliability and operations | ⚠️ fixed now | Service worker hardened. `npm run backup` / `npm run restore` added. [OPERATIONS.md](OPERATIONS.md) written |
| H. Frontend quality | ✅ ready | Lighthouse: accessibility 100, best practices 100, performance 85. All bn/en keys present. 320/375 px layouts tested in e2e |
| I. Code and docs | ⚠️ fixed now | No TODOs or console.logs; all dependencies used. Stale docs pointed at the new ones |

## 2. Load test

The setup:

- Production-mode API (`NODE_ENV=production`, `PROXY_SECRET` on) and an in-memory MongoDB replica set, both on one laptop.
- Seeded with 500 children, 10 mentors, one cycle on day 20 and 35,488 verified prayers, plus 167 submissions waiting.
- 200 virtual users: 86% children, 14% mentors and 2 Admins, each with a real session.
- Each user repeats a realistic screen visit, then pauses 1–4 s:
  - **Child:** home (7 requests at once like the app), submit a prayer (50%), progress (30%), ranking (20%).
  - **Mentor:** participant list (all pages), one participant's review, approve a day.
  - **Admin:** overview and full ranking.
- The script lives in the session scratchpad; it is not part of either project.

| Run | Requests/s | p50 | p95 | p99 | Errors (5xx, timeouts, 429) |
|---|---|---|---|---|---|
| 20 users, 30 s | 51 | 44 ms | 395 ms | 791 ms | 0 |
| 100 users, 60 s | 120 | 517 ms | 1.8 s | 14.8 s | 0 (266 expected 409s: prayers already recorded) |
| 200 users, 120 s | 103 | 2.5 s | 9.5 s | 14.1 s | 0 |
| 100 users on **one shared address**, 60 s, old limit 600/min | 237 | 6 ms | 1.1 s | 5.8 s | **96% got 429** after the first 600 requests |

Slowest at 200 users (p95):

| Endpoint | p95 |
|---|---|
| mentor roster page of 100 | 16 s |
| `/roster` for one child | 12 s |
| `/cycles` | 11 s |
| `/milestones` | 11 s |
| `POST /attendance` | 11 s |

At 20 users every endpoint's median is 20–95 ms. One exception is the Admin's full ranking: 350 ms of CPU per call at day 20, about 0.7 s at day 40.

**What breaks first:**

- **Locally:** one Node process saturates at about 100–120 requests a second. Requests queue but none fail.
- **On Vercel:** copies scale out, so the first limit hit is **Atlas Free's 100 database operations per second**.
  - Each request costs about 4 operations before its own work: rate count, session, user, and mentor authorization for mentors.
  - Opening the child's home costs about 45 operations in all.

**Expected capacity on Atlas Free** (*estimate*):

- About **130 app-opens a minute**, which is roughly **100–130 people actively using it at once**.
- The expected peak fits: 100 children within 5 minutes after Fajr is about 20 opens a minute, or 15% of capacity.
- All 500 children within 10 minutes is about 50 a minute, still under half.
- Beyond that, Atlas throttles: requests slow down but don't fail. The app's 25-second timeout then shows "Try again".

## 3. Findings

### Critical

**C1. The live API accepts direct requests and is not in production mode.**

*Evidence:* `GET https://salah40-server.vercel.app/api/me` answers `200 {"success":true}`. It should answer `403 DIRECT_ACCESS`.

This means `PROXY_SECRET` is unset. `NODE_ENV` is also not `production`, because production refuses to start without `PROXY_SECRET`. Consequences:

- Anyone can call the API without going through the website.
- Without the secret, the API can't learn visitors' addresses. Every rate limit is then shared by **the whole campaign**, so one busy minute could lock everyone out.
- The production start-up checks are skipped: `SMTP_URL`, `MAIL_FROM`, `CRON_SECRET`, `ADMIN_EMAILS` and an https origin are not enforced.
- Without `SMTP_URL`, emails, **including password-reset links**, are written to the logs instead of being sent.

*Fix (owner, 10 minutes):* follow `salah40-server/docs/DEPLOY.md` steps 3–4:

- On the API: set `NODE_ENV=production`, `PROXY_SECRET` (the same value on both projects), `CRON_SECRET`, `SMTP_URL`, `MAIL_FROM`, `ADMIN_EMAILS` and `MINOR_REGISTRATION_ENABLED=true`.
- On the website: set `API_URL` with no trailing slash.
- Redeploy both, then check that `/api/me` on the API address returns `DIRECT_ACCESS`.

**C2. There are no backups.** Atlas Free keeps none.

*Fixed now:*

- `npm run backup` copies every collection to a dated folder in exact Extended JSON. It only reads, and the connection string comes from an environment variable and is never printed.
- `npm run restore` refuses without `--confirm <database name>`, and refuses a database that already holds data unless `--replace` is given.
- A round-trip test proves ids and dates come back identical.

*Owner:* run it weekly and on day 42 (commands in section 5).

### High

**H1. Shared mosque Wi-Fi hit the rate limit.**

- *Evidence:* the limit was 600 requests a minute per address. With 100 users on one address, 96% of requests were refused (table above).
- *Fixed now:* 2000 a minute for all requests and 150 for sign-in (was 60), in `src/app.js`.
  - Opening the app takes about 12 requests, so about 150 children can open it in the same minute.
  - Password guessing is still stopped per account: 5 wrong tries lock that account for 15 minutes.

**H2. Atlas Free's 100 operations a second caps capacity.** See section 2. It's fine for the expected peak, with no headroom for everyone at once. See D1.

**H3. Atlas Free's 512 MB fills in about five cycles.**

- *Evidence:* measured 1.2 KB per recorded prayer: the record, its submission and its audit entries.
- At 500 children × 40 days × 5 prayers × 75% reported, that's about 90 MB per cycle, or roughly 760 MB a year.
- See D2.

**H4. The live ranking is recomputed separately by each running API copy.**

- *Evidence:* each computation reads every verified prayer of the cycle (35k documents at day 20, up to about 70k at day 40) and costs 0.35–0.7 s of CPU. The top three used to be recomputed every minute per copy; the Admin's ranking is recomputed on every view.
- *Risk:* Vercel Hobby's monthly active-CPU allowance, and Atlas Free's weekly data-transfer allowance.
- *Fixed now:* the top-3 cache is 5 minutes, set by `TOP_CACHE_SECONDS` (default 300; the e2e server uses 5). See D3 for the real fix.

**H5. A double-clicked or retried prayer submission gave an error.**

- *Evidence:* a new test sent the same request key twice at once. One answer was 200, the other `409 SLOT_TAKEN`.
- *Fixed now:* a save that loses a race to its own key answers with the saved entry. Both clicks get 200 with the same id, and only one entry and one audit line are written (`test/concurrency.test.js`).

### Medium

**M1. The service worker could hang a reload.**

- *Evidence:* page navigations had no time limit, so a stalled mobile connection showed a blank screen indefinitely. Its cache name never changed, and old assets piled up on phones.
- *Fixed now* (`public/sw.js`, version 2):
  - After 15 s with no answer, the offline page with "Try again" is shown.
  - The cache is versioned, and old ones are deleted on update.
  - At most 80 assets are kept.
  - `/api` and pages are still never cached.
- Navigation preload was tried and **rejected**. It makes the browser send Google's one-time sign-in return twice, which the e2e suite caught as `state_mismatch`. The worker now switches preload off explicitly.

**M2. The public page paints its heading late.**

- *Evidence:* Lighthouse, simulated slow 4G, mobile:
  - first paint 0.8 s;
  - largest paint 4.1 s;
  - total blocking time 160 ms;
  - layout shift 0.002.
- The hero is drawn only after JavaScript loads and `/api/me` answers; the HTML holds just a hidden heading.
- *Recommended:* render the hero in the server HTML. This is a layout change, so it was left for a design pass.

**M3. A cycle's roster scanned every cycle's enrollments.**

- *Evidence:* `explain()` showed `IXSCAN(_id_)`.
- *Fixed now:* added index `{cycleId: 1, _id: -1}`. The daily job's index build creates it in production within a day, or `npm run set-admin` creates it at once.
- Every other hot query already uses an index:

| Query | Index |
|---|---|
| session token | `session_token_uidx` |
| username | `user_username_uidx` |
| rate key | `key_1` |
| a child's records, one day | `enrollmentId_1_date_1_prayer_1` |
| pending submissions | `status_1_enrollmentId_1` |
| Qaza | `enrollmentId_1_originalDate_1_prayer_1` |
| milestones | `enrollmentId_1_firstDate_1` |
| request-key repeat | `submittedBy_1_requestKey_1` |
| open reviews | `cycleId_1_status_1` |
| audit log | `createdAt_-1` |

**M4. Each request reads the user twice.** `loadSession` asks BetterAuth for the session, which already loads the user, then reads the same user again. That's about 1 of every 4–5 database operations per request. See D5.

**M5. Vercel Hobby usage** (*estimate*):

- Assumptions: 500 children opening the app about 3 times a day at about 12 requests each, plus mentors.
- That's about 24k API requests a day, roughly 720k a month.
- Each request runs the website's proxy, then one API function, so both projects stay under Hobby's 1M a month only if usage stays near this estimate.
- Active CPU is about 2–4 hours a month, against a 4-hour allowance.
- Bandwidth is a few GB, against 100 GB.
- *Action:* check Vercel → Usage after the first week; D3 would cut the CPU most.

**M6. `FORBIDDEN` had no message of its own.** *Fixed now:* added in Bangla and English. Every other code the server can return to the app has one.

### Low

- **L1.** Two old server commits contain `node_modules`. This only makes the history larger: the scan of every commit in both histories found no real secrets, only one placeholder, and none were found in the built client JavaScript.
- **L2.** BetterAuth stores each session's IP address and browser name until the session expires (14 days at most, then removed automatically). This is acceptable; mention it in the privacy notice.
- **L3.** `AUDIT-SNAPSHOT.md` (2026-12-11) describes an older state (it says the folders are not git repositories). It is now marked superseded.
- **L4.** Lighthouse SEO is 63 because the site deliberately asks not to be indexed. Leave it.
- **L5.** Lighthouse estimates 55 KB of unused JavaScript on the first page; the whole first load is 484 KB. Not worth work now.

### Verified and fine (no change)

**Ranking:**

- Counts only verified, on-time, mosque, congregation prayers.
- Ordered by total, then full five-prayer days, then Fajr + Isha, then dense rank.
- Ties in the top three are all shown, and nobody has a rank field to edit.
- Each cycle keeps its rules version.

**Qaza and finalization:**

- Qaza grace is the same day plus the next day.
- Finalizing starts on day 42 and is blocked while anything waits for review.
- Unreported is never treated as missed.

**Days and campaign:**

- Every "today" is computed in `Asia/Dhaka`. New tests cover 17:59/18:00 UTC, Fajr at 23:15 UTC, and 06:00 Dhaka.
- The next cycle starts by itself; pausing stops only the next one.

**Access:**

- Every active mentor sees every enrolled child.
- Suspended or revoked users are refused on their next request, and their sessions are deleted.
- The Admin is limited to `ADMIN_EMAILS`.
- Password reset ends every session.
- Sessions use secure, httpOnly cookies and never refresh themselves.
- Session lifetimes: 12 h for the Admin, 7 days for mentors, 14 days for children.

**Requests and errors:**

- `{ "$ne": null }` and other operators are refused by zod before use.
- There is no server-side regex search; searching happens in the browser.
- Names are only ever rendered as React text, never as HTML.
- Error answers carry a code only, never a stack trace.
- Cron needs its secret.

**Headers and dependencies:**

- CSP, HSTS, `nosniff`, `frame-ancestors 'none'` and `no-referrer` are set on both projects.
- `npm audit` for production dependencies: 0 vulnerabilities on both.

**Database and daily job:**

- The connection is cached per function copy, with a pool of 5 on Vercel.
- Transactions give up after 8 s rather than hanging, which is tested.
- The daily cron job and in-app catch-up are both safe to repeat. A missed night is caught up by the next visit.

## 4. Needs owner decision

| # | Decision | Recommendation |
|---|---|---|
| D1 | Capacity above about 130 app-opens a minute | Stay on Free for cycle 1 and watch Atlas → Metrics → operations. If the after-Fajr peak sits at 100 ops/s, move to a paid tier (Flex, then M10 if needed). No code change needed |
| D2 | Storage fills after about 5 cycles (about 7 months) | Decide before cycle 4. **Recommended: upgrade the cluster**: simplest, and keeps history online. Alternative: after each cycle is final and backed up, export and delete its submissions and audit entries older than two cycles (needs a small script and a retention policy you approve) |
| D3 | Ranking recomputed per API copy | **Recommended:** keep one shared copy of the live ranking in MongoDB, refreshed at most every 5 minutes by whichever request finds it stale. The rules code stays exactly as it is, and every copy and the Admin share one calculation. About a day's work, with tests |
| D4 | "Late entries are never counted as on time" | **Decided 2026-12-13: keep the current behaviour.** A verified late-reported prayer counts; the `late` flag is kept. Recorded as [BR-61](BUSINESS-RULES.md#br-61) and [OQ-47](OPEN-QUESTIONS.md#oq-47) |
| D5 | One user read per request saved | Use the user BetterAuth already loaded instead of reading it again: about 20% fewer database operations. It touches sign-in on every request, so do it as its own change, with the identity tests as a guard |
| D6 | Per-account limits instead of per-address | A per-user limit costs one more database write per request, about 25% more operations, which is expensive on Free. **Recommended: not now.** The per-address limits plus per-account lockout are enough for one mosque |
| D7 | Public page first paint (M2) | Render the hero on the server in the next design pass |

## 5. Tests, files and commands

**Tests (all passing):**

- **Server:** `npm test`, 325 tests. New: `concurrency.test.js` (9) and `backup.test.js` (5).
- **Client:** Playwright with `--workers=1`, 13/13 against production builds.
- **Lint:** `eslint` clean; the production build passes.

**Server files to commit** (left uncommitted on purpose):

| File | Change |
|---|---|
| `src/services/attendance.js` | double-click and retry return the first answer |
| `src/app.js` | rate limits for shared Wi-Fi |
| `src/config.js` | `TOP_CACHE_SECONDS` |
| `src/routes/campaign.js` | top-3 cache uses it (default 5 min) |
| `src/models/index.js` | roster index `{cycleId, _id}` |
| `src/backup.js` (new) | backup and restore |
| `scripts/backup.js` (new) | `npm run backup` |
| `scripts/restore.js` (new) | `npm run restore` |
| `scripts/e2e-server.js` | 5-second top-3 cache for browser tests |
| `test/concurrency.test.js` (new) | same-slot races, double clicks, Dhaka boundaries |
| `test/backup.test.js` (new) | round trip and refusals |
| `package.json` | `backup` and `restore` scripts |
| `.gitignore` | `backups/` |
| `.env.example` | `TOP_CACHE_SECONDS` |
| `docs/DEPLOY.md` | points to the backup commands |

**Backup** (Git Bash, in `salah40-server`, with a read-only Atlas user; the string must end in `/salah40` or your database name):

```bash
read -rs BACKUP_MONGODB_URI && export BACKUP_MONGODB_URI
npm run backup                      # → backups/salah40-<date>/  (keep it encrypted)
unset BACKUP_MONGODB_URI
```

**Restore** (into an empty database; add `--replace` only to overwrite on purpose):

```bash
read -rs RESTORE_MONGODB_URI && export RESTORE_MONGODB_URI
npm run restore -- backups/salah40-2027-01-02T03-04 --confirm salah40
unset RESTORE_MONGODB_URI
```

How often: weekly, on day 42 of every cycle, and before any manual database change. Rehearse a restore into a scratch database every three months.
