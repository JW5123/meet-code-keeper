import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Check } from 'lucide-react'
import { languages, type Preference } from '../../i18n'
import ShowOnClick from './ShowOnClick'

export default function Settings({ value, back }: { value: Preference, back: () => void }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function select(language: string) {
    setBusy(true)
    setFailed(false)
    try {
      await chrome.storage.local.set({ language })
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return <main>
    <header className="flex items-center gap-2">
      <button aria-label={t('back')} title={t('back')} onClick={back}><ArrowLeft /></button>
      <h1>{t('settings')}</h1>
    </header>
    <fieldset disabled={busy}>
      <legend className="mb-2 font-medium text-slate-600">{t('language')}</legend>
      <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200">
        {Object.entries({ auto: t('auto'), ...languages }).map(([key, label]) =>
          <label key={key} className="flex cursor-pointer items-center justify-between px-4 py-3 hover:bg-slate-50 has-checked:bg-teal-50 has-checked:text-teal-900 focus-within:inset-ring-2 focus-within:inset-ring-teal-700">
            <input className="sr-only" type="radio" name="language" value={key}
              checked={value === key} onChange={() => select(key)} />
            <span lang={key === 'auto' ? undefined : key}>{label}</span>
            {value === key && <Check className="size-4 text-teal-800" />}
          </label>
        )}
      </div>
    </fieldset>
    {failed && <p role="alert">{t('saveFailed')}</p>}
    <ShowOnClick />
  </main>
}
