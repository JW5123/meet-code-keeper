import { createInstance } from 'i18next'
import { resources } from './resources'

export const languages = { 'zh-Hant': '繁體中文', en: 'English', ja: '日本語' }
export type Preference = 'auto' | keyof typeof languages

export function resolveLanguage(preference: Preference, browser: string) {
  if (preference !== 'auto') return preference
  const base = browser.toLowerCase().split(/[-_]/)[0]
  if (base === 'zh') return 'zh-Hant'
  return base === 'ja' ? 'ja' : 'en'
}

export const i18n = createInstance()
i18n.init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  initAsync: false,
})

export function watchLanguage(update: (value: Preference) => void) {
  let preference: Preference = 'auto'
  let pending = true
  function apply(value: unknown) {
    preference = value === 'en' || value === 'ja' || value === 'zh-Hant' ? value : 'auto'
    const language = resolveLanguage(preference, chrome.i18n.getUILanguage())
    if (language !== i18n.language) i18n.changeLanguage(language)
    update(preference)
  }
  function changed(changes: Record<string, chrome.storage.StorageChange>) {
    if ('language' in changes) {
      pending = false
      apply(changes.language.newValue)
    }
  }
  function detect() {
    if (!pending && preference === 'auto') apply('auto')
  }
  chrome.storage.local.onChanged.addListener(changed)
  window.addEventListener('languagechange', detect)
  chrome.storage.local.get('language').catch(() => ({ language: 'auto' })).then(({ language }) => {
    if (!pending) return
    pending = false
    apply(language)
  })
  return () => {
    pending = false
    chrome.storage.local.onChanged.removeListener(changed)
    window.removeEventListener('languagechange', detect)
  }
}
