# ShipNest — DESIGN.md

The single source of truth for how ShipNest looks and behaves. Tokens live in
`src/styles/index.css`; this file explains the intent behind them so new
screens stay consistent.

## 1. Direction

**"Dispatch console."** ShipNest is an operations tool first, a brand second.
It should feel like a calm, dense, trustworthy control room — closer to a
logistics dashboard or a well-made dev tool than a marketing site.

- Warm paper background, near-black ink, **one** signal colour (orange).
- Information over decoration: monospace for IDs, coordinates and numbers.
- Motion is functional (state change, focus, live pulse), never ornamental.

### Things we deliberately do not do (anti-slop list)

- No purple/blue gradients, glassmorphism, or glowing blobs.
- No emoji as icons — use the `Icon` component (stroke icons, 1.75px).
- No inline colour literals in JSX. If a colour is needed, it is a token.
- No centred-everything hero with three identical feature cards.
- No `<button>` nested inside `<a>`; links that look like buttons use `.btn`.
- No dark-mode map inside a light UI. Maps use `paperMapStyle`.

## 2. Tokens

| Group     | Token              | Value       | Use                                  |
|-----------|--------------------|-------------|--------------------------------------|
| Surface   | `--bg`             | `#F6F5F2`   | App background                       |
|           | `--surface`        | `#FFFFFF`   | Panels, inputs                       |
|           | `--surface-2`      | `#FAF9F7`   | Table heads, inset areas             |
| Ink       | `--ink`            | `#16181D`   | Primary text, dark buttons           |
|           | `--ink-2`          | `#4A4F59`   | Secondary text                       |
|           | `--ink-3`          | `#8A8F98`   | Labels, metadata                     |
| Line      | `--line`           | `#E7E4DE`   | Hairlines, panel borders             |
|           | `--line-strong`    | `#D4D0C8`   | Input borders, dividers on hover     |
| Accent    | `--accent`         | `#E8541E`   | Primary action, live state, route    |
|           | `--accent-strong`  | `#C4420F`   | Hover/pressed, accent text on light  |
|           | `--accent-soft`    | `#FCEDE5`   | Accent backgrounds                   |

Status colours are muted and always paired with a dot + text label, never
colour alone: pending (grey), ready (orange), picked up (violet), in transit
(blue), out for delivery (amber), delivered (green), failed / cancelled /
RTO (red).

## 3. Type

- **Geist** for UI and headings; **Geist Mono** for order numbers,
  coordinates, timestamps and counts (`.mono`, `tabular-nums`).
- Scale: 12 / 13 / 14 (body) / 16 / 20 / 28 / 44–64 (hero only).
- Headings: weight 600, letter-spacing −0.02em. Labels: 12px, weight 500,
  sentence case (no shouting uppercase except the tiny `.eyebrow`).

## 4. Layout & shape

- Spacing on a 4px grid; page gutter 24px, max width 1200px.
- Radius: 6px (controls), 10px (panels), 999px (pills/badges only).
- Elevation: borders do the work. Shadows only on floating layers
  (menus, modal, chat) via `--shadow-pop`.

## 5. Components

`btn` (`btn-primary`, `btn-dark`, `btn-ghost`, `btn-danger`, `btn-sm`),
`panel` (+ `panel-head`, `panel-body`), `page-head`, `field`, `segmented`,
`badge`, `stat`, `data-table`, `timeline`, `route-line`, `empty`, `modal`,
`menu`, `chat`. See `src/styles/index.css` — each block is commented.

## 6. Interaction

- Focus: 3px accent ring at 30% alpha on every interactive element.
- Hover: colour/border change only; no lifting cards.
- Transitions 120–200ms, `cubic-bezier(.2,.7,.2,1)`. Respect
  `prefers-reduced-motion`.
- Live data shows a pulsing accent dot labelled "Live".
