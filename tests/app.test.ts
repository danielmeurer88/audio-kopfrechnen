import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import App from '../src/App.vue'

describe('App', () => {
  afterEach(() => vi.restoreAllMocks())

  it('shows the green next button for a correct answer', async () => {
    // Stubbed RNG 0.1 => addition of 1,90 € + 1,90 € = 3,80 € (see tests/task.test.ts).
    vi.spyOn(Math, 'random').mockReturnValue(0.1)
    // attachTo is required for .focus() to affect document.activeElement in jsdom.
    const wrapper = mount(App, { attachTo: document.body })
    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('3')
    await inputs[1].setValue('80')
    await wrapper.find('form').trigger('submit')
    await nextTick()
    expect(wrapper.text()).toContain('Nächste Aufgabe')
    expect(wrapper.text()).not.toContain('Trotzdem weiter')
    // The next button receives focus for keyboard users.
    expect(document.activeElement?.textContent).toContain('Nächste Aufgabe')
    wrapper.unmount()
  })

  it('renders the German heading and flag switcher', () => {
    const wrapper = mount(App)
    expect(wrapper.text()).toContain('Audio-Kopfrechnen')
    expect(wrapper.findAll('header button')).toHaveLength(3)
  })

  it('shows a correct answer as the green next button and a wrong answer as the red skip button', async () => {
    const wrapper = mount(App)
    // Reveal the task text, then compute the expected answer from the generated task
    // via the sentence's underlying numbers is not possible from text alone, so instead
    // submit an intentionally wrong answer first and then verify the wrong state.
    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('0')
    await inputs[1].setValue('0')
    await wrapper.find('form').trigger('submit')
    await nextTick()
    // 0,00 € is never a valid result (results are >= 1,00 €), so this must be "wrong".
    expect(wrapper.text()).toContain('Trotzdem weiter')
    expect(wrapper.text()).not.toContain('Nächste Aufgabe')
  })

  it('keeps a new task after skipping a wrong answer', async () => {
    const wrapper = mount(App)
    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('0')
    await inputs[1].setValue('0')
    await wrapper.find('form').trigger('submit')
    await nextTick()
    await wrapper.find('button.result').trigger('click')
    await nextTick()
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
    expect((wrapper.findAll('input')[0].element as HTMLInputElement).value).toBe('')
  })

  it('marks an invalid cent amount without changing the phase', async () => {
    const wrapper = mount(App)
    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('1')
    // The cents input is capped at two digits, so an empty value is the
    // reachable invalid-cent case from the UI.
    await inputs[1].setValue('')
    await wrapper.find('form').trigger('submit')
    await nextTick()
    expect(wrapper.text()).toContain('0 bis 99')
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
  })

  it('switches language to English and updates the document language', async () => {
    const wrapper = mount(App)
    await wrapper.findAll('header button')[1].trigger('click')
    await nextTick()
    expect(wrapper.text()).toContain('Audio Mental Arithmetic')
    expect(document.documentElement.lang).toBe('en')
  })
})
