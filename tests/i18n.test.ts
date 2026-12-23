import { describe, expect, it } from 'vitest'
import { STRINGS } from '../src/lib/i18n'

describe('STRINGS', () => {
  it('has every key in every language', () => {
    const keys = Object.keys(STRINGS.de).sort()
    for (const lang of ['en', 'es'] as const) {
      expect(Object.keys(STRINGS[lang]).sort()).toEqual(keys)
    }
  })

  it('has no empty strings', () => {
    for (const strings of Object.values(STRINGS)) {
      for (const value of Object.values(strings)) {
        expect(value.trim().length).toBeGreaterThan(0)
      }
    }
  })
})
