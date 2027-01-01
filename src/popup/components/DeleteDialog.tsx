import { useTranslation } from 'react-i18next'
import { useEffect, useRef, useState } from 'react'
import type { Meeting } from '../../domain/meeting'
import { read, write } from '../../storage/meetings'

export default function DeleteDialog({ item, close }: { item: Meeting, close: () => void }) {
  const { t } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')

  useEffect(() => { dialog.current?.showModal() }, [])

  async function remove() {
    if (busy) return
    setBusy(true)
    setFailure('')
    let reading = true
    try {
      const items = await read()
      reading = false
      if (!items.some(m => m.id === item.id)) return setFailure('missing')
      await write(items.filter(m => m.id !== item.id))
      close()
    } catch {
      setFailure(reading ? 'readFailed' : 'deleteFailed')
    } finally {
      setBusy(false)
    }
  }

  return <dialog ref={dialog} aria-labelledby="title" onCancel={event => {
    event.preventDefault()
    if (!busy) close()
  }}>
    <h1 id="title">{t('deleteTitle')}</h1>
    <p className="mt-3 wrap-anywhere">{item.name}</p>
    <code>{item.code}</code>
    {failure && <p role="alert">{t(failure)}</p>}
    <footer className="mt-5 flex justify-end gap-3">
      <button disabled={busy} onClick={close}>{t('cancel')}</button>
      <button disabled={busy} className="bg-red-700 text-white hover:bg-red-800" onClick={remove}>{t('confirmDelete')}</button>
    </footer>
  </dialog>
}
