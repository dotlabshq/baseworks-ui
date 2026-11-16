import { test } from 'node:test'
import assert from 'node:assert/strict'
import { NAV_KEY, readNavChoice, resolveNavOpen, writeNavChoice } from '../src/nav-state.ts'

const memory = () => {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
}

test('with no choice and no prop, wide opens and narrow closes', () => {
  assert.equal(resolveNavOpen(null, undefined, true), true)
  assert.equal(resolveNavOpen(null, undefined, false), false)
})

test('defaultNavOpen beats the width', () => {
  assert.equal(resolveNavOpen(null, false, true), false)
  assert.equal(resolveNavOpen(null, true, false), true)
})

test("the person's stored choice beats the default and the width", () => {
  assert.equal(resolveNavOpen(false, true, true), false)
  assert.equal(resolveNavOpen(true, false, false), true)
})

test('a choice round-trips through storage', () => {
  const s = memory()
  assert.equal(readNavChoice(s), null)
  writeNavChoice(true, s)
  assert.equal(s.getItem(NAV_KEY), '1')
  assert.equal(readNavChoice(s), true)
  writeNavChoice(false, s)
  assert.equal(readNavChoice(s), false)
})

test('garbage in storage is no choice', () => {
  const s = memory()
  s.setItem(NAV_KEY, 'maybe')
  assert.equal(readNavChoice(s), null)
})

test('blocked storage neither throws nor remembers', () => {
  const blocked = {
    getItem: () => { throw new Error('denied') },
    setItem: () => { throw new Error('denied') },
  }
  assert.equal(readNavChoice(blocked), null)
  assert.doesNotThrow(() => writeNavChoice(true, blocked))
})
