# Requirements

## Functional

| ID | Requirement | Rules |
|---|---|---|
| FR-01 | The Admin starts a series of shared 40-day cycles that repeat by themselves | BR-01, BR-02, BR-26, BR-50 |
| FR-02 | Mentors and the Admin create participant profiles without a login | BR-16 |
| FR-03 | The system warns of likely duplicate profiles at creation | BR-18 |
| FR-04 | Minor registration stays off until consent is approved; after that, no child takes part without recorded consent | BR-23, BR-52 |
| FR-05 | A participant activates an existing profile | BR-17, BR-18 |
| FR-06 | A participant submits attendance per prayer and sees request status | BR-03, BR-19 |
| FR-07 | A mentor submits attendance for assigned participants | BR-16, BR-20 |
| FR-08 | Mentor entries are official at once; mentors review their participants' own entries; the Admin spot checks and flags | BR-04, BR-30, BR-42 |
| FR-09 | Corrections are started by the Admin and approved through an audited process | BR-22 |
| FR-10 | Qaza is declared, completed and shown separately from on-time prayer | BR-11 to BR-15 |
| FR-11 | A participant sees their own streak, attendance and progress | BR-12, BR-13 |
| FR-12 | The system ranks participants in the confirmed order | BR-08, BR-10 |
| FR-13 | Tied participants share a rank automatically under dense ranking | BR-09 |
| FR-14 | Everyone at a rank receives the same award automatically | BR-21, BR-37 |
| FR-15 | The Admin manages mentors, assignments, cycles and awards | BR-27, BR-28, BR-48 |
| FR-16 | The Admin views the ranking and the audit log | BR-22 |
| FR-17 | Personal data can be exported and erased through a restricted process *(export is recommended)* | BR-25, BR-35 |
| FR-18 | Settings belong to a cycle and never rewrite the past | BR-27, BR-29 |
| FR-19 | Deletion needs two Admin confirmations and archives | BR-34, BR-35 |
| FR-20 | Accounts follow age: participant 7–15, separate personal tracker 16 and over | BR-46, BR-47 |
| FR-21 | A popup congratulates every seven consecutive verified complete days, each once | BR-39 |
| FR-22 | The interface works in Bangla and English | BR-40 |
| FR-23 | No one can set or override ranks or points | BR-33 |
| FR-25 | Qaza must be completed by the end of the following day | BR-15 |
| FR-26 | Admins and mentors can recover a password or authenticator | BR-54 |
| FR-27 | The Admin authorizes, suspends, restores and revokes mentors, and sees their history | BR-55, BR-57 |
| FR-28 | People choose User or Mentor when signing in; the server decides the role | BR-56 |
| FR-24 | Finalized results are protected and stay available | BR-38 |
| FR-25 | Other participants see only neutral codes or approved nicknames | BR-53 |
| FR-26 | Admins and mentors can recover a password or authenticator | BR-54 |

## Non-functional

Numeric targets are recommendations.

| ID | Requirement |
|---|---|
| NFR-01 | Every permission is enforced on the server; hiding a button is not access control |
| NFR-02 | Support 500 participants and 100,000 prayer slots, with peaks after each prayer |
| NFR-03 | 95% of API reads finish within 500 ms at that scale |
| NFR-04 | Works from 320 px wide upward, on low-cost Android phones and slow connections |
| NFR-05 | Meets WCAG 2.2 level AA |
| NFR-06 | Repeating a submission never creates a second record |
| NFR-07 | Every state change and its audit entry succeed or fail together |
| NFR-08 | No personal data in logs, URLs, analytics or the PWA cache |
| NFR-09 | Automated test coverage of at least 80%, and 100% of ranking and streak branches |
| NFR-10 | Backups are encrypted and a restore is rehearsed before launch |
| NFR-11 | Simultaneous edits never silently overwrite one another |
| NFR-12 | Bangla renders correctly on Android, Windows and common mobile browsers |
