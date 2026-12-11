# UI/UX Specification

Audience: children, parents, mentors at a mosque, and one or more Admins. Mostly low-cost Android phones.

## Principles

1. Today's five prayers come first.
2. Encourage, never shame. No red "failed" labels and no comparison with other children.
3. Be honest about uncertainty: pending is shown as pending.
4. Never rely on colour alone.

## Screens

| Role | Screens |
|---|---|
| Public | Choose User or Mentor (small Admin link below), sign in, activate, accept invitation, forgot password, recover, language switcher |
| Participant | One page: streak and counts, day's prayers, Qaza, top three, popup |
| Mentor | Own dashboard, chosen by the server: participants, participant detail, to review, add participant |
| Tracker | Counts and day's prayers |
| Admin | See [ADMIN-DASHBOARD.md](ADMIN-DASHBOARD.md) |

The sketches and labels below are the design target; the app covers their content with simpler wording.

## Participant: Today

```text
+--------------------------------+
| Day 12 of 40  [Bangla|English] |
| Streak 6 days                  |
| 1 day awaiting confirmation    |
+--------------------------------+
| Fajr     [tick]  Verified      |
| Dhuhr    [clock] Pending       |
| Asr      [ + ]   Add           |
| Maghrib          Later today   |
| Isha             Later today   |
+--------------------------------+
| Today   40 days   Requests     |
+--------------------------------+
```

Adding a prayer takes one choice: mosque in congregation, mosque alone, home or elsewhere, or Qaza.

## Status labels

| State | Label | Icon |
|---|---|---|
| Not yet submitted | Not recorded yet | Empty circle |
| Unreported | No report received | Dashed circle |
| Pending | Waiting for review | Clock |
| Verified, mosque point | In mosque congregation | Filled tick |
| Verified, other | Prayed on time | Tick |
| Qaza due | Qaza to complete | Arrow |
| Qaza pending | Qaza waiting for review | Clock |
| Qaza completed | Qaza completed | Tick with Q |
| Rejected | Please check and resubmit | Information |

## Mentor

- Choose a participant, then record the day's prayers. The name stays at the top, to prevent entering it for the wrong child.
- Accept or reject what participants submit; rejecting needs a reason.
- No correction, deletion, settings, ranking, award, code or password controls exist.

## Style

Dawn: deep green and warm paper, with the streak as the large element. Bangla wording needs native review.

## Weekly popup

Specified in [MILESTONES.md](MILESTONES.md).

## Deletion dialogs

Admin only, two steps, specified in [ADMIN-DASHBOARD.md](ADMIN-DASHBOARD.md). Cancel is always the default button.

## Status labels in Bangla

Draft wording for a native speaker to review.

| English | বাংলা |
|---|---|
| Not recorded yet | এখনো রেকর্ড করা হয়নি |
| No report received | কোনো তথ্য পাওয়া যায়নি |
| Waiting for review | যাচাইয়ের অপেক্ষায় |
| In mosque congregation | মসজিদে জামাতে |
| Prayed on time | সময়মতো আদায় |
| Qaza to complete | কাজা বাকি আছে |
| Qaza waiting for review | কাজা যাচাইয়ের অপেক্ষায় |
| Qaza completed | কাজা সম্পন্ন |
| Please check and resubmit | যাচাই করে আবার জমা দিন |

## Responsive layout

| Width | Layout |
|---|---|
| All widths | One centered column, checked at 320, 375, 768 and 1440 px; wide tables scroll inside their own box |

## Accessibility and states

- WCAG 2.2 AA; touch targets at least 44 px; text readable at 200% zoom; full keyboard use.
- Plain words for a young reader, in Bangla and English. Fonts, spacing and text checks are in [LOCALIZATION.md](LOCALIZATION.md).
- Every screen has loading, empty, error and offline states.
- Sign out is always visible, as phones are often shared.
