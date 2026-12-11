# Security and Child Privacy

Salah40 holds religious-activity records of children aged 7–15. This is not legal advice; consult someone qualified in the applicable law ([OQ-07](OPEN-QUESTIONS.md#oq-07)).

## Data minimization

| Collected | Why |
|---|---|
| Display name | Mentors must recognise the participant |
| Birth date | The age rule needs it ([BR-46](BUSINESS-RULES.md#br-46)) |
| Staff and tracker email | Sign-in |
| Language | Interface |
| Prayer place category, congregation | Ranking |

**Not collected:** guardian contacts, address, school, photos, GPS, national ID, health information, reasons for absence. The attendance form has no free-text notes, because people would write sensitive things in them. Staff reasons are typed and should not contain personal details.

## Parental consent

**Proposed, built and switched off ([OQ-07](OPEN-QUESTIONS.md#oq-07)).** The workflow is in [ACCOUNT-ACTIVATION.md](ACCOUNT-ACTIVATION.md#proposed-consent-workflow). Mentors cannot consent for a child. There are two gates: `MINOR_REGISTRATION_ENABLED` stays `false` until a process is approved, and after that no child can take part without recorded consent. A paper form is **not** known to be legally sufficient.

## Visibility

| Data | Participant | Assigned mentor | Others in the cycle | Admin | Public |
|---|---|---|---|---|---|
| Prayer history | Own | Yes | No | Yes, audited | Never |
| Real name, login code | Own | Yes | Never | Yes | Never |
| Neutral code or approved nickname | Own | Not shown | Top three only | Yes | Never |
| Birth date | Never shown again after entry | Never | Never | Never | Never |
| Consent status | No | Status only | No | Yes | Never |
| Figures and full ranking | Own figures | Own participants' figures | No | Yes | Never |

| Where | What it shows |
|---|---|
| Top three | Rank, plus a neutral code or nickname. Withdrawn and archived children disappear at once; others' ranks do not move |
| Mentor dashboard | Assigned children only: name, code, attendance, whether consent is missing |
| Shareable results file | Rank, code or nickname, award |
| Private results file | Real names, codes and totals. Admin only, logged; **never post it** |
| Pages without signing in | Sign-in, activation, invitation and recovery forms only. Search engines are told not to list the site |

The participant code (`S40-…`) is a login name, so other children never see it: five wrong passwords would lock that child out.

## Security controls

| Area | Control |
|---|---|
| Passwords | Argon2id |
| Sessions | Random token, stored hashed; `HttpOnly`, `Secure` (production), `SameSite=Strict` cookie; ended on reset or suspension |
| Second factor | Required for Admins, mentors and trackers aged 18+; secret encrypted; codes single-use; recovery codes hashed. Fresh sign-in before sensitive actions is not built |
| Login and codes | Limited per address; account locks after five failures |
| Authorization | Role and scope checked on every request |
| Input | Schema validation; query operators in input refused |
| Browser | CSRF tokens, escaped output, HSTS, no framing, Content Security Policy. Scripts need `'unsafe-inline'` because pages are prebuilt; nothing loads from or sends to other sites |
| Transport and storage | TLS, encryption at rest and a least-privilege database user: to set up when hosting |
| Secrets | Environment or secret manager only, checked at startup |
| Logs | Audit log holds no names, emails, codes or passwords |

## Main threats

| Threat | Response |
|---|---|
| A participant reads another's history by changing an ID | Scope check and `404` |
| A mentor inflates points | **Accepted risk:** mentors are trusted, so false entries count until found. Reduced by recorded identity, random checks, flags and audit |
| A participant awards themselves points | Own submissions wait for their mentor |
| A mentor takes over a child's login | Mentors never see codes ([OQ-44](OPEN-QUESTIONS.md#oq-44)) |
| A stranger becomes a mentor | Needs both Admin authorization and the emailed link, which works once, for 24 hours |
| A User picks "Mentor", or edits the request | The server searches only real mentor accounts and ignores any other role sent |
| A removed mentor keeps working | Sessions are deleted, and every request rechecks the registry |
| Someone registers with a mentor's email first | User and mentor accounts are separate |
| A mentor sees other children | Assignment belongs to one enrollment |
| An Admin manipulates ranking | No endpoint sets ranks; deletion does not remove points; corrections need a reason and are audited; a second person is undecided ([OQ-19](OPEN-QUESTIONS.md#oq-19)) |
| An Admin deletes by accident | Two confirmations, archive, audit, restore |
| Someone else redeems a code | In-person handover, short expiry, attempt lock |
| A shared family phone exposes data | No cached data, easy sign-out, session expiry |
| A child is identified in results | Neutral codes by default; nicknames need a decision ([OQ-46](OPEN-QUESTIONS.md#oq-46)) |
| Recovery is used to steal an account | Ownership proven twice, the second factor never skipped, links single-use, everything audited and emailed ([details](ACCOUNT-ACTIVATION.md#account-recovery)) |
| An Admin misuses access | Audit log cannot be edited through the application |

## Retention and deletion

Periods are recommendations pending [OQ-13](OPEN-QUESTIONS.md#oq-13).

| Data | Keep | Then |
|---|---|---|
| Attendance, Qaza and results | To be decided; preserved until then | Anonymize |
| Profile | To be decided, after the person's *last* event | Anonymize |
| Consent record | As law requires | Delete |
| Audit log | One year | Delete |
| Backups | 30 days | Expire automatically |
| Used codes and sessions | Until expiry | Delete automatically |

**Ordinary deletion never destroys history** ([DELETION-POLICY.md](DELETION-POLICY.md)). Permanent erasure is a separate, restricted process that stays unavailable until [OQ-13](OPEN-QUESTIONS.md#oq-13) is approved. This is a real tension: history must be preserved, yet families may have a legal right to erasure.

Proposed erasure: a verified parent or participant asks → Admin confirms who is asking → Project Owner approval → name, contacts and login are erased and records anonymized → anonymous results remain → audit entries are reviewed for typed personal details → backups expire. If a backup is restored, erasures are repeated before use.

## If there is a breach

Contain, end sessions, replace secrets, preserve the audit log, assess who is affected, notify families and authorities as law requires, record lessons.
