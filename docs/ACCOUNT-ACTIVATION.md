# Accounts and Signing In

Implements [BR-16](BUSINESS-RULES.md#br-16) to [BR-18](BUSINESS-RULES.md#br-18), [BR-32](BUSINESS-RULES.md#br-32), [BR-46](BUSINESS-RULES.md#br-46), [BR-48](BUSINESS-RULES.md#br-48) and [BR-52](BUSINESS-RULES.md#br-52) to [BR-57](BUSINESS-RULES.md#br-57). Sign-in is run by BetterAuth inside the API. Nobody can sign up.

## Who signs in, and how

| | Signs in with | Where | Made by | Stays signed in |
|---|---|---|---|---|
| Child (7–15) | Username and password | User tab | Their mentor | 14 days |
| Mentor | Email and password, or Google | Mentor tab | The Admin | 7 days |
| Admin | Email and password, or Google | `/admin/login` | `npm run set-admin` | 12 hours |

```mermaid
flowchart TD
  A["Password or Google"] --> B{"Locked out? Five wrong tries lock it for 15 minutes"}
  B -- Yes --> X["Refused"]
  B -- No --> C{"Right, and the right page for this role?"}
  C -- No --> X
  C -- Yes --> D{"Account active? Mentor: authorized? Admin: in ADMIN_EMAILS?"}
  D -- No --> X
  D -- Yes --> E["Session; their own screens"]
```

- The last check is repeated on **every request**, so ending someone's access works at once.
- A wrong password, an unknown email and a child's hidden email are refused alike, so nothing reveals who has an account.
- The participant code (`S40-…`) is no longer a login name. Mentors and the Admin use it to tell children apart.

## Admins

An Admin must be in `ADMIN_EMAILS`. That is checked three times: by `set-admin`, when signing in, and on every request. Production does not start while the list is empty.

## Mentors

```mermaid
stateDiagram-v2
  [*] --> AUTHORIZED: Admin adds the email
  AUTHORIZED --> SUSPENDED: suspend
  SUSPENDED --> AUTHORIZED: restore
  AUTHORIZED --> REVOKED: revoke, with a reason
  SUSPENDED --> REVOKED: revoke, with a reason
  REVOKED --> AUTHORIZED: Admin adds the email again
```

Adding a mentor emails them a link, valid 24 hours, for setting a password. The Admin can send it again, or send a reset link. They may instead use Google with that same email. Revoking deletes nothing; being authorized again ends every old session.

## Children

1. A mentor or the Admin adds the child: name and birth date, ages 7–15 on the cycle's first day.
2. The mentor creates the login: a username, a password, and a tick that a parent has agreed. The tick is recorded as consent.
3. The child signs in. Their history is the same profile, never a second one.

A username may not be the child's real name. The mentor can reset the password, which signs the child out everywhere; nobody can ever read one. Only the mentor the child has **now** may do this.

A child without a phone needs no login: the Admin records the parent's paper consent instead.

## Consent

| State | Effect |
|---|---|
| None | No attendance |
| Granted: by the mentor's tick, or a paper form the Admin checked | Takes part |
| Withdrawn: by the Admin | Login and new attendance stop at once; hidden from others; history kept. Only the Admin can restore it |

Nothing about the parent is stored. No lawyer has reviewed this process ([OQ-07](OPEN-QUESTIONS.md#oq-07)).

## Forgotten passwords

| Who | How |
|---|---|
| Admin, mentor | "Forgot your password?" emails a link: 1 hour, once. Three an hour per address. The answer is always the same |
| Admin, without email | `set-admin` again |
| Child | Asks their mentor |

A new password ends every session. Passwords have 8 characters or more and are stored with Argon2id.
