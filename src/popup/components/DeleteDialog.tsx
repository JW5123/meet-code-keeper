import { useEffect, useRef, useState } from 'react'
import type { Meeting } from '../../domain/meeting'
import { read, write } from '../../storage/meetings'

export default function DeleteDialog({ item, close }: { item: Meeting, close: () => void }) {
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
      if (!items.some(m => m.id === item.id)) return setFailure('找不到此會議，請取消後重試')
      await write(items.filter(m => m.id !== item.id))
      close()
    } catch {
      setFailure(reading ? '讀取失敗，請重試' : '刪除失敗，請重試')
    } finally {
      setBusy(false)
    }
  }

  return <dialog ref={dialog} aria-labelledby="title" onCancel={event => {
    event.preventDefault()
    if (!busy) close()
  }}>
    <h1 id="title">刪除會議？</h1>
    <p className="mt-3 wrap-anywhere">{item.name}</p>
    <code>{item.code}</code>
    {failure && <p role="alert">{failure}</p>}
    <footer className="mt-5 flex justify-end gap-3">
      <button disabled={busy} onClick={close}>取消</button>
      <button disabled={busy} className="bg-red-700 text-white hover:bg-red-800" onClick={remove}>確認刪除</button>
    </footer>
  </dialog>
}
