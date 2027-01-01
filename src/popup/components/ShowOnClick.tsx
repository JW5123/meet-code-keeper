import { useEffect, useState } from 'react'
import { watchShowOnClick } from '../../storage/showOnClick'

export default function ShowOnClick() {
  const [enabled, setEnabled] = useState<boolean>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => watchShowOnClick(value => {
    setEnabled(value)
    setError('')
  }, () => setError('無法讀取設定')), [retry])

  async function toggle() {
    setBusy(true)
    setError('')
    try {
      await chrome.storage.local.set({ showOnClick: !enabled })
    } catch {
      setError('設定儲存失敗，請重試')
    } finally {
      setBusy(false)
    }
  }

  return <div>
    <button type="button" role="switch" aria-checked={enabled ?? false}
      disabled={busy || enabled === undefined} onClick={toggle}
      className="group w-full justify-between text-slate-700">
      點擊 Meet 輸入框時顯示會議代碼
      <span className="flex h-5 w-9 rounded-full bg-slate-400 p-0.5 group-aria-checked:bg-teal-800">
        <span className="size-4 rounded-full bg-white shadow-sm group-aria-checked:translate-x-4" />
      </span>
    </button>
    {error && <p role="alert">{error}
      {enabled === undefined && <button onClick={() => setRetry(retry + 1)}>重試</button>}
    </p>}
  </div>
}
