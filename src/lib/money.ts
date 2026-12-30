import type { Language } from '../types'

export function combine(euro: number, cent: number): number {
  return euro * 100 + cent
}

export function split(cents: number): { euro: number; cent: number } {
  return { euro: Math.floor(cents / 100), cent: cents % 100 }
}

function euroWord(euro: number, lang: Language): string {
  if (lang === 'en') return euro === 1 ? `${euro} euro` : `${euro} euros`
  if (lang === 'es') return euro === 1 ? `${euro} euro` : `${euro} euros`
  // German uses "Euro" for both singular and plural.
  return `${euro} Euro`
}

function centWord(cent: number, lang: Language): string {
  if (lang === 'de') return cent === 1 ? `${cent} Cent` : `${cent} Cents`
  if (lang === 'es') return cent === 1 ? `${cent} céntimo` : `${cent} céntimos`
  return cent === 1 ? `${cent} cent` : `${cent} cents`
}

/**
 * Spoken form of an amount, always split into Euro and Cent parts using digits,
 * e.g. de: "3 Euro und 50 Cents", en: "1 euro and 1 cent".
 */
export function formatMoneyWords(cents: number, lang: Language): string {
  const { euro, cent } = split(cents)
  const joiner = lang === 'de' ? ' und ' : lang === 'es' ? ' y ' : ' and '
  return `${euroWord(euro, lang)}${joiner}${centWord(cent, lang)}`
}

export type ParseAnswerResult =
  | { ok: true; cents: number }
  | { ok: false; error: 'euro' | 'cent' }

export function parseAnswer(euroRaw: string, centRaw: string): ParseAnswerResult {
  const euro = euroRaw.trim()
  const cent = centRaw.trim()
  if (!/^\d+$/.test(euro)) return { ok: false, error: 'euro' }
  if (cent !== '' && !/^\d+$/.test(cent)) return { ok: false, error: 'cent' }
  // An empty cents field submits as 00 (0 cents), e.g. 5 € -> 5,00 €.
  const centValue = cent === '' ? 0 : Number(cent)
  if (centValue > 99) return { ok: false, error: 'cent' }
  return { ok: true, cents: combine(Number(euro), centValue) }
}
