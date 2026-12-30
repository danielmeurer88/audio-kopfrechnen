import { describe, expect, it } from 'vitest'
import { combine, formatMoneyWords, parseAnswer, split } from '../src/lib/money'

describe('money helpers', () => {
  it('combines and splits cents', () => {
    expect(combine(3, 50)).toBe(350)
    expect(split(350)).toEqual({ euro: 3, cent: 50 })
    expect(split(100)).toEqual({ euro: 1, cent: 0 })
  })

  it('formats money words in all languages', () => {
    expect(formatMoneyWords(350, 'de')).toBe('3 Euro und 50 Cents')
    expect(formatMoneyWords(101, 'en')).toBe('1 euro and 1 cent')
    expect(formatMoneyWords(50, 'es')).toBe('0 euros y 50 céntimos')
    expect(formatMoneyWords(201, 'de')).toBe('2 Euro und 1 Cent')
    expect(formatMoneyWords(100, 'es')).toBe('1 euro y 0 céntimos')
  })

  it('parses valid answers', () => {
    expect(parseAnswer('7', '90')).toEqual({ ok: true, cents: 790 })
    expect(parseAnswer(' 7 ', '05')).toEqual({ ok: true, cents: 705 })
  })

  it('defaults an empty cent field to 00', () => {
    expect(parseAnswer('3', '')).toEqual({ ok: true, cents: 300 })
    expect(parseAnswer('3', ' ')).toEqual({ ok: true, cents: 300 })
  })

  it('rejects empty, decimal, negative and out-of-range answers', () => {
    expect(parseAnswer('', '50')).toEqual({ ok: false, error: 'euro' })
    expect(parseAnswer('3.5', '50')).toEqual({ ok: false, error: 'euro' })
    expect(parseAnswer('3', '100')).toEqual({ ok: false, error: 'cent' })
    expect(parseAnswer('-3', '50')).toEqual({ ok: false, error: 'euro' })
  })
})
