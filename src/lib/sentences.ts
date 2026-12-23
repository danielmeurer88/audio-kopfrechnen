import type { Language, Task } from '../types'
import { formatMoneyWords } from './money'

const MULTIPLICATION_FACTOR_WORDS: Record<Language, Record<number, string>> = {
  de: { 2: 'das Doppelte', 3: 'das Dreifache', 4: 'das Vierfache', 5: 'das Fünffache', 10: 'das Zehnfache' },
  en: { 2: 'double', 3: 'triple', 4: 'four times', 5: 'five times', 10: 'ten times' },
  es: { 2: 'el doble', 3: 'el triple', 4: 'el cuádruple', 5: 'cinco veces', 10: 'diez veces' },
}

const DIVISION_FACTOR_WORDS: Record<Language, Record<number, string>> = {
  de: { 2: 'die Hälfte', 4: 'das Viertel' },
  en: { 2: 'half', 4: 'quarter' },
  es: { 2: 'la mitad', 4: 'un cuarto' },
}

function question(factorWord: string, startWords: string, lang: Language): string {
  if (lang === 'de') return `Was ist ${factorWord} von ${startWords}?`
  if (lang === 'es') return `¿Cuál es ${factorWord} de ${startWords}?`
  return `What is ${factorWord} of ${startWords}?`
}

/** Renders a task as one short sentence in the given language. */
export function renderSentence(task: Task, lang: Language): string {
  const startWords = formatMoneyWords(task.startCents, lang)
  switch (task.type) {
    case 'addition': {
      if (task.affectCents === undefined) throw new Error('Addition task requires affectCents')
      const affectWords = formatMoneyWords(task.affectCents, lang)
      if (lang === 'de') return `Addiere ${affectWords} zu ${startWords}!`
      if (lang === 'es') return `¡Añade ${affectWords} a ${startWords}!`
      return `Add ${affectWords} to ${startWords}!`
    }
    case 'subtraction': {
      if (task.affectCents === undefined) throw new Error('Subtraction task requires affectCents')
      const affectWords = formatMoneyWords(task.affectCents, lang)
      if (lang === 'de') return `Subtrahiere ${affectWords} von ${startWords}!`
      if (lang === 'es') return `¡Resta ${affectWords} de ${startWords}!`
      return `Subtract ${affectWords} from ${startWords}!`
    }
    case 'multiplication': {
      if (task.factor === undefined) throw new Error('Multiplication task requires factor')
      const word = MULTIPLICATION_FACTOR_WORDS[lang][task.factor]
      if (!word) throw new Error(`No multiplication factor word for ${task.factor} in ${lang}`)
      return question(word, startWords, lang)
    }
    case 'division': {
      if (task.factor === undefined) throw new Error('Division task requires factor')
      const word = DIVISION_FACTOR_WORDS[lang][task.factor]
      if (!word) throw new Error(`No division factor word for ${task.factor} in ${lang}`)
      return question(word, startWords, lang)
    }
  }
}
