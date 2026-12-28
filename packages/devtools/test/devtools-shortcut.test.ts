import { describe, expect, it } from 'vitest'
import { isDevtoolsShortcut, isLetterShortcut } from '../src/runtime/shared/shortcut'

function createEvent(overrides: Partial<Parameters<typeof isDevtoolsShortcut>[0]> = {}) {
  return {
    altKey: true,
    shiftKey: true,
    key: 'd',
    keyCode: 68,
    ...overrides,
  }
}

describe('isDevtoolsShortcut', () => {
  it('matches Shift + Alt + D on a QWERTY layout', () => {
    expect(isDevtoolsShortcut(createEvent())).toBe(true)
  })

  it('matches via keyCode when Option rewrites the key (macOS, Workman)', () => {
    expect(isDevtoolsShortcut(createEvent({ key: 'Î' }))).toBe(true)
  })

  it('matches the produced key where Option does not rewrite it', () => {
    expect(isDevtoolsShortcut(createEvent({ key: 'd', keyCode: 0 }))).toBe(true)
  })

  it('ignores keys that do not type d, like physical KeyD on Colemak', () => {
    expect(isDevtoolsShortcut(createEvent({ key: 's', keyCode: 83 }))).toBe(false)
  })

  it('requires Alt', () => {
    expect(isDevtoolsShortcut(createEvent({ altKey: false }))).toBe(false)
  })

  it('requires Shift when opening', () => {
    expect(isDevtoolsShortcut(createEvent({ shiftKey: false }))).toBe(false)
  })

  it('allows Shift to be optional when closing', () => {
    expect(isDevtoolsShortcut(createEvent({ shiftKey: false }), false)).toBe(true)
  })

  it('ignores Ctrl and Meta combinations', () => {
    expect(isDevtoolsShortcut(createEvent({ ctrlKey: true }))).toBe(false)
    expect(isDevtoolsShortcut(createEvent({ metaKey: true }))).toBe(false)
  })
})

describe('isLetterShortcut', () => {
  it('matches Ctrl or Meta with the letter', () => {
    expect(isLetterShortcut({ ctrlKey: true, key: 'k', keyCode: 75 }, 'k')).toBe(true)
    expect(isLetterShortcut({ metaKey: true, key: 'k', keyCode: 75 }, 'k')).toBe(true)
    expect(isLetterShortcut({ key: 'k', keyCode: 75 }, 'k')).toBe(false)
  })

  it('matches via keyCode on non-Latin layouts', () => {
    expect(isLetterShortcut({ ctrlKey: true, key: 'л', keyCode: 75 }, 'k')).toBe(true)
    expect(isLetterShortcut({ ctrlKey: true, key: 'ы', keyCode: 83 }, 's')).toBe(true)
  })

  it('ignores keys that do not type the letter, like physical KeyK on Dvorak', () => {
    expect(isLetterShortcut({ ctrlKey: true, key: 't', keyCode: 84 }, 'k')).toBe(false)
  })

  it('does not take text typed with AltGr or other combinations with Shift', () => {
    expect(isLetterShortcut({ ctrlKey: true, altKey: true, key: 'ķ', keyCode: 75 }, 'k')).toBe(false)
    expect(isLetterShortcut({ ctrlKey: true, shiftKey: true, key: 'S', keyCode: 83 }, 's')).toBe(false)
  })
})
