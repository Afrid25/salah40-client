# Running Salah40 day to day

For the Admin. How to put it online is in `salah40-server/docs/DEPLOY.md`; this page is about keeping it running. Nothing here needs code.

## Every day (2 minutes)

- Open the Admin **Overview**. Look at "waiting for review"; if it grows day after day, remind the mentors.
- If anyone says the app "doesn't open", check the uptime monitor (below) before anything else.

## Every week (15 minutes)

1. **Back up the database** (see [Backups](#backups)). Keep the newest four weekly copies and the copy from the end of each cycle.
2. Admin → **Audit log**: look for `ACCESS_REFUSED`, `SIGN_IN_LOCKED` or `SIGN_IN_REFUSED` in numbers you can't explain.
3. Admin → **Mentors**: suspend anyone who has stopped helping. It takes effect at once.
4. Atlas → your cluster → **Metrics**: look at the storage used and the operations per second. At 500 children each 40-day cycle adds about **90 MB**, so the free plan's 512 MB is full after about **five cycles**. Decide before the fourth cycle: upgrade the cluster, or move finished cycles out (see PRODUCTION-READINESS.md). Operations should stay below 100 a second.

## Every cycle

| When | What |
|---|---|
| A week before it starts | Children added; awards set (Admin → Campaign) |
| Days 1–40 | Spot checks now and then (Admin → Spot check); urgent corrections only |
| **Day 41** | **Last day** for spot checks, corrections, flags and mentor reviews. The next cycle starts by itself |
| Day 42 | Results become final by themselves once nothing waits for review. **Back up** that day |
| After that | Download results (Admin → Results); hand out awards |

Nothing waits for review means: no child's submission, no Qaza completion and no open flag. Any one of them holds the results back until it is decided, then the daily job finalizes them the following night.

## Every three months

- **Rotate secrets** (one at a time, then try signing in):
  - `CRON_SECRET`: the API project only.
  - `PROXY_SECRET`: both projects, the same value; redeploy both.
  - The Gmail app password in `SMTP_URL`: make a new one in Google, update the API, delete the old one.
  - `BETTER_AUTH_SECRET` signs everyone out. Change it only if it may have leaked.
  - The Atlas database user's password: change it in Atlas, then `MONGODB_URI` in the API project, then redeploy.
- Rehearse a restore into a scratch database (see [Restoring](#restoring)). An untested backup is not a backup.
- Update packages (`npm outdated`, `npm audit`), or straight away if a security problem is announced.

## Adding a mentor

Admin → Mentors → add their Gmail address and name. They get an email with a link to set a password, or they sign in with Google using that same address. If the email didn't arrive, use **Send again** (look in their spam folder first).

## Leftover consent data

A leftover `consentrecords` collection (and `consentStatus` fields on participants) from before [BR-62](BUSINESS-RULES.md#br-62) is unused and can be dropped when test data is wiped. No migration is provided.

## Backups

Atlas's free plan keeps **no backups**. Losing the cluster without one means losing every child's record.

**When:** every week, at the end of every cycle (day 42), and before any change to the database such as `reset-data`. Run it at a quiet time, such as after Isha, as it reads everything once.

**How** (on your own computer, in the `salah40-server` folder, in Git Bash):

```bash
read -rs BACKUP_MONGODB_URI && export BACKUP_MONGODB_URI   # paste the connection string; nothing shows
npm run backup                                             # writes backups/<database>-<date>/
unset BACKUP_MONGODB_URI
```

- Use a **read-only** Atlas database user for this (Atlas → Database Access → Add user → role "Only read any database"). The connection string must end in the database name, e.g. `…mongodb.net/salah40`.
- The folder holds children's names and birth dates. Keep it **encrypted** (e.g. a password-protected 7-Zip archive or an encrypted drive), never in email, chat or a public cloud folder, and delete copies older than you need.
- The command prints how many documents it saved from each collection. If a number is far smaller than last week's, find out why.

## Restoring

Only after real data loss, or to rehearse into a scratch database.

```bash
read -rs RESTORE_MONGODB_URI && export RESTORE_MONGODB_URI
npm run restore -- backups/salah40-2027-01-02T03-04 --confirm salah40
unset RESTORE_MONGODB_URI
```

- `--confirm` must repeat the target database's name, or nothing happens.
- It refuses a database that already holds data. To overwrite one on purpose add `--replace`, which empties each collection in the backup before filling it.
- The indexes are rebuilt at the end. Afterwards, sign in as the Admin and check the Overview and one child's progress.
- Sessions come back too, so people stay signed in. To sign everyone out, change `BETTER_AUTH_SECRET`.

## Noticing an outage

Set up a free uptime monitor once, for example [UptimeRobot](https://uptimerobot.com) or [Better Stack](https://betterstack.com): a 5-minute HTTP check of

- `https://<api>.vercel.app/api/health` (200 means the API reaches the database; 503 means it doesn't), and
- `https://<website>.vercel.app/` (200).

Have it email you and one mentor.

**This also keeps the API warm.** On Vercel's free plan an idle API instance is stopped, and the next request pays for starting it again: loading the code (several seconds) and connecting to Atlas. A check every 5 minutes keeps an instance running, so mentors rarely meet that wait. `/api/health` is cheap on purpose: it reads the connection state and touches no collection.

## Weak mobile data

A phone on mobile data may reach the server slowly or lose the connection for a few seconds. The app handles it so attendance is not lost:

- Each request waits up to 25 seconds. A GET, and an attendance save (which carries its own key, so repeating it cannot save it twice), is tried again twice, after 1 and 3 seconds.
- The bar under the header says which it is: **no internet** (the phone is offline), **server slow, trying again**, or a plain error (server problem, or "try again in a while" after too many requests). A slow server is never called "no internet".
- If an attendance save cannot reach the server, the mentor's phone keeps it (IndexedDB) and shows the child as amber "waiting to send". It is sent when the phone is back online, when the app is opened again, and every 30 seconds, oldest first, and a bar offers "Send now". The server checks the prayer lock against the time of the tap if that is within the last 6 hours and not in the future (else the time it arrives), and the late-entry rules apply as usual to a record sent after its day.
- The service worker never answers /api, and shows the offline page only after a real network failure on a page load, never for a slow answer.

## When something breaks

| You see | Likely cause | Do |
|---|---|---|
| Nobody can open the site | Vercel outage or a bad deploy | vercel-status.com; otherwise Vercel → website → Deployments → the previous one → **Instant Rollback** |
| "Can't reach the server" or "busy" everywhere; health check 503 | Atlas down, paused, or out of space | Atlas → cluster status and storage. A free cluster idle for a long time may be paused: resume it |
| Everyone at the mosque gets "Too many tries" | The per-address limit on shared Wi-Fi | Wait a minute. If it happens often, raise `LIMITS.all` in `salah40-server/src/app.js` |
| Slow at the busiest time (after Fajr) | The free database's 100 operations a second | Expected at peaks; see PRODUCTION-READINESS.md, "capacity". Upgrade Atlas if it persists |
| A mentor can't sign in | Suspended, revoked, or wrong Gmail address | Admin → Mentors; check the address exactly |
| A child can't sign in | Wrong username/password, or locked for 15 minutes after 5 wrong tries | A mentor resets the password from the child's page |
| Emails don't arrive | Gmail app password revoked, or the 500-a-day limit | Make a new app password; update `SMTP_URL` |
| Results didn't become final on day 42 | Something still waits for review | Admin → Overview shows what; decide it, and the next night's job finalizes |
| The daily job failed (Vercel → API → Logs, `/api/cron/daily`) | Database briefly unreachable | Nothing: opening the app does the same work, and the job runs again the next night |
| A wrong record | — | Admin → Spot check / Reviews → correct it with a reason, **before day 42** |
| Data lost or damaged | — | Stop all use; restore the latest backup into a **new** database first, check it, then point `MONGODB_URI` at it |

Logs never contain names, emails or passwords, so they are safe to share with whoever helps you.
