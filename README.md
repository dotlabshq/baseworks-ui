# @baseworks/ui

The design system: **tokens**, **primitives**, and the **application frame**.
Plain CSS and React — no utility framework, no runtime styling.

```tsx
import '@baseworks/ui/styles.css'          // once, in the root layout
import { Button, Card, Table, Pill } from '@baseworks/ui'
```

## Three layers

| File | What is in it |
|---|---|
| `tokens.css` | Colour, type, shadow. One palette, light and dark. The only place a value is written. |
| `primitives.css` | Buttons, cards, tables, forms, dialogs, palette, toast. |
| `frame.css` | Rail, sub panel, top bar, assistant, and the centered gate. |

`styles.css` imports all three. A product that wants the look without the frame
imports the first two.

## The palette

**Warm paper, ultramarine ink.** One palette, in a light and a dark form.
`prefers-color-scheme` chooses until the viewer does, with `ThemeToggle` in the
top bar. There is no brand switcher — a second palette is a second design to
keep correct in every state.

|  | Light | Dark |
|---|---|---|
| Page | `#FBFAF8` | `#1A1815` |
| Card | `#FFFFFF` | `#221F1B` |
| Text | `#1A1916` | `#EDE9E1` |
| Secondary | `#67635B` | `#A5A096` |
| Accent | `#2B44CE` | `#A9B5FF` |
| ok · warn · crit | `#16794F` `#8A6112` `#B3362F` | `#4FC28C` `#DFB255` `#F0736B` |

Two decisions are worth knowing, because they are the reason it looks like this.

**The neutrals are warm, not grey.** A console that is mostly tables and text is
sat in front of for hours, and a paper ground is easier to read than the cool
grey every admin panel ships with. Closest shadcn base: `stone`.

**The accent is 231° and that is functional.** The interface is full of status,
and ok/warn/crit own green, amber and red. An accent near any of them turns
"this is a link" into "this is a problem". Ultramarine sits 76° from ok, 169°
from warn and 132° from crit, so an accented thing never reads as a state. The
palette this replaced used a vermilion accent that sat beside its own crit red.

Every pairing the interface actually makes was measured rather than eyeballed:
body text ≥ 14:1, secondary ≥ 5.7:1, the accent as a link ≥ 7.4:1, a button
label on the accent ≥ 7.4:1, each status pill against its own tinted background
≥ 4.7:1.

`tokens.css` also carries shadcn/ui's names (`--background`, `--primary`,
`--border`, …) as aliases, so a component copied in from there inherits this
palette. They are raw colour values — the form shadcn uses with Tailwind v4, not
the older `hsl(var(--background))` triplets.

### Light and dark

```tsx
<script dangerouslySetInnerHTML={{ __html: themeInitScript() }} />  // in <head>
<ThemeToggle />                                                      // in the top bar
```

`data-theme="light|dark"` on `<html>` overrides the system in both directions —
a forced dark on a light machine, and a forced light on a dark one. The script
in `<head>` restores a stored choice before the first paint; without it the page
renders the system's answer and then flips.

`ThemeToggle` renders both icons and lets CSS hide one, under the same
conditions that pick the palette. Asking JavaScript which theme is on cannot be
answered until after hydration, so a viewer on a dark machine would see the
wrong icon for a frame on every load.

`resolvedTheme()` is the honest answer to "which theme is on": `currentTheme()`
can say `system`, which is a setting rather than a colour.

## Type

Instrument Sans for the interface, IBM Plex Mono for anything literal (an id, a
token, a path), and **Instrument Serif for page titles only**. One serif, at the
top of a document, and nowhere else — it gives the console a voice without
making a table harder to read.

## Components

The components are thin. They put the right class on the right element and hold
the behaviour that would otherwise be retyped in every screen: the outside-click
that closes a menu, where focus lands in a confirm dialog, the highlight in the
palette. They never know what the product is.

| | |
|---|---|
| Layout | `PageHead` `Card` `CardBody` `CardGrid` `Stats` `Stat` `KeyValue` |
| Data | `Table` `Pill` `CellName` `CellSub` |
| Forms | `Field` `FormRow` `FormError` `Switch` `Button` `IconButton` |
| Telling | `Attention` `Toast` `CodeBox` `Chips` |
| Overlays | `ConfirmDialog` `SlideOver` `Popover` `MenuItem` `CommandPalette` `Gate` |
| Chrome | `ThemeToggle` |

