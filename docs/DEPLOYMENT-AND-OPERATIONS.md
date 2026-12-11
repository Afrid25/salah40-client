# Deployment, Backup, Recovery and Maintenance

A plan only: nothing has been deployed. Provider, budget and targets are [OQ-24](OPEN-QUESTIONS.md#oq-24).

## Environments

| Environment | Data |
|---|---|
| Local | Invented |
| Staging | Invented |
| Production | Real, restricted access |

```mermaid
flowchart LR
  A["Code change"] --> B["Automated checks"]
  B --> C["Staging"]
  C --> D{"Approved by a person?"}
  D -- Yes --> E["Production"]
  D -- No --> A
  E --> F{"Healthy?"}
  F -- No --> G["Roll back"]
```

## Needs

- HTTPS, and app and API on one origin
- MongoDB as a replica set, for transactions
- Secrets in the provider's secret store
- A hosting region that suits children's data law

- An email service (`SMTP_URL`); without it, mentors cannot be invited, and production refuses to start

## Running it

Copy `.env.example` to `.env` in both folders and fill it in. The client reads `API_URL` when it is **built**.

| Step | In `salah40-server` | In `salah40-client` |
|---|---|---|
| Install | `npm ci` | `npm ci` |
| First Admin | `npm run create-admin -- email "Name"` | |
| Admin lost their authenticator | `npm run recover-admin -- email` | |
| Develop | `npm run dev` | `npm run dev` |
| Production | `npm start` | `npm run build`, `npm start` |

Leave these switches `false` until the owner decides: `MINOR_REGISTRATION_ENABLED` (OQ-07), `TRACKER_REGISTRATION_ENABLED` (OQ-45).

## Backup and recovery

| Item | Recommendation |
|---|---|
| Frequency | Daily, plus continuous recovery if the plan allows |
| Protection | Encrypted, separate credentials |
| Retention | 30 days |
| Data loss accepted | 24 hours, or 1 hour with continuous recovery |
| Recovery time | 4 hours |
| Rehearsal | Before launch, and on campaign day 20 |

Recovery: stop writes, restore to a new database, re-apply deletions, check counts and unique constraints, recalculate live rankings, resume, and tell mentors which period to re-enter. Whether deadlines are extended is [OQ-36](OPEN-QUESTIONS.md#oq-36).

## Monitoring

Watch availability, errors, slow responses, failed sign-ins, review backlog, backup success and storage. Alerts contain no personal data.

## Calendar for each event

| When | Task |
|---|---|
| Two weeks before | Critical open questions closed, restore rehearsed, mentors trained |
| One week before | Consent and profiles complete, awards set, load test |
| Days 1–40 | Daily check; urgent fixes only, away from prayer times |
| After day 40 | Closing policy (OQ-11), final ranking, rewards |
| After results | Retention and deletion (OQ-13) |

## Maintenance

Security updates weekly outside the campaign and at once if critical. Review Admin and mentor access monthly.
