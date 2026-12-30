import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import LanguageSwitcher from '../src/components/LanguageSwitcher.vue'
import DifficultySelector from '../src/components/DifficultySelector.vue'
import PlaybackControls from '../src/components/PlaybackControls.vue'
import AnswerForm from '../src/components/AnswerForm.vue'
import { STRINGS } from '../src/lib/i18n'

describe('LanguageSwitcher', () => {
  it('marks the active language and emits on click', async () => {
    const wrapper = mount(LanguageSwitcher, {
      props: { language: 'de', strings: STRINGS.de },
    })
    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(3)
    expect(buttons[0].attributes('aria-pressed')).toBe('true')
    await buttons[2].trigger('click')
    expect(wrapper.emitted('select')).toEqual([['es']])
  })
})

describe('PlaybackControls', () => {
  const fakeVoices = [
    { name: 'Anna', lang: 'de-DE' },
    { name: 'Jonas', lang: 'de-AT' },
  ] as SpeechSynthesisVoice[]
  const base = {
    isPlaying: false,
    isPaused: false,
    supported: true,
    speed: 1,
    voices: fakeVoices,
    selectedVoice: '',
    voiceAvailable: true,
    voicesLoaded: true,
    strings: STRINGS.de,
  }

  it('shows Play when idle and Pause while playing', () => {
    expect(mount(PlaybackControls, { props: base }).text()).toContain('Abspielen')
    expect(mount(PlaybackControls, { props: { ...base, isPlaying: true } }).text()).toContain('Pause')
  })

  it('emits play-pause, reset and speed changes', async () => {
    const wrapper = mount(PlaybackControls, { props: base })
    await wrapper.findAll('button')[0].trigger('click')
    await wrapper.findAll('button')[1].trigger('click')
    await wrapper.find('select').setValue(1.5)
    expect(wrapper.emitted('play-pause')).toHaveLength(1)
    expect(wrapper.emitted('reset')).toHaveLength(1)
    expect(wrapper.emitted('update:speed')).toEqual([[1.5]])
  })

  it('disables play when speech is unsupported', () => {
    const wrapper = mount(PlaybackControls, { props: { ...base, supported: false } })
    expect((wrapper.findAll('button')[0].element as HTMLButtonElement).disabled).toBe(true)
    expect(wrapper.text()).toContain('nicht unterstützt')
  })

  it('lists the language voices plus an automatic option and emits the selection', async () => {
    const wrapper = mount(PlaybackControls, { props: base })
    const selects = wrapper.findAll('select')
    expect(selects).toHaveLength(2)
    const voiceSelect = selects[1]
    expect(voiceSelect.text()).toContain('Automatisch')
    expect(voiceSelect.text()).toContain('Anna (de-DE)')
    expect(voiceSelect.text()).toContain('Jonas (de-AT)')
    await voiceSelect.setValue('Jonas')
    expect(wrapper.emitted('update:voice')).toEqual([['Jonas']])
  })

  it('warns only once voices have loaded and none match the language', () => {
    const noVoices = { ...base, voices: [], voiceAvailable: false }
    expect(mount(PlaybackControls, { props: noVoices }).text()).toContain('Keine deutsche Stimme')
    expect(mount(PlaybackControls, { props: { ...noVoices, voicesLoaded: false } }).text()).not.toContain(
      'Keine deutsche Stimme',
    )
  })
})

describe('AnswerForm', () => {
  const base = {
    strings: STRINGS.en,
    phase: 'answering' as const,
    euro: '',
    cent: '',
    euroInvalid: false,
    centInvalid: false,
  }

  it('shows the submit button while answering', () => {
    const wrapper = mount(AnswerForm, { props: base })
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
    expect(wrapper.findAll('input')).toHaveLength(2)
  })

  it('shows the green next button when correct and emits next', async () => {
    const wrapper = mount(AnswerForm, { props: { ...base, phase: 'correct' as const } })
    const button = wrapper.find('button.result')
    expect(button.text()).toContain('Next task')
    await button.trigger('click')
    expect(wrapper.emitted('next')).toHaveLength(1)
  })

  it('shows the red recheck button when wrong and emits recheck', async () => {
    const wrapper = mount(AnswerForm, { props: { ...base, phase: 'wrong' as const } })
    const button = wrapper.find('button.result')
    expect(button.text()).toContain('Check again')
    await button.trigger('click')
    expect(wrapper.emitted('recheck')).toHaveLength(1)
  })

  it('renders no skip button in the wrong actions and one always-visible skip button in row 1', async () => {
    const wrapper = mount(AnswerForm, { props: { ...base, phase: 'wrong' as const } })
    expect(wrapper.find('button.skip').exists()).toBe(false)
    const row1 = mount(PlaybackControls, {
      props: {
        isPlaying: false,
        isPaused: false,
        supported: true,
        speed: 1,
        voices: [],
        selectedVoice: '',
        voiceAvailable: true,
        voicesLoaded: true,
        strings: STRINGS.de,
      },
    })
    const skipButton = row1.find('button.skip')
    expect(skipButton.exists()).toBe(true)
    expect((skipButton.element as HTMLButtonElement).disabled).toBe(false)
    await skipButton.trigger('click')
    expect(row1.emitted('skip')).toHaveLength(1)
  })

  it('caps the cents input at two digits', async () => {
    const wrapper = mount(AnswerForm, { props: base })
    const centInput = wrapper.find('#cent-input')
    expect(centInput.attributes('maxlength')).toBe('2')
    expect(centInput.attributes('pattern')).toBe('[0-9]{0,2}')
    await centInput.setValue('123')
    expect(wrapper.emitted('update:cent')?.at(-1)).toEqual(['12'])
  })
})

describe('DifficultySelector', () => {
  it('marks the active level and emits on change', async () => {
    const wrapper = mount(DifficultySelector, {
      props: { difficulty: '2', strings: STRINGS.de },
    })
    const select = wrapper.find('select')
    expect(select.element.value).toBe('2')
    expect(wrapper.find('label').text()).toBe('Schwierigkeit')
    await select.setValue('3')
    expect(wrapper.emitted('select')).toEqual([['3']])
  })

  it('renders every level label for each language', () => {
    for (const lang of ['de', 'en', 'es'] as const) {
      const wrapper = mount(DifficultySelector, {
        props: { difficulty: '1', strings: STRINGS[lang] },
      })
      const text = wrapper.find('select').text()
      expect(text).toContain(lang === 'de' ? 'Level 1' : lang === 'en' ? 'Level 1' : 'Nivel 1')
      expect(text).toContain(lang === 'es' ? 'Sin restricción' : lang === 'en' ? 'No restrictions' : 'Keine Beschränkung')
    }
  })
})
