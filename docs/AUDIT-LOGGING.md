# Audit Logging

As built in `salah40-server/src/services/audit.js`.

| Field | Meaning |
|---|---|
| `createdAt` | UTC time |
| `actorId`, `actorRole` | Who, or `SYSTEM` |
| `action`, `outcome` | What; `OK` or `REFUSED` |
| `cycleId`, `targetId` | What was affected |
| `reason` | Typed reason, where required |
| `details` | Codes and before/after values |

| Area | Actions |
|---|---|
| Accounts | `ADMIN_SET`, `MENTOR_AUTHORIZED`, `MENTOR_REAUTHORIZED`, `MENTOR_REVOKED`, `ACCOUNT_SUSPENDED`, `ACCOUNT_REINSTATED`, `CHILD_LOGIN_CREATED` |
| Passwords | `MENTOR_WELCOMED`, `MENTOR_RESET_SENT`, `PASSWORD_RESET`, `PASSWORD_CHANGED`, `CHILD_PASSWORD_RESET` |
| Consent and privacy | `CONSENT_GRANTED`, `CONSENT_WITHDRAWN`, `PUBLIC_NAME_SET`, `PUBLIC_NAME_CLEARED`, `PARTICIPANT_RENAMED` |
| Participants | `PARTICIPANT_CREATED`, `POSSIBLE_DUPLICATE`, `PARTICIPANT_ENROLLED`, `MENTOR_REASSIGNED` (older entries only; reassigning ended 2026-12-12) |
| Attendance | `ATTENDANCE_SUBMITTED`, `ATTENDANCE_RECORDED`, `ATTENDANCE_ACCEPTED`, `ATTENDANCE_REJECTED`, `QAZA_COMPLETION_SUBMITTED`, `QAZA_COMPLETION_ACCEPTED`, `QAZA_COMPLETION_REJECTED` |
| Oversight | `SPOT_CHECK_VIEWED`, `RECORD_FLAGGED`, `REVIEW_DECIDED`, `RECORD_CORRECTED`, `HISTORY_VIEWED` |
| Cycles | `SERIES_CREATED`, `CYCLE_STARTED`, `NEXT_CYCLE_PAUSED`, `NEXT_CYCLE_RESUMED`, `AWARDS_CHANGED`, `CYCLE_FINALIZED`, `RESULTS_EXPORTED` |
| Deletion | `DELETION_OPENED`, `DELETION_ACKNOWLEDGED`, `DELETION_EXECUTED`, `PARTICIPANT_RESTORED` |
| Access | `SIGN_IN_LOCKED`, `SIGN_IN_REFUSED`, `ACCESS_REFUSED` |

## Rules

1. Attendance, account, correction, finalizing and deletion entries are saved in the same transaction as the change. Some simple Admin actions write theirs just afterwards.
2. The API offers no way to edit or delete entries. Before launch, the production database user should also be denied both.
3. Only the Admin can read them.
4. Never recorded: passwords, codes, names or email addresses. A typed reason might contain a name, so people should be told not to.
5. Entries are **pseudonymous, not anonymous**: IDs can be linked to a profile while it exists ([OQ-13](OPEN-QUESTIONS.md#oq-13)).
6. `npm run reset-data`, for test data, clears the log too.
7. Milestones and refused out-of-scope reads (`404`) are not logged yet.
