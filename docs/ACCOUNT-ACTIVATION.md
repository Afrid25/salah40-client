# Accounts and Activation

Implements [BR-16](BUSINESS-RULES.md#br-16) to [BR-18](BUSINESS-RULES.md#br-18), [BR-32](BUSINESS-RULES.md#br-32), [BR-46](BUSINESS-RULES.md#br-46) to [BR-48](BUSINESS-RULES.md#br-48) and [BR-51](BUSINESS-RULES.md#br-51).

## Who gets which account

| Age | Account | Campaign |
|---|---|---|
| Under 7 | None | No |
| 7–15 | Participant | Yes |
| 16–17 | Personal tracker, temporary decision | No |
| 18 or over | Personal tracker | No |

Age is taken on the cycle's first day ([OQ-43](OPEN-QUESTIONS.md#oq-43)).

## Signing in

```mermaid
flowchart TD
  A["Who is signing in?"] -- User --> U["Search participants and trackers only"]
  A -- Mentor --> M["Search mentors only"]
  A -- "Admin link" --> D["Search Admins only"]
  U --> P{"Password correct, account active, not locked?"}
  M --> P
  D --> P
  P -- No --> X["One message for every cause"]
  P -- Yes --> R{"Is the account a mentor's?"}
  R -- No --> S["Session, with the role stored on the server"]
  R -- Yes --> V{"Email verified AND Admin authorization active?"}
  V -- No --> X
  V -- Yes --> S
  S --> F["Second factor where required"]
  F --> H["That role's dashboard"]
```

| | |
|---|---|
| Trigger | Someone chooses an account type and signs in |
| Actors | Participant, tracker, mentor, Admin |
| Preconditions | An active account of that type |
| Success | Session and the dashboard of the **stored** role |
| Failure | Wrong details, wrong type, unverified, unauthorized, suspended, revoked or locked: all look the same |
| Authorization | Rechecked on every request, so a mentor's access ends at once |
| Database changes | `sessions`, `users` (failed attempts) |
| Audit | `SIGN_IN_FAILED`, `SIGN_IN_LOCKED`, `SIGN_IN_REFUSED` |
| Edge cases | EC-91 to EC-93 |

One email may hold both a User and a Mentor account. They have separate passwords, sessions and roles. So someone registering with a mentor's email can neither become a mentor nor stop the Admin authorizing the real one.

## Mentor authorization

Two separate checks, stored separately:

| Check | Meaning | Stored in |
|---|---|---|
| Authorization | The Admin approved this email | `mentorauthorizations.status` |
| Verification | The person controls this email | `users.emailVerifiedAt` |

```mermaid
stateDiagram-v2
  [*] --> AUTHORIZED: Admin adds the email
  AUTHORIZED --> SUSPENDED: suspend
  SUSPENDED --> AUTHORIZED: restore
  AUTHORIZED --> REVOKED: revoke, with a reason
  SUSPENDED --> REVOKED: revoke, with a reason
  REVOKED --> AUTHORIZED: Admin adds the email again, new invitation
```

The invitation is separate: **pending** (24 hours), **expired**, or **accepted**.

| | |
|---|---|
| Trigger | Admin adds, suspends, restores or revokes |
| Actor | Admin; then the mentor, who opens the link and sets a password and authenticator |
| Preconditions | Admin signed in with second factor; email not already a mentor's or Admin's |
| Success | Mentor may work, or access ends at once |
| Failure | Link wrong, expired, used or cancelled: one identical error |
| Authorization | Admin only |
| Database changes | `mentorauthorizations`, `users`, `onetimecodes`, `sessions` |
| Audit | `MENTOR_AUTHORIZED`, `MENTOR_INVITE_RESENT`, `EMAIL_VERIFIED`, `ACCOUNT_SUSPENDED`, `ACCOUNT_REINSTATED`, `MENTOR_REVOKED`, `MENTOR_REAUTHORIZED` |
| Edge cases | EC-66 to EC-68, EC-92, EC-94, EC-95 |

- Verification does not prove who someone is; the Admin's authorization establishes trust.
- The link's token follows a `#`, so it never reaches server logs.
- Revoking leaves children without a working mentor. The dashboard shows how many, and the Admin moves them with **Change mentor**.
- Someone authorized again must verify again and choose a new password, but keeps their existing authenticator and history.

## Creating and activating a participant

A **profile** (the person and their history) and a **login** are separate. Activation adds a login to an existing profile, so history never moves and cannot be duplicated.

```mermaid
sequenceDiagram
  actor M as Mentor
  actor A as Admin
  participant S as Salah40
  actor P as Participant
  M->>S: Name and birth date
  S->>S: Check age 7 to 15; create profile; assign this mentor
  A->>S: Record consent
  M->>S: Record attendance (no login needed)
  A->>S: Request activation code
  S-->>A: Code, shown once
  A->>P: Code delivered (OQ-44)
  P->>S: Participant code, activation code, own password
  S->>S: In one transaction: use up code, link login, audit
  S-->>P: Signed in with existing history
```

| | |
|---|---|
| Trigger | A mentor or Admin adds a child |
| Preconditions | Cycle not ended; age 7–15; minor registration switched on ([OQ-07](OPEN-QUESTIONS.md#oq-07)); consent recorded before attendance or a code |
| Success | Profile enrolled; later, login linked to the same profile |
| Failure | Wrong age, closed cycle, registration off, wrong or expired code |
| Authorization | Codes are issued by the Admin only; mentors never see codes or passwords |
| Database changes | `participants`, `enrollments`, `onetimecodes`, `users` |
| Audit | `PARTICIPANT_CREATED`, `POSSIBLE_DUPLICATE`, `ACTIVATION_CODE_ISSUED`, `PARTICIPANT_ACTIVATED` |
| Edge cases | EC-35 to EC-41 |

## Proposed consent workflow

> **Built, switched off, and awaiting approval ([OQ-07](OPEN-QUESTIONS.md#oq-07)).** A signed paper form is a proposal. It has not been reviewed legally, and mentor authorization is never consent.

```mermaid
flowchart TD
  A["Mentor or Admin adds a child"] --> B["NONE: cannot take part"]
  B --> C["Guardian signs the approved form"]
  C --> D{"Admin checks the form"}
  D -- "Not satisfied" --> B
  D -- Satisfied --> E["GRANTED: attendance and login allowed"]
  E --> F["Guardian withdraws"]
  F --> G["WITHDRAWN: login and new attendance stop at once; hidden from others; history kept"]
  G -- "New form" --> D
```

| | |
|---|---|
| Trigger | A guardian gives or withdraws consent |
| Actor | Admin only |
| Preconditions | Form checked; its date not in the future |
| Success | Status, date, method and Admin saved |
| Failure | Already in that state; child archived |
| Authorization | Mentors and children are refused |
| Database changes | `participants`, `consentrecords`; on withdrawal also `users`, `sessions`, `onetimecodes` |
| Audit | `CONSENT_GRANTED`, `CONSENT_WITHDRAWN` |
| Edge cases | EC-85 to EC-87 |

No guardian name, contact or signature is stored. **Known limit:** the child's name and birth date are entered before consent is recorded.

## Account recovery

```mermaid
flowchart TD
  A{"What was lost?"} -- Password --> B["Emailed link, valid 1 hour, used once"]
  B --> C["New password; everyone signed out"]
  C --> D["Sign in with the second factor, as always"]
  A -- "Changing phones" --> E["Password and a current or recovery code"]
  A -- "Phone and recovery codes" --> F{"Who?"}
  F -- Mentor --> G["Admin checks identity in person, gives a reason and their own fresh code"]
  F -- Admin --> H["Someone with server access runs recover-admin"]
  G --> I["Link, valid 24 hours, plus the current password"]
  H --> I
  E --> J["Set up the new authenticator within 30 minutes"]
  I --> J
  J --> K["New authenticator and recovery codes; all other sessions end"]
  A -- "Child's password" --> L["Admin issues a new code"]
```

| | |
|---|---|
| Trigger | A lost password or phone |
| Actors | Admin, mentor; the Admin for a child |
| Preconditions | Active account |
| Success | Access restored with a second factor still in place |
| Failure | Wrong, used or expired link; wrong password; locked or suspended account |
| Authorization | Nobody, including an Admin, can see or set another person's password or authenticator |
| Database changes | `users`, `sessions`, `onetimecodes` |
| Audit | `PASSWORD_RESET_REQUESTED`, `PASSWORD_RESET`, `MFA_REPLACE_STARTED`, `MFA_RECOVERY_APPROVED`, `MFA_RECOVERY_STARTED`, `MFA_REPLACED`, `RECOVERY_CODE_USED` |
| Edge cases | EC-88 to EC-90 |

- The old authenticator keeps protecting the account until the new one is proven, so a half-finished recovery opens no gap.
- "Forgot password" answers the same for every address, and a reset does not lift a lock.
- The account owner is emailed when a password or authenticator changes.
- **Remaining risk:** someone who controls a mentor's email, knows or resets the password, **and** convinces the Admin in person could take over. The in-person check is the safeguard.

## Security

- Codes are random, single-use, stored as hashes, and expire after 24 hours. Five wrong tries end one. A new code replaces the old.
- Recovery uses the same code process. It changes the password of the **same** login and ends its sessions.
- Five wrong passwords lock an account for 15 minutes.
- An authenticator code works once. Eight recovery codes are given, each usable once.

**Not built yet:** recovery for personal trackers ([OQ-45](OPEN-QUESTIONS.md#oq-45)), editing birth dates, merging duplicates.
