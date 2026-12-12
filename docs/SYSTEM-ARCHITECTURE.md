# System Architecture

As built. Two Vercel projects and MongoDB Atlas; not deployed yet.

```mermaid
flowchart LR
  UI["Phone: Next.js app and PWA"] -- "HTTPS, one address" --> WEB["Next.js server"]
  WEB -- "/api passed on, with a secret and the visitor's address" --> API["Express API"]
  CRON["Vercel Cron, daily"] --> API
  API -- Mongoose --> DB[("MongoDB replica set")]
  API -- "password links" --> MAIL["Email service"]
```

| Decision | Why |
|---|---|
| One address for app and `/api` | First-party cookies |
| Business rules only in the API | The client cannot bypass them |
| Rules in `src/domain` as pure functions | Easy to test and change: `rules.js`, `dates.js`, `ranking.js`, `streak.js` |
| Streak and live ranking calculated, never stored | They cannot drift or be edited |
| Final ranking saved once | Results must not move |
| No timers: what time makes due happens on a visit or a daily job | A free host stops the program between requests |
| Rate limits and lockouts in MongoDB | Every copy of the API shares them |
| Server sends codes; client holds all text | One API, two languages |
| JavaScript, not TypeScript | Matches the approved stack list. Moving to TypeScript is possible later |

## Server layers

```mermaid
flowchart TD
  R["routes: paths, roles, input checks"] --> S["services: business actions, transactions"]
  S --> D["domain: pure rules"]
  S --> M["models: MongoDB"]
  S --> U["audit log"]
  U --> M
```

## Data flow

```mermaid
flowchart LR
  P["Participant"] -- "own prayer" --> Q[("Pending requests")]
  M["Mentor"] -- "verified prayer" --> R[("Prayer and Qaza records")]
  Q -- "mentor accepts" --> R
  R --> K["Streak, milestones, ranking"]
  K -- "progress, top three" --> P
  K -- "every participant's progress" --> M
  K -- "full ranking" --> A["Admin"]
  A -- "corrections, audited" --> R
  K -- "finalize" --> S[("Saved results")]
```

## Time

Days are stored as `YYYY-MM-DD` text in Bangladesh time, so no conversion can shift a prayer. Moments are stored in UTC.

## Limits to know

- The top three are refreshed at most once a minute.
- Images and ImgBB are not used: no approved need exists, and children's photos must not go to a public host.
