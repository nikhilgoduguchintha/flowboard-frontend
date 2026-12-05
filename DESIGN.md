# Design: FlowBoard

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: app screen (sidebar, breadcrumb header, project tabs, board)
- Theme: Coral (dealt 2/3), applied as a restyle: the layout is FlowBoard's own
- Axes: light/grotesk-sans/warm · posture: restrained

## Tokens
`src/styles/tokens.css` is the source of truth; `src/styles/globals.css` maps the app's older names (`--surface`, `--accent`, `--text-primary`…) onto these roles.
```css
:root {
  --color-paper: oklch(97% 0.006 55);  --color-paper-2: oklch(94.5% 0.007 55);  --color-paper-3: oklch(91.5% 0.009 55);
  --color-ink: oklch(21% 0.012 38);  --color-ink-2: oklch(29% 0.013 40);  --color-muted: oklch(47% 0.013 45);  --color-rule: oklch(87% 0.009 55);
  --color-accent: oklch(74% 0.125 30);  --color-accent-ink: oklch(21% 0.012 38);  --color-focus: oklch(54% 0.17 30);
  --color-cotton: oklch(98.8% 0.0045 80);  --color-paid: oklch(55.5% 0.15 33);  --color-error: oklch(52% 0.19 27);  --color-warning: oklch(58% 0.12 70);
  --font-display: "General Sans", ui-sans-serif, system-ui, sans-serif;  --font-body: var(--font-display);  --font-outlier: "Geist Mono", ui-monospace, monospace;
  --radius-card: 8px;  --radius-input: 6px;  --rule-hair: 1px;  --shadow-card: var(--edge-stock), var(--cast-stock);
}
```
The spacing scale, the type scale, the easings and the durations are the scaffold's and live in `tokens.css`.

## Surfaces
- Ground is paper; the sidebar one step darker (`paper-2`). Records sit on cotton stock (`.stock-card`): a lit edge top and left, a cast falling right. One light, from the left; no shadow falls left.
- Board columns and pill-free groups are grooves pressed into the paper (`.groove`, `.choice-group`, `.meter`).
- Auth and error pages stand on the desk (`.desk`): `--color-desk` under daylight from the left.

## Colour rules
- Coral is spent on three things only: the settled state (Done, Resolved: `--color-paid`), focus rings, link underlines.
- Status is an ink outline (`.tag`): waiting states muted, work in motion ink, settled coral.
- Error red marks overdue, bugs and destructive actions; amber marks deadlines close or passed. No blue, no violet.

## Type
- General Sans 400, 500, 600; sentence case everywhere, never tracked capitals.
- Geist Mono (`.fig`) for standalone keys and counts only (FLOW-12, column counts, stat figures). Numbers and dates inside a sentence stay General Sans with `tabular-nums`.

## Controls
- Primary: ink board stock (`.btn--ink`) · 8px radius · 32/36/40px (sm/md/lg)
- Secondary: cotton card (`.btn--card`) · same radius and height; destructive is the card with error text
- Ghost (`.btn--ghost`) for toolbars and row actions; fields are `.field` (cotton, hairline, coral focus)
- A choice of two to four is a groove with the chosen option riding as a card (`.choice-group`)
- Every control: hover lift 1px, active press 1px, `:focus-visible` ring at once, disabled at half opacity

## Icons
- lucide-react only, 1.75 stroke, 14 to 16px, in the text role's colour; `aria-hidden` unless the icon is the only label. Never emoji.

## Motion
- Character: calm; transforms, colour and shadow only, `--dur-micro`. No reveals. Under reduced motion spinners and skeletons stop.

## Exports
`src/styles/tokens.css` (a Tailwind v4 `@theme` block, so `bg-paper`, `font-display`, `rounded-card` are utilities) and the component classes in `src/styles/globals.css`.
