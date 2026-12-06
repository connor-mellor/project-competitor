# Data model & business rules

This is the source of truth for entities and rules. `src/lib/mockDb.ts` and any future
Supabase schema must match it. Change this doc in the same commit as any rule change.

IDs are strings (`crypto.randomUUID()` for new rows; seeds may use readable ids like
`user-alex`). Timestamps are ISO 8601 UTC strings. Dates (`YYYY-MM-DD`) are **local calendar dates**.

## Entities

### `users` (`src/mocks/users.json`)

| Field        | Type      | Notes                      |
| ------------ | --------- | -------------------------- |
| `id`         | string    | Auth user id               |
| `email`      | string    | Unique, lowercase          |
| `name`       | string    | Display name, 1–30 chars   |
| `icon`       | string    | Single emoji, default `💪` |
| `created_at` | timestamp |                            |

### `boards` (`src/mocks/boards.json`)

| Field         | Type           | Notes                                             |
| ------------- | -------------- | ------------------------------------------------- |
| `id`          | string         |                                                   |
| `name`        | string         | 1–40 chars                                        |
| `icon`        | string         | Emoji, default `🏋️`                               |
| `owner_id`    | string → users |                                                   |
| `invite_code` | string         | 6 chars, uppercase A–Z0–9 without O/0/I/1; unique |
| `starts_at`   | date           | Defaults to the creation date                     |
| `ends_at`     | date \| null   | Optional. Inclusive.                              |
| `created_at`  | timestamp      |                                                   |

### `board_members` (`src/mocks/board_members.json`)

| Field       | Type                  | Notes                      |
| ----------- | --------------------- | -------------------------- |
| `board_id`  | string → boards       | Composite key with user_id |
| `user_id`   | string → users        |                            |
| `role`      | `'owner' \| 'member'` |                            |
| `joined_at` | timestamp             |                            |

### `logs` (`src/mocks/logs.json`)

| Field          | Type           | Notes                                      |
| -------------- | -------------- | ------------------------------------------ |
| `id`           | string         |                                            |
| `user_id`      | string → users |                                            |
| `date`         | date           | Local calendar date the workout counts for |
| `activity`     | ActivityType   | See below                                  |
| `duration_min` | number \| null | 1–600                                      |
| `note`         | string \| null | ≤ 280 chars, trimmed, empty → null         |
| `created_at`   | timestamp      |                                            |
| `updated_at`   | timestamp      |                                            |

A log belongs to the **user**, not a board. Boards read logs of their members.

### ActivityType

`'gym' | 'run' | 'walk' | 'cycle' | 'swim' | 'sport' | 'class' | 'yoga' | 'other'`

Each type has a label and an icon in one constant (`src/constants/activities.ts`).

## Rules

### Logging

- **One log per user per date.** Logging again on the same date updates the existing log.
- Users can only create a log for **today** (local date). Editing and deleting are allowed only for today's log.
- The log is visible on every board the user is a member of.

### Boards and membership

- Creating a board makes the creator its `owner` member.
- Joining by code adds a `member` row. Joining a board you're already on does nothing.
  An invalid code throws `"Invite code not found"`. Joining an ended board throws `"This board has ended"`.
- Only the owner can rename the board, change the end date, regenerate the invite code or remove members.
- A member can leave. The owner can't leave; they can delete the board instead, which also removes its memberships.
- Users can only read boards they're a member of.

### Scoring (per board)

- **Days logged** = the number of distinct log `date`s for that user inside the board's
  period (`starts_at` ≤ date ≤ `ends_at` or today). Logs from before the user joined still
  count if they're inside the period.
- **Ranking**: days logged descending, then current streak descending, then name ascending.
  Ties share a rank (1, 2, 2, 4).
- **Logged today**: the user has a log with `date === today`.

### Streaks (all pure functions in `src/lib/stats.ts`)

- **Current streak**: consecutive logged dates ending today. If today isn't logged yet, they
  end yesterday, so the streak survives until the day is over. Otherwise 0.
- **Best streak**: the longest run of consecutive logged dates ever (or within the board's
  period when filtered by board).

### Stats page

- Overall: all of the user's logs.
- By board: the user's logs inside that board's period, plus the user's rank on that board.
- Metrics: total days, current streak, best streak, days this week (Mon–Sun) and this month,
  activity breakdown by type, a calendar heatmap of the last 12 weeks, and the 10 most recent logs with notes.

## Seed data

`src/mocks/*.json` use the table shapes above, except that date and timestamp fields may
hold relative tokens: `today`, `today-3`, `today+24`. `mockDb` resolves them when it first
seeds a table, so the demo data (streaks, "logged today") never goes stale. Seed users:
`alex@`, `sam@`, `jordan@` and `casey@example.com` (any password). Alex owns _Office Lifters_
(code `PUMP42`), Sam owns _Housemates_ (code `SWEAT7`), and Alex hasn't logged today.
