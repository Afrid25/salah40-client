# Security and Child Privacy

Salah40 holds religious-activity records of children aged 7–15. This is not legal advice; consult someone qualified in the applicable law ([OQ-07](OPEN-QUESTIONS.md#oq-07)).

## Data minimization

| Collected | Why |
|---|---|
| Display name | Mentors must recognise the participant |
| Birth date | The age rule needs it ([BR-46](BUSINESS-RULES.md#br-46)) |
| Staff email | Sign-in |
| Language | Interface |
| Prayer place category, congregation | Ranking |

**Not collected:** guardian contacts, address, school, photos, GPS, national ID, health information, reasons for absence. The attendance form has no free-text notes, because people would write sensitive things in them. Staff reasons are typed and should not contain personal details.

## Parental consent

**Not required (owner decision, 2026-12-13, [BR-62](BUSINESS-RULES.md#br-62)).** Guardians always allow participation, so nothing about consent is asked for, recorded or checked. A guardian's objection is handled by the Admin's two-step deletion, which archives the child and ends their login at once. Every other child-data protection on this page is unchanged. Consent data saved before this decision is kept untouched as history. `MINOR_REGISTRATION_ENABLED` still controls whether children can be added. *The earlier rule, consent by the mentor's tick or a paper form, is superseded.*

## Visibility

| Data | Participant | Any active mentor ([BR-58](BUSINESS-RULES.md#br-58)) | Others in the cycle | Admin | Public |
|---|---|---|---|---|---|
| Prayer history | Own | Yes | No | Yes, audited | Never |
| Real name, username | Own | Yes | Never | Yes | Never |
| Neutral code or approved nickname | Own | Not shown | Top three only | Yes | Never |
| Birth date | Never shown again after entry | Never | Never | Never | Never |
| Figures and full ranking | Own figures | Each participant's figures | No | Yes | Never |

| Where | What it shows |
|---|---|
| Top three | Rank, plus a neutral code or nickname. Archived children disappear at once; others' ranks do not move |
| Mentor dashboard | Everyone enrolled: name, code, who added them, attendance, what waits for review. Never a birth date |
| Shareable results file | Rank, code or nickname, award |
| Private results file | Real names, codes and totals. Admin only, logged; **never post it** |
| Pages without signing in | The welcome page, sign-in and password forms only. Search engines are told not to list the site |

A child's username is never shown to other children: five wrong passwords would lock that child out for 15 minutes.

## Security controls

| Area | Control |
|---|---|
| Passwords | Argon2id, 8 characters or more, never returned or logged |
| Sessions | BetterAuth; `HttpOnly`, `Secure` (production), `SameSite=Lax` cookie; ended on a new password, suspension or revocation |
| Admins | Only emails in `ADMIN_EMAILS`, checked by `set-admin`, at sign-in and on every request. No second factor is built: Google accounts should have their own |
| Sign-in | Limited per visitor; five failures lock a username or email for 15 minutes; three reset emails an hour per address |
| Authorization | Role and scope checked on every request |
| Input | Schema validation; query operators in input refused |
| Browser | Changes only from the app's own page (`Origin`), no CORS, escaped output, HSTS, no framing, Content Security Policy. Scripts need `'unsafe-inline'` because pages are prebuilt; nothing loads from or sends to other sites |
| API | Reachable only through the website, which proves itself with `PROXY_SECRET`; requests over 50 kB refused |
| Transport and storage | TLS and encryption at rest by Vercel and Atlas; a database user limited to one database. Atlas must accept any address, so its password is the only lock |
| Secrets | Environment or secret manager only, checked at startup |
| Logs | Neither the audit log nor the error log holds names, emails or passwords |

## Main threats

| Threat | Response |
|---|---|
| A participant reads another's history by changing an ID | Scope check and `404` |
| A mentor inflates points | **Accepted risk:** mentors are trusted, so false entries count until found. Reduced by recorded identity, random checks, flags and audit |
| A participant awards themselves points | Own submissions wait for their mentor |
| A mentor signs in as a child | **Accepted risk:** mentors set children's passwords. Each reset is audited and signs the child out |
| A stranger becomes a mentor | Needs the Admin's authorization, and that email's inbox or Google account |
| A User picks "Mentor", or edits the request | The role comes from the database; each role has its own door |
| A removed mentor keeps working | Sessions are deleted, and every request rechecks the registry |
| A mentor sees other children | Assignment belongs to one enrollment |
| An Admin manipulates ranking | No endpoint sets ranks; deletion does not remove points; corrections need a reason and are audited; a second person is undecided ([OQ-19](OPEN-QUESTIONS.md#oq-19)) |
| An Admin deletes by accident | Two confirmations, archive, audit, restore |
| A shared family phone exposes data | No cached data, easy sign-out, session expiry |
| A child is identified in results | Neutral codes by default; nicknames need a decision ([OQ-46](OPEN-QUESTIONS.md#oq-46)) |
| A password link is stolen | Works once, for an hour; stored hashed; a new password ends every session |
| Someone calls the API directly, inventing an address | Refused without `PROXY_SECRET` |
| An Admin misuses access | Audit log cannot be edited through the application |

## Retention and deletion

Periods are recommendations pending [OQ-13](OPEN-QUESTIONS.md#oq-13).

| Data | Keep | Then |
|---|---|---|
| Attendance, Qaza and results | To be decided; preserved until then | Anonymize |
| Profile | To be decided, after the person's *last* event | Anonymize |
| Consent record (history only since BR-62; nothing new is written) | Kept unchanged | Not deleted |
| Audit log | One year | Delete |
| Backups | 30 days | Expire automatically |
| Used links and sessions | Until expiry | Delete automatically |

**Ordinary deletion never destroys history** ([DELETION-POLICY.md](DELETION-POLICY.md)). Permanent erasure is a separate, restricted process that stays unavailable until [OQ-13](OPEN-QUESTIONS.md#oq-13) is approved. This is a real tension: history must be preserved, yet families may have a legal right to erasure.

Proposed erasure: a verified parent or participant asks → Admin confirms who is asking → Project Owner approval → name, contacts and login are erased and records anonymized → anonymous results remain → audit entries are reviewed for typed personal details → backups expire. If a backup is restored, erasures are repeated before use.

## If there is a breach

Contain, end sessions, replace secrets, preserve the audit log, assess who is affected, notify families and authorities as law requires, record lessons.
