# Project Overview and Scope

**Application:** Salah40
**Campaign:** Rizazul Fazar Campaign
**Phase:** In development. Built features and gaps are listed in the [README](../README.md).

## Purpose

Salah40 records the five daily prayers of campaign participants over a shared 40-day campaign, verifies them, and automatically produces a fair ranking that decides rewards. All campaign participants are children aged 7–15, so privacy is a core requirement.

## Confirmed facts

| Item | Value |
|---|---|
| Duration | Repeating 40-day cycles with shared dates |
| Expected scale | About 500 participants |
| Roles | Participant (7–15), personal tracker (16+), mentor, Admin |
| Languages | Bangla and English |
| Time zone | Bangladesh |
| Client | Next.js responsive web application and installable PWA |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |

Start and end dates are open: [OQ-10](OPEN-QUESTIONS.md#oq-10).

## In scope

- Participant profiles, including people without smartphones, and later account activation
- Mentor authorization by email
- Repeating cycles
- Separate personal trackers
- Weekly completion popup
- Trusted mentor attendance, Admin spot checks and auditable corrections
- Qaza tracking and streaks
- Automatic ranking and awards
- Admin dashboard, audit log, two-step deletion

## Out of scope for the first release

These are recommendations, not confirmed exclusions.

- Native mobile applications
- Payments or prize delivery
- GPS tracking, photo or video evidence
- Chat or social features
- Public leaderboard ([OQ-18](OPEN-QUESTIONS.md#oq-18))
- Push notifications and offline submission ([OQ-23](OPEN-QUESTIONS.md#oq-23))

## Glossary

| Term | Meaning in these documents |
|---|---|
| Campaign day | One of 40 calendar dates, numbered 1–40, in the campaign time zone |
| Slot | One prayer for one participant on one campaign day. There are 200 slots per participant |
| Attendance request | A submission; a participant's waits for their mentor |
| Verified | Submitted or accepted by the mentor |
| Mosque point | A slot that satisfies [BR-05](BUSINESS-RULES.md#br-05) |
| Five-prayer mosque day | A campaign day on which all five slots are mosque points |
| Qaza | A prayer made up after its time, always recorded separately from an on-time prayer |
| Series, cycle | The repeating campaign; one 40-day run of it, also called an event |
| Personal tracker | A private account for ages 16 and over, outside the campaign |
| Dense ranking | Tied people share a rank and the next number is not skipped |
| Archive | Hidden from normal screens but kept |
| Duties Track | The five daily obligatory prayers |
| Unreported | Nothing submitted; not missed and not Qaza |
| Project Owner | The person who approves business policy; not an application role |
| Activation | Linking login credentials to a participant profile that already exists |
