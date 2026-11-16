# Changelog

## 0.3.0

Three visual fixes. Additive only: every export and prop is unchanged.

- **`.grid2` no longer overflows.** A card holding a wide table or a long
  unbroken string grew past its column and ran off the page. Grid items now
  have `min-width:0`; a `Table` scrolls inside its card and a long string wraps.
  The single-column layout below 980px has the same fix.
- **The frame's sub menu opens by default on wide screens.** At 1100px and up it
  starts open, below that closed. A person's own toggle is remembered in
  `localStorage` (`bw-ui:nav-open`) and wins over the default. New optional
  `Frame` prop `defaultNavOpen` sets the default for a product. frame.css opens
  the panel on a wide screen before the frame has run, so there is no flash.
  A product that sets `defaultNavOpen={false}` may see the panel open for a
  frame on a wide screen before it closes.
- **The top bar stays on one line below 900px.** The search box and the
  Assistant button collapse to their icons (the Assistant button keeps its
  label as `aria-label`) down to 360px. Content a product puts in
  `topbarLeft` / `topbarRight` is its own to keep narrow.

Tests: `pnpm test` runs the nav-state tests (Node's runner, no new dependency).
