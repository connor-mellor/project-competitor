# Product

## One-liner

Gymboard is a shared check-in board: log that you trained today, see who else did, and
compete with friends on who shows up most.

## Who it's for

Small groups (2–30 people) who already know each other: friends, housemates, colleagues, a
team. Motivation comes from **social accountability**, not from detailed training analytics.

## Core loop

1. Open the app and hit **Log today** (what you did, optional duration, optional note). This takes seconds.
2. The log counts on **every board you belong to**.
3. Check the board to see where you rank, who's logged today and who hasn't.
4. Come back tomorrow to keep the streak going.

## MVP scope

| Area       | In the MVP                                                                                                                                                 |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth       | Sign in, sign out, persisted session (mock: any seeded email + any non-empty password). Sign up creates a user locally.                                    |
| Boards     | Create a board (name, optional icon, optional end date). See a list of my boards. Open a board.                                                            |
| Invites    | Each board has an invite code/link. Entering the code joins the board. The owner can regenerate it.                                                        |
| Members    | See a board's members ranked by days logged in the board's period. Owner can remove members. Members can leave.                                            |
| Logging    | Log today's workout: activity type, optional duration, optional note. One log per user per day. You can edit or delete today's log.                        |
| Board view | Ranked list, "logged today" indicator per member, each member's latest activity and note, countdown if the board has an end date.                          |
| Stats      | Personal stats overall and filtered by board: total days, current streak, best streak, this week/month, activity breakdown, calendar heatmap, recent logs. |
| Profile    | Display name and icon.                                                                                                                                     |

## Non-goals for the MVP

- Real backend, email delivery or push notifications (mock data only; see `architecture.md`)
- Challenges, global rankings, reactions, badges, XP or levels
- Themes (including the old RuneScape theme) and light mode
- Logging past days (backfill), multiple logs per day, or detailed sets/reps tracking
- Public boards or discovery
- Native mobile app (responsive web only, **mobile-first**)

## Glossary

- **User**: someone who signs in.
- **Board**: a group competition. It has an owner, members, an invite code and an optional end date.
- **Member**: a user's membership of a board. A user can belong to many boards.
- **Owner**: the user who created the board and can manage it.
- **Log / check-in**: one record saying "I exercised on this date". At most one per user per day.
- **Day logged**: a calendar date (in the user's local time) with a log. This is the scoring unit.
- **Streak**: consecutive days logged, ending today or yesterday.
- **Period**: the date range a board counts. It runs from the board's `starts_at` to its `ends_at`, or is open-ended if there's no end date.

## Open questions (product owner to decide)

- Should a log count on boards the user joins _after_ logging it? Current default: yes. Any log inside the board's period counts, whenever the user joined.
- Should we allow logging yesterday (a grace window) for people who forgot? Current default: no.
- Should boards reset automatically when they end, or be archived? Current default: they end and become read-only.
