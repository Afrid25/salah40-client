# Auth Migration Plan: custom auth → BetterAuth (2026-12-11)

> **Historical record.** The plan was carried out, and email sign-in was added to it. How signing in works now: [ACCOUNT-ACTIVATION.md](ACCOUNT-ACTIVATION.md).

`S/` = salah40-server, `C/` = salah40-client. **[T]** = tested in a throwaway script against the installed BetterAuth with an in-memory DB. **[S]** = read in the installed source or the official docs. **[E]** = estimate. Not tested yet: the real Google redirect, Atlas, and the MongoDB adapter.

**In short:** run BetterAuth inside Express, with one account per email. Admin and Mentor accounts are created *before* their first Google sign-in, so unknown Google accounts are refused and leave nothing in the database. Every request re-checks access in MongoDB.

## 1. Dependencies
| Item | Finding |
|---|---|
| better-auth | **1.7.30, in `C/package.json` only** (uncommitted). It belongs in `S/`. Also keep it in `C/` for the browser client, at the **same exact version** |
| MongoDB adapter | `@better-auth/mongo-adapter` 1.7.30 comes with better-auth; import from `better-auth/adapters/mongodb` |
| `mongodb` driver | Missing in `C/` (the adapter can't run there). `S/` has 7.9.1 through Mongoose, which fits (`^6 \|\| ^7`). **Reuse Mongoose's connection; don't install a second driver**, or ObjectIds stop matching |
| Node / Express | Node 24 and ESM are fine. Express 5 syntax: `app.all('/api/auth/*splat', toNodeHandler(auth))`, **before** `express.json()` |

Specific to this version:
- **Transactions:** pass `{ client }` to the adapter (Atlas supports them). BetterAuth can't join our `inTx` transactions, and may run `before` hooks twice, so hooks must be safe to repeat [S].
- **Linking:** Google only links to an existing account if both sides' emails are verified [T]. `signup disabled` is returned for unknown emails [T].
- **`emailAndPassword` sign-in and sign-up stay reachable** unless listed in `disabledPaths`; listing them gives 404 [T]. Otherwise a child's hidden email would bypass the username lockout.
- **Rate limit:** in production, 3 sign-ins per 10 s per IP [S]. Children sharing mosque Wi-Fi would hit this; raise it with `customRules`.
- **Don't use the `admin` plugin.** A Mentor allowed to set passwords could set *anyone's*, including the Admin's [S]. Use our own scoped routes.
- **Leave `cookieCache` off**: it delays revocation [S]. Avoid `user.validateUserInfo`: it breaks creating users from our own code [S].

## 2. Where to run it: **(a) Express**
| | (a) Express, recommended | (b) Next.js |
|---|---|---|
| Cookies | Browser → `localhost:3000/api/auth` → existing proxy → Express. First-party; no proxy change | First-party, but Express must also decode them |
| Per-request checks | Same process and DB as `allow()` | Express must call Next or share the secret |
| Revocation | One transaction: registry + sessions + audit | Split across two apps |
| Deployment | Secrets and DB in one place | Both apps need DB and secrets |

- **Cookies:** must become `SameSite=Lax` (now `Strict`) so the session survives Google's redirect. `httpOnly`; `Secure` on https.
- **CSRF:** BetterAuth checks `Origin` on its own routes only [T]. For ours, replace the `x-csrf-token` header with: every non-GET needs `Origin === APP_ORIGIN`, plus JSON bodies.
- **Every request:** `auth.api.getSession()` → load our User → `mayUse(user, session)` → `allow(role)`.
- **Session length:** fixed, not sliding (`disableSessionRefresh`): Admin 12 h, Mentor 7 d, child 14 d, as today.
- **Deployment:** keep the Next proxy so there is one origin. The proxy passes on a caller-supplied `X-Forwarded-For`, so IP limits can be dodged: **keep the per-account lockout** (5 tries, 15 min), rebuilt as hooks on `/sign-in/username`.

## 3. Identity model: one account, one role
| | BetterAuth `user` | Signs in with | Created by |
|---|---|---|---|
| Admin | real email, `role=ADMIN` | Google | `npm run set-admin -- <email> "<name>"` |
| Mentor | real email, `role=MENTOR` | Google | Admin authorizes the email |
| Child | `username` + hidden `<random>@child.salah40.invalid`, `role=PARTICIPANT` | username + password | Their Mentor |

- `role` and `status` are `additionalFields` with `input: false`. Sending a role is ignored or refused [T]. `language`, `participantId` etc. stay in our Mongoose schema.
- Mongoose `User` and `Session` point at BetterAuth's `user` and `session` collections; add `Account`. All `mentorId`/`userId` references, transactions and `populate` keep working.
- **Participant is unchanged:** still the child's profile, linked by `userId`. The username must not be the child's full name.
- **Impact:** `email` is unique, so one email can no longer be both User and Mentor. This affects only Trackers (switched off); children have no real email. `loginId+role` goes away.
- Passwords stay argon2 (`emailAndPassword.password.hash/verify`), minimum 8.
- BetterAuth and `inTx` are separate, so: create user + password → link Participant in `inTx` → on failure, delete the new user.

## 4. Mentor gate
1. **Authorize:** `POST /admin/mentors` creates the `MentorAuthorization` (AUTHORIZED) and a Mentor user with `emailVerified: true`. That is safe: they have no password, and Google must verify the email.
2. **Sign-in:** Google has `disableSignUp: true`. The `session.create.before` hook requires an active user and, for a Mentor, an AUTHORIZED row for that user and email. Refusals are audited. [T]
3. **Every request:** `mayUse()` repeats the check against MongoDB, so a session that slips in during a revoke still gets 401.

| Action | Registry | Sessions | Next request |
|---|---|---|---|
| Suspend / Revoke | SUSPENDED / REVOKED | Deleted in the same transaction | 401 |
| Restore (from suspended) | AUTHORIZED | None left | Must sign in again |
| **Re-authorize (from revoked)** | AUTHORIZED, new `authorizedAt` + `MENTOR_REAUTHORIZED` audit entry | Deleted again; any session older than `authorizedAt` is refused | Fresh Google sign-in; same user, so children and history remain |

**Admin separation:** `/admin/login` sends `additionalData: { portal: 'admin' }`; the hook refuses an Admin elsewhere and a Mentor there. This is tidiness, not security (the browser sends it); the real protection is the stored role. Not linking the page doesn't make it secret.

**Child passwords:** new `POST /enrollments/:id/login` (create) and `/login/password` (reset), limited by `enrollmentInScope` to the **current** Mentor. The child must not be archived. **Consent (Q3):** the create form has a required tick, "guardian's consent taken"; without it the server refuses. In one transaction the tick sets `consentStatus: GRANTED`, saves a `ConsentRecord` (`method: MENTOR_CONFIRMED`, `recordedBy` = the Mentor) and is audited. This replaces the Admin's consent step. A Mentor can't re-grant consent the Admin has withdrawn. Until the login exists the child has no consent, so attendance is refused, as today. Reset ends the child's sessions [T], clears the lockout and is audited. No route ever returns a password.

## 5. Removal list
**Delete**
- `S/scripts/{create-admin,recover-admin}.js` (replaced by `set-admin.js`), `S/src/mailer.js` (only auth used it)
- `C/src/app/{accept-invite,activate,forgot-password,recover,reset-password}/`, `C/src/components/recovery.jsx`
- Packages: `S/` cookie-parser, nodemailer, otpauth; `C/` otpauth

**Rewrite**
- `S/src/services/auth.js` (all of it), `S/src/routes/auth.js` (→ `me.js`: `/api/me`, `/me/language`), new `S/src/auth.js`
- `S/src/models/index.js`: delete `OneTimeCode`; replace `Session`; trim `User` (password, TOTP, recovery fields)
- `S/src/middleware/index.js` (`loadSession`, `csrf`, `allow`); `S/src/routes/http.js` (cookie helpers); `S/src/crypto.js` (keep argon2 and `readableCode`)
- `S/src/services/{mentors,participants,deletion}.js`; `S/src/routes/{admin,campaign,schemas}.js` (drop invite, code, mfa-recovery); `S/src/{app,config,server}.js`; `S/scripts/e2e-server.js`
- `C/src/components/auth.jsx`, plus parts of `mentors`, `consent` (RecoveryDialog and the Admin's grant-consent form), `admin` (activation code), `people` (child login) and `shell.jsx`; `C/src/app/page.jsx`; `C/src/lib/{api,i18n}.js`; new `C/src/app/admin/login/page.jsx`
- Tests: `S/test/{helpers,api,mentors,safeguards}.test.js` files, `C/e2e/campaign.spec.js`. Docs: ACCOUNT-ACTIVATION and nine or so others [E]

## 6. Environment
**All your variables are currently in `C/.env`; they should move to `S/.env`, which doesn't exist yet.**
| Folder | Variables |
|---|---|
| `S/.env` | `MONGODB_URI` (your BetterAuth DB URL, **with `/salah40` added**), `APP_ORIGIN` and `BETTER_AUTH_URL` (both `http://localhost:3000`), `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| `C/.env` | `API_URL` only. Remove the secrets. (`.env` is gitignored and not committed.) |
| Dropped | `BETTER_AUTH_DB_URL`, `ENCRYPTION_KEY`, `SMTP_URL`, `MAIL_FROM`; `TRACKER_REGISTRATION_ENABLED` |

- **DB name: none.** The URL (MongoDB Atlas) names no database, so MongoDB would use **`test`**. The path must be `/salah40`, before any `?`.
- **Google Cloud Console**, OAuth client type "Web application":
  - Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
  - Authorized JavaScript origin: `http://localhost:3000`
  - While the consent screen is in "Testing", add every Admin and Mentor Gmail under **Test users**.

## 7. Tests (170: unit 39, api 64, safeguards 39, mentors 28; all pass today)
- **39 unaffected** (unit). The **other 131 all break at first**, because `helpers.js` signs in through the old session code.
- Of those [E]: ~70 pass again once `helpers.js` is fixed, ~35 need rewriting, ~25 are deleted (TOTP, invitations, activation codes, staff password reset, dual accounts, trackers).
- Google in tests: the real flow with a fake `verifyIdToken`/`getUserInfo` [T]. In production set `disableIdTokenSignIn: true`.

New tests:
1. **Login per role:** Admin, Mentor and child each succeed; wrong portal refused; sign-in by a child's hidden email gives 404
2. **Unauthorized Google:** unknown, unverified and suspended emails refused, with **no** user or session saved
3. **Revoked mentor:** next request 401 on every Mentor route; revoke during sign-in; re-authorize needs a fresh sign-in, old cookie dead, history intact
4. **Role manipulation:** role sent in sign-in, sign-up, update-user and child creation; child and Mentor refused on Admin routes
5. **Child login:** refused without the consent tick; the tick is stored and audited; password reset kills old password and sessions; the Admin and children are refused; since 2026-12-12 any active Mentor may act ([BR-58](BUSINESS-RULES.md#br-58))d; never in a response or the audit log; consent withdrawal blocks sign-in
6. **Safety:** wrong `Origin` refused; lockout after 5 tries; `set-admin` refuses a Mentor's email

## 8. Implementation order (server and client both run after each)
| # | Commit | Check |
|---|---|---|
| 0 | `git init` in `S/` (**it has no git**) and commit; commit `C/` as is | Clean status |
| 1 | `S/.env` set up; temporary `ENCRYPTION_KEY` until #7 | API starts; `/api/health` OK |
| 2 | Move old auth to `/api/legacy-auth` and `/api/me`, freeing `/api/auth` | 170 pass |
| 3 | Add BetterAuth to `S/`, mounted but not yet used by the app | 170 + `/api/auth/ok` |
| 4 | `set-admin` script, sign-in gate, child-login service, with tests; not wired in | Suite passes |
| 5 | **Switch over:** middleware, models, `helpers.js`, sign-in and `/admin/login` screens. The one big commit, because two live user stores is riskier | Suite passes; **you** sign in as Admin and Mentor |
| 6 | Child login and reset: routes + Mentor screen | Full flow by hand |
| 7 | Delete everything in section 5; drop unused packages and env vars | Suite passes; client builds |
| 8 | Rewrite the browser test; update docs; security review | e2e passes |

Between 5 and 6 a Mentor can't yet give a child a login; there are no real users, so nothing is lost.

## 9. Risks
- **Losing the Gmail = losing the account.** For the Admin, recovery is re-running `set-admin` with another email, so protect server access.
- **Google account recovery is now staff's only protection** (Q1), so turn on 2-Step Verification.
- **Shared phones:** Google stays signed in. `prompt: 'select_account'` makes it ask which account; signing out of Salah40 doesn't sign out of Google.
- **A Mentor could sign in as a child**, since they set the password. Resets are audited, and Mentors can already record prayers directly.

## 10. Owner decisions (final)
1. **TOTP dropped** for Admin and Mentor. The Admin protects their Gmail with Google 2-Step Verification.
2. **Tracker (16+) accounts dropped** for now.
3. **Consent kept, simplified:** the Mentor ticks "guardian's consent taken" when creating a child's login. Stored and audited; no separate Admin step (section 4). `MINOR_REGISTRATION_ENABLED=true`.
4. **The Mentor sets the child's password.** Never shown again; no forced change at first sign-in.
