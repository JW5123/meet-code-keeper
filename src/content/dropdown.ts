import type { Meetings } from '../domain/meeting'
import { search } from '../domain/search'
import { autofill } from './autofill'
import { detectInput } from './detectInput'
import css from './dropdown.css?inline'
import { i18n } from '../i18n'

export function bindMenu(input: HTMLInputElement, data: () => Meetings | undefined,
  retry: () => void, showOnClick: () => boolean) {
  const host = document.createElement('div')
  const shadow = host.attachShadow({ mode: 'open' })
  const style = document.createElement('style')
  style.textContent = css
  const menu = document.createElement('section')
  menu.setAttribute('aria-label', 'Meet Code Keeper')
  menu.hidden = true
  shadow.append(style, menu)
  document.body.append(host)

  let composing = false
  let filling = false
  const controller = new AbortController()
  const options = { signal: controller.signal }

  function close() {
    menu.hidden = true
  }

  function position() {
    if (menu.hidden) return
    const rect = input.getBoundingClientRect()
    const above = rect.top - 10
    const below = innerHeight - rect.bottom - 10
    menu.style.width = rect.width + 'px'
    menu.style.left = rect.left + 'px'
    const up = below < Math.min(320, menu.scrollHeight) && above > below
    menu.style.maxHeight = Math.max(0, Math.min(320, up ? above : below)) + 'px'
    menu.style.top = (up ? rect.top - 5 - menu.offsetHeight : rect.bottom + 5) + 'px'
  }

  function button(label: string, action: () => void) {
    const row = document.createElement('button')
    row.type = 'button'
    row.textContent = label
    row.onmousedown = event => event.preventDefault()
    row.onclick = action
    menu.append(row)
    return row
  }

  function render() {
    if (composing || filling) return
    if (detectInput() !== input) return close()
    const items = data()
    menu.lang = i18n.language
    const matches = search(items ?? [], input.value)
    menu.replaceChildren()
    if (!matches.length) {
      const status = document.createElement('p')
      status.role = 'status'
      status.textContent = i18n.t(!items ? 'readFailed' : items.length ? 'noMatch' : 'emptyMenu')
      menu.append(status)
      if (!items) button(i18n.t('retry'), retry)
    }
    for (const item of matches) {
      const row = button(item.name, () => {
        if (composing) return
        filling = true
        try {
          input.focus({ preventScroll: true })
          autofill(input, item.code)
        } finally {
          close()
          filling = false
        }
      })
      const code = document.createElement('code')
      code.textContent = item.code
      row.append(code)
    }
    menu.hidden = false
    menu.scrollTop = 0
    position()
  }

  function openIfFocused() {
    if (showOnClick() && document.activeElement === input) render()
  }

  function onInput() {
    if (!showOnClick() && !input.value.trim()) return close()
    render()
  }

  input.addEventListener('focus', openIfFocused, options)
  input.addEventListener('click', openIfFocused, options)
  input.addEventListener('input', event => {
    if (!(event as InputEvent).isComposing) onInput()
  }, options)
  input.addEventListener('compositionstart', () => { composing = true }, options)
  input.addEventListener('compositionend', () => {
    composing = false
    if (document.activeElement === input) onInput()
  }, options)
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.isComposing && !menu.hidden) {
      e.preventDefault()
      close()
    }
  }, { ...options, capture: true })
  document.addEventListener('pointerdown', e => {
    if (!e.composedPath().includes(host) && e.target !== input) close()
  }, { ...options, capture: true })
  document.addEventListener('focusout', e => {
    if ((e.target === input || e.target === host) && e.relatedTarget !== host && e.relatedTarget !== input) close()
  }, options)
  window.addEventListener('scroll', position, { ...options, capture: true })
  window.addEventListener('resize', position, options)
  const sizes = new ResizeObserver(position)
  sizes.observe(input)
  openIfFocused()
  return {
    close,
    openIfFocused,
    refresh() { if (!menu.hidden) render() },
    dispose() {
      controller.abort()
      sizes.disconnect()
      host.remove()
    },
  }
}
