# Component architecture – rebuilt UI

## 1. Key decision: new presentation layer, same engine

`app.js` mixes the money engine (day profit, float, owner money, carry-over, monthly summaries)
with its rendering: each loader builds HTML strings with class names and writes them with `innerHTML`.
The two cannot be separated without changing `app.js`, which the safety rules forbid.

Rewriting the ~194 KB of logic into new components would risk small differences in profit and balance
figures, and there is no test data or test database to compare against. The owner chose **"new look,
same engine"** (decided in chat on 18 Dec 2026):

- `ui-rebuild/index.html` is a **new shell** with the same **DOM contract** (IDs, `data-*` attributes
  and behaviour classes) that `app.js` needs.
- `../config.js`, `../i18n.js` and `../app.js` are loaded **read-only**, so every workflow, validation,
  role rule and calculation is exactly the original.
- The new design system styles **every class** that `app.js` generates, so screens drawn by the
  engine also get the new look.
- Small **enhancers** add accessibility and UX without touching the engine. They listen to the DOM
  through `MutationObserver` and events only.

### Why not React or Vue, or a component library?
- The engine already renders HTML strings; a framework would need a rewrite (see above).
- GitHub Pages hosting has no build step, so plain files keep deployment the same.
- **Web Awesome** (suggested earlier in chat) was evaluated. Its web components can't style markup that
  `app.js` generates as plain `<button class="btn">` or `<div class="tile">`, so it would cover only the
  static shell and add about 100 KB with two visual systems side by side. A small custom design system
  (~40 KB unminified CSS, no runtime dependencies) styles both. Web Awesome is still a good choice for a future full rewrite.

## 1b. Visual style (18 Dec 2026)
The owner asked for the look of **shadcn-admin** (React + Tailwind + shadcn/ui, MIT). Its theme (`src/styles/theme.css`, oklch) was converted to hex tokens in `tokens.css`, and its component rules (Card, Button, Input, Tabs, Badge, Table, Sheet, Sidebar) were recreated in plain CSS for the class names the engine writes. A React rewrite was offered and declined because of the risk to the money calculations.

## 2. Layers

```
ui-rebuild/index.html            shell (header, nav rail / bottom bar, panels)  ← DOM contract
  ├─ src/styles/tokens.css       design tokens (colour, type, spacing, radius, shadow, motion)
  ├─ src/styles/base.css         reset, typography, utilities (.hidden, .muted, .up/.down…)
  ├─ src/styles/layout.css       app bar, navigation (bottom bar ↔ side rail), page width
  ├─ src/styles/components.css   buttons, fields, cards, tabs, pills, tiles, tables, alerts, sheet
  ├─ src/styles/screens.css      screen-specific parts (entry form, calendar, dashboard, rent, growth…)
  ├─ ../config.js  ../i18n.js  ../app.js        ← original, unchanged, read-only
  └─ src/enhancers/
       i18n-extra.js             Hindi for the few new strings in the shell
       a11y.js                   tabs ARIA, keyboard for clickable cards, labels, live regions
       dialog.js                 sheet → modal dialog (focus, Esc, focus return)
       shell.js                  app-bar scroll state, offline banner, button busy state
```

Load order: styles → config → i18n → i18n-extra → supabase-js → app.js → enhancers.

## 3. Component catalogue (CSS components)

| Component | Classes (contract) | Notes |
|---|---|---|
| Button | `.btn`, `.secondary`, `.danger`, `[disabled]` | 44 px touch target, visible focus ring, pressed state |
| Icon button | `.top .btn` on mobile | label stays in the DOM for i18n and screen readers |
| Field | `.field > label + input/select/textarea`, `.grid`, `.wide` | 48 px inputs, focus ring; `textarea.paste` grows when filled |
| Card | `.panel`, `.gcard`, `.entry`, `.split`, `.target`, `.rvbox`, `.tgroup` | one elevation scale |
| Navigation | `.bottombar` / side rail, `.otabs .otab`, `.subnav`, `.bizswitch`, `.tabs .tab` | ARIA tabs |
| Status | `.pill.*`, `.chip.*`, `.badge`, `.kpend`, `.kok` | colour plus text, never colour alone |
| Metrics | `.tiles .tile`, `.totals`, `.nums`, `.kpi`, `.kbox`, `.biz`, `.splitrow` | tabular numbers |
| Feedback | `.notice`, `.alert.good/.bad`, `.fstat`, `.error`, `.success` | |
| Data table | `table`, `.cmp`, `.dtable`, `.scrollbox` | sticky header, right-aligned numbers |
| Calendar | `.calgrid`, `.cday.*`, `.calleg` | keyboard-operable days |
| List rows | `.todo`, `.task`, `.idea`, `.wloan`, `.mrec` | |
| Dialog | `.sheet > .sheetbox` | bottom sheet on phones, centred dialog on desktop |

## 4. Layout

| Width | Owner navigation | Worker navigation | Content |
|---|---|---|---|
| < 900 px | fixed **bottom bar** (5 items) | sticky segmented tabs | single column |
| ≥ 900 px | fixed **left rail** with labels | sticky segmented tabs | max 1040 px, wider forms (4 balances in one row) |

## 5. State management

There is no new state. The engine keeps its own module variables (`user`, `profile`, `editing`, `filter`,
`gfilter`, `calMonth`, `reviewId`, `BIZ`, `G`…). The enhancers read only the DOM, for example `.active` to set
`aria-selected` and `.hidden` on `#sheet` to open or close the dialog. Language is stored in `localStorage.lang`,
which is shared with the original app.

## 6. Responsibilities

| Part | Owns | Must not |
|---|---|---|
| `index.html` | structure, semantics, static text (same English as the original for i18n) | drop or rename any contract ID or attribute |
| styles | all visuals | depend on new classes from the engine |
| enhancers | ARIA, keyboard, focus, small UX touches | call Supabase, change data, or replace engine handlers |
| `app.js` (original) | data, rules, rendering of dynamic content | (unchanged) |
