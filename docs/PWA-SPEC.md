# PWA Behavior and Caching

## Installation

Installable from the browser with a manifest (name Salah40, standalone display, icons). The browser's own install prompt is used; a custom prompt and iPhone instructions are not built.

## Caching policy

| Content | Policy |
|---|---|
| App scripts, styles, icons, both languages' text | Cached, versioned |
| Noto Sans Bengali and Inter subsets | Cached, versioned, served by the app |
| Language choice | Stored on the device; not personal data |
| Offline page | Cached |
| Every `/api` response | **Never cached** |
| Pages containing personal data | **Never cached** |
| Attendance, names, rank, milestones in browser storage | **Never stored** |

The service worker ignores `/api` entirely, and the server also sends `no-store`. This protects children's records on shared phones.

## Offline

Opening the app offline shows a bilingual offline page. Submitting without a connection shows an error, so nobody believes an unsent prayer was saved. Offline submission is [OQ-23](OPEN-QUESTIONS.md#oq-23); if wanted, it needs its own privacy review because it stores prayer data on the phone.

## Slow connections

Every submission carries a `requestKey`, and one slot holds one entry, so nothing is recorded twice.

## Updates and sign-out

The app never reloads by itself. Signing out ends the server session and clears everything held in memory. Notifications are not planned ([OQ-23](OPEN-QUESTIONS.md#oq-23)); if added, their text must not reveal prayer information on a lock screen.
