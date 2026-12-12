# UI/UX Specification

Audience: children, parents, mentors at a mosque, and an Admin. Mostly low-cost Android phones.

## Principles

1. Today's five prayers come first.
2. Encourage, never shame. A prayer nobody reported is an empty circle, never a cross.
3. Be honest about uncertainty: waiting is shown as waiting.
4. Shape as well as colour tells states apart.

## Look

Taken from the logo, in `src/app/globals.css`. Light, dark or the device's choice, saved per device.

| Colour | Used for |
|---|---|
| Navy | Dark backgrounds, icons, the brand |
| Red | Main buttons and the current tab only |
| Blue | Progress and information |
| Orange and gold | Awards, streaks, the 0 of 40 |

The mosque is drawn in code (`mosque-scene.jsx`), so it has no picture to load. Inter is used for English and Noto Sans Bengali for Bangla, with Bangla digits.

## Screens

| Role | Tabs |
|---|---|
| Visitor | Welcome and sign in. Also `/admin/login`, `/forgot-password`, `/reset-password` |
| Child | Home (greeting, today's prayers) · Progress (day, streak, mosque and home, Qaza, any past campaign) · Ranking · Profile |
| Mentor | Routes of their own (below) · Add · Participants · Verify (with a count) · Ranking · Profile (with settings) |
| Admin | See [ADMIN-DASHBOARD.md](ADMIN-DASHBOARD.md) |

A bottom bar on phones; a sidebar on computers. Settings holds language, theme and version.

### Mentor routes

Real addresses, so Back, reload and links work, also in the installed app. Signing in lands on `/mentor`; anyone else opening these goes to their own home, and the server checks every call. Old links such as `/#verify` lead to the new page.

| Route | Shows |
|---|---|
| `/mentor` | Add a participant in two steps: name and date of birth, with a preview of campaign age (7–15 on the cycle's first day; the server decides), then an optional login with the guardian's consent. If only the login fails, the participant is kept and the page says so. The username is shown once; the password never again |
| `/mentor/participants` | **All participants** in the cycle, whoever added them ("Added by"): search by name or username, filters (all, no login, waiting for review today), today's five marks. Cards on a phone, a table on wide screens |
| `/mentor/participants/[id]` | One participant in sections kept after the #: overview (day, today, streak, next milestone, mosque and home), attendance, Qaza, login, profile (name only; the birth date is fixed). Only an id that does not exist or is not enrolled is "Not found" |
| `/mentor/verify` | One card per participant with anything waiting, oldest first: avatar with badge, name, username, count, oldest date, chips for late entries and Qaza. Search by name; filters "To review" (default) and "All reviewed" |
| `/mentor/verify/[id]` | That participant's waiting items by prayer day, oldest first; each approved or rejected with a reason; "Approve all for this day" after a list of exactly what; Qaza completions apart. Decisions show at once and are undone if refused; a 409 says who reviewed first |
| `/mentor/ranking`, `/mentor/profile` | The top three, and their profile with settings and password |

**Review status badge** on the avatar's corner, in the Verify list, the participants list and both participant headers: gold (`--accent`, not red) with the number waiting, Qaza completions included; green with a tick when nothing waits and something is verified; none when nothing was sent. Each has a spoken label ("3 to review", "All reviewed"). The Verify tab's number counts **people** with anything waiting, not items.

The review view has its own route under Verify, not a section of the participant's page: the Verify tab stays lit, Back returns to the queue, and the page has one job.

- A child sees their **own** name and username on their own screens. Others see only a nickname or neutral code.
- Recording a prayer takes one choice: mosque in congregation, mosque alone, home or elsewhere, or Qaza.
- The public code (`P-…`) is what other children may see. The registration code (`S40-…`) is for staff.

## Status marks

| State | Mark |
|---|---|
| Not reported | Empty circle |
| Waiting for mentor | Clock |
| Verified | Green tick |
| Qaza due | Turning arrow |
| Qaza completed | Green tick |

## Accessibility and states

- WCAG 2.2 AA; targets at least 44 px; one main heading on each screen; full keyboard use; less motion when asked.
- Checked automatically at 320, 375, 768 and 1280 px, in both languages and themes.
- Every screen has loading, empty and error states, with a way to try again.
