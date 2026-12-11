# Weekly Completion Milestone

Implements [BR-39](BUSINESS-RULES.md#br-39).

> **Built.** A qualifying day currently means all five prayers verified, on time, at the mosque. Home prayers ([OQ-02](OPEN-QUESTIONS.md#oq-02)) and Qaza ([OQ-16](OPEN-QUESTIONS.md#oq-16)) may change that.

## Message

**বাংলা:** অভিনন্দন! আপনি টানা ৭ দিন আপনার সকল নির্ধারিত দায়িত্ব সফলভাবে সম্পন্ন করেছেন। আপনার ধারাবাহিকতা বজায় রাখুন!

**English:** Congratulations! You have successfully completed all your required duties for 7 consecutive days. Keep up the great consistency!

The app shows a shorter draft for now, "MashaAllah! 7 days in a row!", so the number can change. Both wordings need review.

## Recurrence

| Consecutive qualifying days | Popup |
|---|---|
| 7 | First |
| 14 | Second |
| 21 | Third |
| 28, 35 | Fourth, fifth |

If the run breaks, counting starts again and the next seven days earn another popup. A 40-day event allows five at most.

## Workflow

```mermaid
flowchart TD
  A["Attendance verified"] --> B["System evaluates the day"]
  B --> C{"Seven consecutive days all complete?"}
  C -- No --> N["No milestone"]
  C -- Yes --> D{"Any of these days already in an earned milestone?"}
  D -- Yes --> N
  D -- No --> E["Milestone saved as EARNED"]
  E --> F["Participant next opens the app"]
  F --> G{"Already shown?"}
  G -- Yes --> N2["No popup"]
  G -- No --> H["Popup in the selected language"]
  H --> I["Dismissed; marked shown on the server"]
```

## Rules

- All seven dates must be consecutive campaign days and complete from verified data. Submitted or pending data never counts.
- **The streak number must not be used as the trigger.** A streak steps over unresolved days, so "streak 7" may include an unverified day.
- Shown once. The record is on the server, so a new phone or reinstall does not repeat it.
- Milestones are for encouragement. They never affect ranking or awards.
- No day counts toward two milestones. This stops late verification of an old day from producing extra popups. *Recommended detail.*

## Edge cases

| Case | Behavior |
|---|---|
| A day in the middle is pending | No popup yet; it appears once the day is verified |
| A day is unreported, missed or incomplete | No popup for a run containing it |
| Late joiner | Days count from enrollment; a run needs seven days from then |
| Qaza completed | Open: OQ-16 |
| Earned, then a correction makes a day incomplete | Marked `REVOKED`, no negative message; not shown if still unseen |
| Day becomes complete again after that | The milestone is restored; the popup is not repeated |
| Verified after the event ends | Still shown once, until the event is archived |
| Fewer than seven days left | No milestone |
| Participant has no login | Saved; shown after activation |
| Two phones open | Either may show it; dismissing one marks both |

## Popup design

- A dialog that fits 320 px screens and is centered on desktop.
- Labelled close button, `Esc` and focus returned afterwards; announced to screen readers; no motion if the device asks for less.
- It never covers a half-completed form; it waits.
