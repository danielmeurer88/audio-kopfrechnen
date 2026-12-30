import type { Language } from '../types'

export interface UiStrings {
  heading: string
  play: string
  pause: string
  reset: string
  speedLabel: string
  showText: string
  hideText: string
  euroLabel: string
  centLabel: string
  submit: string
  nextTask: string
  skipTask: string
  recheck: string
  correct: string
  wrong: string
  invalidEuro: string
  invalidCent: string
  speechUnsupported: string
  languageLabel: string
  voiceLabel: string
  voiceAuto: string
  noVoiceWarning: string
  playHint: string
  pauseHint: string
  resetHint: string
  speedHint: string
  voiceHint: string
  textHint: string
  euroHint: string
  centHint: string
  submitHint: string
  nextHint: string
  skipHint: string
  moreInfoLabel: string
  difficultyLabel: string
  difficulty1: string
  difficulty2: string
  difficulty3: string
  difficulty4: string
}

export const STRINGS: Record<Language, UiStrings> = {
  de: {
    heading: 'Audio-Kopfrechnen',
    play: 'Abspielen',
    pause: 'Pause',
    reset: 'Zurücksetzen',
    speedLabel: 'Tempo',
    showText: 'Aufgabentext anzeigen',
    hideText: 'Aufgabentext ausblenden',
    euroLabel: 'Euro',
    centLabel: 'Cent',
    submit: 'Prüfen',
    nextTask: 'Nächste Aufgabe',
    skipTask: 'Aufgabe überspringen',
    recheck: 'Nocheinmal prüfen',
    correct: 'Richtig! Gut gemacht.',
    wrong: 'Nicht ganz richtig. Bitte versuche es noch einmal.',
    invalidEuro: 'Bitte eine gültige Euro-Angabe eingeben.',
    invalidCent: 'Bitte eine Cent-Angabe von 0 bis 99 eingeben.',
    speechUnsupported: 'Sprachausgabe wird von diesem Browser nicht unterstützt.',
    languageLabel: 'Sprache',
    voiceLabel: 'Stimme',
    voiceAuto: 'Automatisch (beste Übereinstimmung)',
    noVoiceWarning:
      'Keine deutsche Stimme installiert – bitte in den System- oder Browsereinstellungen eine deutsche Stimme installieren.',
    playHint: 'Spielt die Aufgabe vor.',
    pauseHint: 'Pausiert die Wiedergabe.',
    resetHint: 'Setzt die eingegebene Antwort zurück.',
    speedHint: 'Ändert die Sprechgeschwindigkeit. Gilt ab der nächsten Wiedergabe.',
    voiceHint: 'Wählt eine installierte Stimme für die gewählte Sprache.',
    textHint: 'Zeigt den Aufgabentext an oder blendet ihn aus.',
    euroHint: 'Ganze Euro eingeben.',
    centHint: 'Zwei Ziffern von 0 bis 99 eingeben.',
    submitHint: 'Prüft die eingegebene Antwort.',
    nextHint: 'Wechselt zur nächsten Aufgabe.',
    skipHint: 'Überspringt die Aufgabe und geht weiter.',
    moreInfoLabel: 'Weitere Informationen',
    difficultyLabel: 'Schwierigkeit',
    difficulty1: 'Level 1 · Beträge in 50-Cent-Schritten',
    difficulty2: 'Level 2 · Beträge in 10-Cent-Schritten',
    difficulty3: 'Level 3 · Beträge in 5-Cent-Schritten',
    difficulty4: 'Level 4 · Keine Beschränkung',
  },
  en: {
    heading: 'Audio Mental Arithmetic',
    play: 'Play',
    pause: 'Pause',
    reset: 'Reset',
    speedLabel: 'Speed',
    showText: 'Show task text',
    hideText: 'Hide task text',
    euroLabel: 'Euro',
    centLabel: 'Cents',
    submit: 'Check',
    nextTask: 'Next task',
    skipTask: 'Skip task',
    recheck: 'Check again',
    correct: 'Correct! Well done.',
    wrong: 'Not quite right. Please try again.',
    invalidEuro: 'Please enter a valid euro amount.',
    invalidCent: 'Please enter a cent amount from 0 to 99.',
    speechUnsupported: 'Speech output is not supported by this browser.',
    languageLabel: 'Language',
    voiceLabel: 'Voice',
    voiceAuto: 'Automatic (best match)',
    noVoiceWarning:
      'No English voice installed — please install an English voice in your system or browser settings.',
    playHint: 'Play the task aloud.',
    pauseHint: 'Pause playback.',
    resetHint: 'Clear the entered answer.',
    speedHint: 'Changes the speaking speed. Applies from the next playback.',
    voiceHint: 'Choose an installed voice for the selected language.',
    textHint: 'Show or hide the written task.',
    euroHint: 'Enter whole euros.',
    centHint: 'Enter two digits from 0 to 99.',
    submitHint: 'Check the entered answer.',
    nextHint: 'Go to the next task.',
    skipHint: 'Skip this task and move on.',
    moreInfoLabel: 'More information',
    difficultyLabel: 'Difficulty',
    difficulty1: 'Level 1 · 50-cent steps',
    difficulty2: 'Level 2 · 10-cent steps',
    difficulty3: 'Level 3 · 5-cent steps',
    difficulty4: 'Level 4 · No restrictions',
  },
  es: {
    heading: 'Cálculo mental con audio',
    play: 'Reproducir',
    pause: 'Pausa',
    reset: 'Restablecer',
    speedLabel: 'Velocidad',
    showText: 'Mostrar el enunciado',
    hideText: 'Ocultar el enunciado',
    euroLabel: 'Euros',
    centLabel: 'Céntimos',
    submit: 'Comprobar',
    nextTask: 'Siguiente ejercicio',
    skipTask: 'Saltarse este ejercicio',
    recheck: 'Comprobar otra vez',
    correct: '¡Correcto! Muy bien.',
    wrong: 'No exactamente. Inténtalo de nuevo.',
    invalidEuro: 'Introduce una cantidad de euros válida.',
    invalidCent: 'Introduce una cantidad de céntimos de 0 a 99.',
    speechUnsupported: 'La salida de voz no es compatible con este navegador.',
    languageLabel: 'Idioma',
    voiceLabel: 'Voz',
    voiceAuto: 'Automática (mejor coincidencia)',
    noVoiceWarning:
      'No hay ninguna voz en español instalada: instala una voz en español en los ajustes del sistema o del navegador.',
    playHint: 'Escucha el ejercicio.',
    pauseHint: 'Pausa la reproducción.',
    resetHint: 'Borra la respuesta introducida.',
    speedHint: 'Cambia la velocidad de voz. Se aplica desde la próxima reproducción.',
    voiceHint: 'Elige una voz instalada para el idioma seleccionado.',
    textHint: 'Muestra u oculta el enunciado escrito.',
    euroHint: 'Introduce euros enteros.',
    centHint: 'Introduce dos dígitos de 0 a 99.',
    submitHint: 'Comprueba la respuesta introducida.',
    nextHint: 'Ir al siguiente ejercicio.',
    skipHint: 'Saltar este ejercicio y seguir.',
    moreInfoLabel: 'Más información',
    difficultyLabel: 'Dificultad',
    difficulty1: 'Nivel 1 · 50-Cent-Schritten',
    difficulty2: 'Nivel 2 · 10-Cent-Schritten',
    difficulty3: 'Nivel 3 · 5-Cent-Schritten',
    difficulty4: 'Nivel 4 · Sin restricción',
  },
}

export const SPEED_OPTIONS: ReadonlyArray<{ value: number; label: string }> = [
  { value: 0.75, label: '0.75×' },
  { value: 1, label: '1×' },
  { value: 1.25, label: '1.25×' },
  { value: 1.5, label: '1.5×' },
  { value: 2, label: '2×' },
]
