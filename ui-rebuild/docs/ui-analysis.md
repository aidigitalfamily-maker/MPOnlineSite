# UI analysis – existing interface

Source files: `index.html` (static shell, 48 lines, with all CSS inline) and the markup that `app.js` generates.

## 1. Global structure

```
header.top      title + [हिंदी] [👁 Worker view] [⟳ Refresh] [Sign out]
div#peekBar     yellow banner shown while the owner previews the worker screen
main.wrap
  section#setup   "Connect your free database" (only if config.js is missing)
  section#login   email, password, Sign in
  section#app
    toolbar       #welcome, #roleText, #newEntry (always hidden after sign-in)
    #workerView   worker tabs + panels
    #ownerView    owner bottom bar + sub-navs + panels
div#sheet       bottom sheet (rent payment dialog)
```

The `.hidden` class toggles visibility (`display:none !important`). Tabs and segments mark the
current item with `.active` or `.on`. The body gets `.owner` for owners and `.peek` while previewing.

## 2. Screens

### Shared
| Screen | Elements | Behaviour |
|---|---|---|
| Setup | `#setup` | Shown when `config.js` has no Supabase URL or key |
| Sign in | `#email`, `#password`, `#signIn`, `#loginMsg` | Email and password sign-in; shows an error if the profile row is missing |

### Worker (`#workerView`, tabs `[data-wtab]`)
| Tab | Panels / elements | Functions |
|---|---|---|
| **Today's entry** (`today`) | `#wLoans` open loans with "Got it back / Paid back", `#wScore` month card (target bar, plan, best day), `#todayDone` (shown when already submitted), `#entryPanel` form | Entry date, 4 balances with a live **Total**, start-of-day comparison table (`#startInfo`), change since start of day, 3 paste boxes that grow when filled, remarks, Submit / Cancel, correction note |
| **My entries** (`mine`) | `#wcal` month calendar (‹ ›), `#myEntries` cards | Calendar colours: approved, submitted, correction, missed, off, no history; tapping a day scrolls to its card; "Edit and resubmit" on cards that need correction |
| **Money** (`lent`) | `#wSummary` tiles, `#wForm` (4 kinds), `#myGiven` cards | Add a record; mark returned or paid back with "Today / previous working day" |

### Owner (`#ownerView`)
Bottom bar `[data-top]`: **Today · Business · Rent · Grow · Settings**.

| Group | Sub-tab (`[data-otab]`) | Panels (`[data-opanel]`) | Contents |
|---|---|---|---|
| Today | – | `home` | Goal status card, KPI rows, business tiles, **Needs you** to-do list grouped by business (approve, confirm return, rent due, tasks), Coming up, all businesses and goal, monthly income table |
| Business | business switch `#subBiz` (🖨 Photocopy / small businesses) | `shophead` strip on every sub-tab: Ready to take, Owner's money, ₹10k float |
| | Daily entries (`entries`) | `entries` | Calendar (tap a missed day → off day), **Review** box (comparison table, start of day, profit estimate, Money tab lines, pasted history, approve / correct / reopen, AI result paste, profit taken), All entries list filtered by status |
| | Dashboard (`dash`) | `dash` | Where the money is (shop / owner / profit split), This month tiles and target, All days table, Business review for AI, Worker plan (15 days), By month table, Downloads, How it is calculated |
| | Money in / out (`given`) | `given` | Summary tiles, + Add record, filters (Loans open / Owner money / All), record cards with confirm or not received, More (details, edit, download, delete) |
| | Expenses (`expenses`) | `expenses` | Add form (date, amount, category, paid from, note), this month summary, table with Delete |
| | ₹10k float (`float`) | `float` | Intact or short status, where the money sits per account (share bars), day-by-day table |
| | (small business) `other` | `other` | Usual monthly profit and real figure per month |
| Rent | – | `rent` | Rent per month, received, per year; rental cards with month chips (✓ / 📎 / … / !), edit, add; **sheet** to mark received and attach a screenshot |
| Grow | 👉 Next / 💡 Ideas / 📅 Plan (`#subGrow`) | `growth`, `plan` | Big goal, resources, places, ideas with status, votes, scores and tasks; AI growth check; 3-year plan milestones and draft agreement |
| Settings | – | `tools`, `backup` | Language, Worker view, Sign out; Backup & reset (summary tiles, download, delete up to a month with the typed `DELETE` check) |

