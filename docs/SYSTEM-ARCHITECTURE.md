# System Architecture

As built, except hosting and backups ([OQ-24](OPEN-QUESTIONS.md#oq-24)).

```mermaid
flowchart LR
  UI["Phone: Next.js app and PWA"] -- "HTTPS, one address" --> WEB["Next.js server"]
  WEB -- "/api passed on" --> API["Express API"]
  API -- Mongoose --> DB[("MongoDB replica set")]
  API -- "invitations" --> MAIL["Email service"]
  DB -.-> BK[("Encrypted backups, planned")]
```

| Decision | Why |
|---|---|
| One address for app and `/api` | Strict first-party cookies |
| Business rules only in the API | The client cannot bypass them |
| Rules in `src/domain` as pure functions | Easy to test and change: `rules.js`, `dates.js`, `ranking.js`, `streak.js` |
| Streak and live ranking calculated, never stored | They cannot drift or be edited |
| Final ranking saved once | Results must not move |
| Trackers in their own collection | They can never reach campaign ranking |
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
  K -- "assigned progress" --> M
  K -- "full ranking" --> A["Admin"]
  A -- "corrections, audited" --> R
  K -- "finalize" --> S[("Saved results")]
```

## Time

Days are stored as `YYYY-MM-DD` text in Bangladesh time, so no conversion can shift a prayer. Moments are stored in UTC.

## Limits to know

- Login rate limits are kept in memory, so running several API servers needs a shared store first.
- The top three are refreshed at most once a minute.
- Images and ImgBB are not used: no approved need exists, and children's photos must not go to a public host.
