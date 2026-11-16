/**
 * Whether the frame's sub menu is open, apart from React.
 *
 * Three inputs, in this order of say: the person's own choice (kept in
 * localStorage), the surface's `defaultNavOpen`, and the screen width — open
 * on a wide screen, where there is room beside the content, closed on a narrow
 * one, where the panel would cover it.
 */

export const NAV_KEY = 'bw-ui:nav-open'
/** At this width and up the sub menu has room beside the content. */
export const NAV_WIDE_QUERY = '(min-width: 1100px)'

type Store = Pick<Storage, 'getItem' | 'setItem'>

/** The stored choice, or null when there is none (or no storage). */
export function readNavChoice(store?: Store | null): boolean | null {
  try {
    const s = store ?? (typeof localStorage === 'undefined' ? null : localStorage)
    const v = s?.getItem(NAV_KEY)
    return v === '1' ? true : v === '0' ? false : null
  } catch {
    return null
  }
}

export function writeNavChoice(open: boolean, store?: Store | null): void {
  try {
    const s = store ?? (typeof localStorage === 'undefined' ? null : localStorage)
    s?.setItem(NAV_KEY, open ? '1' : '0')
  } catch { /* storage blocked: the choice lasts until the page reloads */ }
}

export function resolveNavOpen(choice: boolean | null, defaultNavOpen: boolean | undefined, wide: boolean): boolean {
  return choice ?? defaultNavOpen ?? wide
}
