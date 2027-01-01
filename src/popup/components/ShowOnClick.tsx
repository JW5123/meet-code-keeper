import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { watchShowOnClick } from '../../storage/showOnClick'

export default function ShowOnClick() {
  const { t } = useTranslation()
  const [enabled, setEnabled] = useState<boolean>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => watchShowOnClick(value => {
    setEnabled(value)
    setError('')
  }, () => setError('settingReadFailed')), [retry])

  async function toggle() {
    setBusy(true)
    setError('')
    try {
      await chrome.storage.local.set({ showOnClick: !enabled })
    } catch {
      setError('settingSaveFailed')
    } finally {
      setBusy(false)
    }
  }

  return <div>
    <button type="button" role="switch" aria-checked={enabled ?? false}
      disabled={busy || enabled === undefined} onClick={toggle}
      className="group w-full justify-between gap-4 rounded-xl border border-slate-200 px-4 py-3 text-left text-slate-700">
      {t('showOnClick')}
      <span className="flex h-5 w-9 shrink-0 rounded-full bg-slate-400 p-0.5 group-aria-checked:bg-teal-800">
        <span className="size-4 rounded-full bg-white shadow-sm group-aria-checked:translate-x-4" />
      </span>
    </button>
    {error && <p role="alert">{t(error)}
      {enabled === undefined && <button onClick={() => setRetry(retry + 1)}>{t('retry')}</button>}
    </p>}
  </div>
}