### The shape of a list screen

A screen that shows a list *is* the list. What you can do to it lives in the
card's header — `<Card actions={<Button small>Add a customer</Button>}>` — and
the form it opens is a `SlideOver`, not another card above the table. The list
stays on screen while you type, which matters because you are usually adding to
something you are looking at, and a form that pushes the list away makes you
close it to check what is already there.

The module's own menu lists places, not actions. An "Add a customer" entry there
would be a menu item whose job is to scroll you to a button.

Three of them carry a rule rather than a look:

- **`ConfirmDialog`** puts focus on Cancel, never on the destructive button, so
  a reflex Enter destroys nothing; `typeToConfirm` makes the person write the
  resource's name, which is the only guard against acting on the wrong row.
- **`Table`** takes `columns` and a `note`, and renders the note as one
  full-width row when there are no rows — loading, error, or empty. Screens used
  to hand-roll that row with a `colSpan` they had to keep in step with the
  header.
- **`SlideOver`** stays in the DOM and moves off-screen, which is what makes it
  animate and what it then has to compensate for: it focuses its first field
  when it opens, because an `autoFocus` inside fires at mount while the panel is
  closed, and it is `inert` while closed, so a keyboard does not tab into a
  panel nobody can see. That focus effect depends on `open` alone and reads
  `onClose` through a ref — depending on the callback made it re-run on every
  render, since callers write `onClose={() => setOpen(false)}`, and focus then
  jumped back to the first field on every keystroke in any other one.

## The frame

`Frame` is the whole shell — rail, sub panel, top bar, assistant, ⌘K, toast,
confirm — and it is **presentational**. It knows how a surface is laid out and
nothing about what the surface is for:

```tsx
<Frame
  modules={modules} pathname={pathname} onNavigate={(href) => router.push(href)}
  counts={counts} icons={ICONS}
  railTop={<OrgSwitcher …/>} railBottom={<AccountMenu …/>}
  topbarLeft={<ModeTag/>} topbarRight={<ThemeToggle/>}
  assistant={(s) => <AssistantPanel {...s} />}
>
  {children}
</Frame>
```

Everything that knows what a product *is* — which modules exist, who is signed
in, which organization is active, what the counts count — arrives as props or
slots. What the frame owns is the state that belongs to the layout: which panel
is open, whether the assistant has taken the middle column, what the palette is
showing, the toast that is up. Screens reach the last two through `useFrame()`.

A surface supplies its own `Module[]`; `activeModule(pathname, modules)` decides
which is current, longest-prefix wins. `navigationCommands` turns the same list
into ⌘K entries, so a new module is reachable the moment it is added.

`AssistantPanel` takes `onAsk` — that is where a surface binds a real agent.
Without it the panel says it is a preview, which keeps the frame demonstrable
before the tools exist. It **expands into the middle column**: an answer that is
a table needs the room a table needs, and the expand state lives in `Frame`
because widening the panel takes space from the content beside it.

Also here, because every surface was otherwise writing them again:
`useResource` (loading, error, refresh, `enabled`), and the formatters `age`,
`until`, `untilEpoch`, `money`, `amount`.

### The sub menu

It starts open at 1100px and wider, closed below. The person's own toggle is
kept in `localStorage` and wins; `defaultNavOpen` on `Frame` changes the default.
Below 900px the top bar shows search and the assistant as icons only.

## How it is consumed

The package ships **source**, not a build: consumers list it in
`transpilePackages`. It has no repository of its own yet, so it is tracked in
the baseworks-ts root alongside `packages/tsconfig`. When it is published it
gets `dotlabshq/baseworks-ui`, a `tsup` build, and a line in PACKAGES.md §2.

## Where it came from

Ported from the zone9 console (`apps/web`), which is where this shell was
designed and proven. What came across is what no product owns: tokens, frame,
primitives. What stayed behind is everything that knows about servers, regions
or domains. `apps/console` is the reference consumer; zone9 becomes one when it
drops its copy.
