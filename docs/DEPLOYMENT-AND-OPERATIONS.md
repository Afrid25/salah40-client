# Deployment and Operations

**To put it online, follow `salah40-server/docs/DEPLOY.md`.** It lists every step, setting and check. Hosting is Vercel's free plan for the website and the API, and MongoDB Atlas.

## Databases

| Name | For |
|---|---|
| `salah40` | Production only, with its own database user |
| `salah40_dev` | Working on your own computer |
| In memory | Tests. They never touch Atlas |

`npm run reset-data` wipes test data and keeps Admins. It refuses the production database unless given `--i-understand`, and always asks for the database's name.

## Running it on your own computer

| Step | In `salah40-server` | In `salah40-client` |
|---|---|---|
| Settings | Copy `.env.example` to `.env`, and fill it in | The same |
| Install | `npm ci` | `npm ci` |
| Make an Admin, or reset their password | `npm run set-admin -- email "Name"`, in PowerShell | |
| Develop | `npm run dev` | `npm run dev` |
| Test | `npm test` | `npm run lint`, `npm run e2e` |

## Work that depends on time

There is no timer. The next cycle starting and results becoming final happen when someone opens the app, and once a day from a cron job. Both are safe to repeat. Qaza deadlines are worked out from dates when read. Every day begins at midnight in Bangladesh, whatever the server's clock says.

## Backups

Atlas's free plan has none. Run `npm run backup` in `salah40-server` every week and on day 42, keep the copies encrypted, and rehearse `npm run restore` every three months: see [OPERATIONS.md](OPERATIONS.md#backups). What happens to deadlines after an outage is [OQ-36](OPEN-QUESTIONS.md#oq-36).

## Calendar for each cycle

| When | Task |
|---|---|
| A week before | Consent complete, children added to the new cycle, awards set |
| Days 1–40 | Glance at flagged records and the audit log; urgent fixes only |
| Day 41 | The next cycle begins. **The last day for spot checks, corrections and reviews** |
| Day 42 | Results become final by themselves, once nothing waits for review |
| Afterwards | Download results; give out awards |

Update packages monthly, or at once if a security problem is announced.