## 3. Reusable UI patterns (from the CSS and generated markup)

| Pattern | Classes |
|---|---|
| Card / panel | `.panel`, `.gcard`, `.entry`, `.split`, `.target`, `.rvbox`, `.tgroup` |
| Buttons | `.btn`, `.btn.secondary`, `.btn.danger` |
| Form field | `.grid > .field > label + input/select/textarea`, `.wide`, `textarea.paste(.filled)` |
| Tabs / segments | `.otabs > .otab(.active)`, `.tabs > .tab(.active)`, `.seg`, `.kinds > button.on`, `.bizswitch > button.on`, `.mrchips` |
| Status | `.pill.{submitted, approved, correction_required}`, `.chip.{ctake, cadd, cwarn}`, `.badge`, `.kpend`, `.kok` |
| Metric | `.tiles > .tile(.min/.mout)`, `.totals`, `.nums`, `.kpis > .kpi`, `.kbox2 > .kbox`, `.bizcards > .biz`, `.splitrow` |
| Feedback | `.notice`, `.alert.{good, bad}`, `.fstat.{good, bad}`, `.error`, `.success`, `.muted` |
| Data | `table`, `.cmp`, `.dtable` in `.scrollbox` (sticky header), `.share`, `.tbar`, `.bars` |
| Calendar | `.calgrid > .dow, .cday.{ok, pend, corr, miss, off, wait, empty, today, nohist}`, `.calleg` |
| List rows | `.todo`, `.task`, `.idea`, `.wloan`, `.mrec.{min, mout}` |
| Overlay | `.sheet > .sheetbox` |
| Navigation | `.bottombar`, `.subnav`, `.peekbar` |

## 4. User journeys

1. **Worker, daily close:** sign in → Today's entry → check "Start today with" → type 4 balances (Total updates live) → paste histories → Submit → "Today's entry is submitted ✓".
2. **Worker, correction:** My entries badge → card with the owner's remark → Edit and resubmit → Submit.
3. **Worker, loan back:** Today's entry → open loans → Got it back → Today / previous working day.
4. **Owner, morning check:** Today → Needs you → Open → Review → (Copy for AI – data → paste the answer → Save AI result) → Approve & lock.
5. **Owner, profit:** Business → shop strip "Ready to take" → Review → After this closing → Save profit taken.
6. **Owner, month end:** an alert for required costs → Expenses → add Rent, Salary, Electricity; Rent → mark received and attach a screenshot.
7. **Owner, housekeeping:** Settings → Backup & reset → Download → type DELETE → Delete old data.

## 5. Problems found in the current UI

| Area | Problem |
|---|---|
| Visual hierarchy | Every block is the same white `.panel`, so key numbers do not stand out from settings |
| Icons | Emoji are used as icons; they look different on each phone and screen readers read them out |
| Desktop | Max width 980 px with a phone-style bottom bar on large screens and no side navigation |
| Accessibility | Tabs have no `role="tab"` or `aria-selected`; clickable `<div>`s (`.kpi`, `.kbox`, `.biz`, `.cday`) cannot be reached by keyboard; `<label>`s are not linked to their inputs; the sheet has no dialog semantics, Esc or focus handling; status messages are not announced |
| Focus | No visible focus style beyond the browser default |
| Touch | Some buttons are 30 px tall (`padding:6px 10px`), below the 44 px touch-target guideline |
| Maintainability | 32 KB of minified CSS on one line in `index.html` |
| Dialogs | `prompt()` and `confirm()` are native and unstyled (they are inside `app.js`, so they cannot be changed from outside; see implementation-plan.md) |
