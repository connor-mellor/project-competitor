# Design: retro, minimal

The reference is the **Gymboard logo** (`src/assets/images/gymster-dark.png` / `-light.png`):
a monochrome stencil badge with a hexagon frame, thick outlines and a hamster lifting a
barbell. The UI should feel like an **old gym whiteboard or scoreboard**: high contrast, few
colours, chunky type, hard edges, nothing glossy.

## Principles

1. **Monochrome first.** Off-black and off-white do almost all the work. One accent colour is used sparingly for "logged / active / primary action".
2. **Type is the decoration.** A stencil/athletic display face for headings and numbers, and a condensed sans for everything else. No gradients, glows or glassmorphism.
3. **Hard edges, thick lines.** Small or zero radius, 2px borders and solid offset shadows instead of blur.
4. **One primary action per screen.** On `/today` that's _Log today_. Everything else is secondary.
5. **Dense but calm.** Scoreboard rows, not cards inside cards. Generous whitespace between sections and tight spacing inside them.
6. **Mobile-first.** Design at 375px wide, then enhance. Tap targets ≥ 44px.

## Tokens (set in `src/styles/theme.css`)

| Token               | Value                             | Use                                                         |
| ------------------- | --------------------------------- | ----------------------------------------------------------- |
| `--bg`              | `#151515`                         | Page background (logo background)                           |
| `--surface`         | `#1e1e1e`                         | Panels, rows                                                |
| `--surface-border`  | `#e8e8e8`                         | 2px outlines (logo off-white)                               |
| `--text`            | `#e8e8e8`                         | Body text                                                   |
| `--text-muted`      | `#959595`                         | Secondary text (≥ 5:1 on all surfaces)                      |
| `--accent`          | `#f2c230` (scoreboard amber)      | Logged state, primary button, rank 1                        |
| `--accent-contrast` | `#151515`                         | Text on accent                                              |
| `--danger`          | `#f06a52`                         | Destructive actions only (≥ 4.9:1 on all surfaces)          |
| `--radius`          | `2px`                             |                                                             |
| `--border-width`    | `2px`                             | Outlines: `var(--border-width) solid var(--surface-border)` |
| `--line-muted`      | `#3a3a3a`                         | Dashed row dividers                                         |
| `--surface-raised`  | `#262626`                         | Hover/raised surfaces                                       |
| `--shadow-hard`     | `3px 3px 0 var(--surface-border)` | Raised buttons/panels                                       |
| `--font-display`    | `'Black Ops One', system-ui`      | Headings, big numbers, rank                                 |
| `--font-body`       | `'Barlow Condensed', system-ui`   | Everything else                                             |

Both fonts load from Google Fonts in `index.html`. Don't add more typefaces.

Spacing (`--space-1`…`--space-7`: 4–48px), type sizes (`--text-xs`…`--text-2xl`) and `--tap` (44px)
are also tokens. The legacy aliases at the bottom of `theme.css` exist only for pre-MVP components.

## Type scale

Display: 40 / 28 / 20px, uppercase, letter-spacing 0.02em. Body: 16px base, 14px small,
12px labels (uppercase, letter-spacing 0.08em). Use `font-variant-numeric: tabular-nums` for all numbers.

## Components (target look)

- **Button**: uppercase body font, 2px border, hard shadow, and on press move it 3px down/right and drop the shadow. Primary = accent fill.
- **Scoreboard row**: `rank | icon name | today ✓ | days`. Rank and days use the display font. Separate rows with a 1px dashed muted line. The current user's row gets an accent left bar.
- **Stat tile**: label (12px uppercase muted) above a big display-font number. No icons needed.
- **Heatmap**: square cells with 2px gaps. Empty = surface, logged = accent. No gradient scale (a binary per day).
- **Hexagon badge**: an optional frame for board icons and avatars, echoing the logo (`clip-path` hexagon).
- **Inputs**: 2px border, no radius, and the accent border on focus.
- **Empty states**: a short uppercase line plus one action. The hamster logo may appear at low opacity.

## Don't

- Introduce new colours outside the tokens, or use more than one accent per view.
- Use blur shadows, gradients, rounded pills (except status dots) or emoji as decoration in headings.
- Animate anything except button press, log confirmation (a brief stamp/pop) and route fade.
