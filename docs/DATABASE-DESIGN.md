# Database Design

MongoDB with Mongoose, **as built** in `salah40-server/src/models/index.js`. Needs a replica set, for transactions.

## ERD

```mermaid
erDiagram
  USERS |o--o| PARTICIPANTS : "logs in as"
  USERS ||--o{ SESSIONS : has
  USERS ||--o| MENTOR_AUTHORIZATIONS : "allowed to mentor by"
  USERS ||--o{ ONE_TIME_CODES : "invited by"
  PARTICIPANTS ||--o{ ONE_TIME_CODES : "activated by"
  PARTICIPANTS ||--o{ CONSENT_RECORDS : "covered by"
  SERIES ||--|{ CYCLES : "runs as"
  CYCLES ||--o{ ENROLLMENTS : includes
  PARTICIPANTS ||--o{ ENROLLMENTS : joins
  USERS ||--o{ ENROLLMENTS : mentors
  ENROLLMENTS ||--o{ ATTENDANCE_REQUESTS : receives
  ENROLLMENTS ||--o{ PRAYER_RECORDS : has
  ATTENDANCE_REQUESTS ||--o| PRAYER_RECORDS : "verified as"
  ENROLLMENTS ||--o{ QAZA_RECORDS : owes
  ENROLLMENTS ||--o{ MILESTONES : earns
  PRAYER_RECORDS ||--o{ REVIEWS : "checked in"
  CYCLES ||--o| RANKING_SNAPSHOTS : "finalized as"
  USERS ||--o{ PERSONAL_PRAYERS : "tracks, outside the campaign"
  USERS ||--o{ DELETION_REQUESTS : makes
  USERS |o--o{ AUDIT_LOGS : acts
```

## Collections

| Collection | Main fields |
|---|---|
| `users` | `role` (ADMIN, MENTOR, PARTICIPANT, TRACKER), `loginId`, `name`, `passwordHash`, `status` (INVITED, ACTIVE, SUSPENDED), `emailVerifiedAt`, `language`, `totpSecret` (encrypted), `recoveryHashes`, `failedLogins`, `lockedUntil`, `participantId`, `birthDate` (trackers) |
| `mentorAuthorizations` | `userId`, `email`, `status` (AUTHORIZED, SUSPENDED, REVOKED), `authorizedBy`, `authorizedAt`, `inviteExpiresAt`. The Mentor registry |
| `sessions` | `userId`, `tokenHash`, `csrf`, `mfa`, `recovering`, `pendingTotpSecret` (encrypted), `expiresAt` |
| `oneTimeCodes` | `purpose` (INVITE, ACTIVATE, PASSWORD_RESET, MFA_RECOVERY), `userId` or `participantId`, `codeHash`, `attempts`, `usedAt`, `expiresAt` |
| `participants` | `code` (a login name), `displayName`, `birthDate`, `publicCode`, `publicName`, `consentStatus` (NONE, GRANTED, WITHDRAWN), `createdBy`, `userId`, `archivedAt` |
| `consentRecords` | `participantId`, `status`, `method`, `consentDate`, `reason`, `recordedBy`. Never edited; nothing about the guardian |
| `series` | `name`, `timeZone`, `pauseNext` |
| `cycles` | `seriesId`, `number`, `startDate`, `endDate`, `awards`, `finalizedAt` |
| `enrollments` | `participantId`, `cycleId`, `mentorId`, `enrolledOn`, `closedAt` |
| `attendanceRequests` | `enrollmentId`, `date`, `prayer`, `kind` (ON_TIME, QAZA), `location`, `congregation`, `source`, `submittedBy`, `submittedOn`, `late`, `requestKey`, `status` (PENDING, ACCEPTED, REJECTED), `reviewedBy`, `reason` |
| `prayerRecords` | `enrollmentId`, `date`, `prayer`, `kind`, `location`, `congregation`, `verification` (VERIFIED, VOIDED), `source`, `submittedBy`, `verifiedBy`, `submittedOn`, `late`, `requestId`, `history` |
| `qazaRecords` | `enrollmentId`, `originalDate`, `prayer`, `status` (DUE, COMPLETION_PENDING, COMPLETED, VOIDED), `completedOn`, `submittedOn`, `submittedBy`, `verifiedBy` |
| `milestones` | `enrollmentId`, `firstDate`, `lastDate`, `runLength`, `status` (EARNED, REVOKED), `shownAt` |
| `reviews` | `recordId`, `cycleId`, `kind`, `status`, `flagReason`, `outcome`, `decisionReason`, `decidedBy` |
| `rankingSnapshots` | `cycleId`, `rulesVersion`, `entries` |
| `personalPrayers` | `userId`, `date`, `prayer`, `location`, `congregation`. No link to any campaign collection |
| `deletionRequests` | `adminId`, `targetId`, `targetVersion`, `state`, `expiresAt` |
| `auditLogs` | See [AUDIT-LOGGING.md](AUDIT-LOGGING.md) |

## Constraints

| Collection | Unique | Protects |
|---|---|---|
| `users` | `loginId` + `role` | One account per email or code in each role |
| `mentorAuthorizations` | `userId`; `email` | One authorization per mentor |
| `participants` | `code`; `publicCode`; `userId` where set | One login per profile |
| `cycles` | `seriesId` + `number` | A cycle never starts twice |
| `enrollments` | `participantId` + `cycleId` | One enrollment per cycle |
| `prayerRecords` | `enrollmentId` + `date` + `prayer` | A prayer counts once |
| `attendanceRequests` | Same, where pending; and `submittedBy` + `requestKey` | One open request; repeats saved once |
| `qazaRecords` | `enrollmentId` + `originalDate` + `prayer` | One Qaza per prayer |
| `milestones` | `enrollmentId` + `firstDate` | Never shown twice |
| `rankingSnapshots` | `cycleId` | Results cannot be replaced |

Every attendance write also touches its enrollment, and finalizing closes every enrollment. The two therefore conflict, so an entry is either counted or refused.

Audit entries for changes are written in the same transaction where the change spans several records; some simple Admin actions write theirs immediately afterwards.

## Ranking

Only records that are verified, on time, at the mosque and in congregation are counted. Results sort by `onTimeMosqueCount`, `fiveMosqueDays`, then `fajrIshaMosqueCount`:

<!-- ranking-order:start -->
1. Higher number of verified on-time mosque-congregation prayers (maximum 200).
2. If equal, higher number of days with all five prayers performed in mosque congregation.
3. If equal, higher verified Fajr + Isha mosque-congregation count (maximum 80).
4. If all are equal, the participants share the same rank, using dense ranking. No one chooses between them.
<!-- ranking-order:end -->

Only these fields may decide rank. Adding an ID or date would silently break ties.

## Size

About 500 participants × 200 prayers is 100,000 prayer records per cycle. Lists are paged; images are never stored; expired codes and sessions delete themselves. Retention is [OQ-13](OPEN-QUESTIONS.md#oq-13).
