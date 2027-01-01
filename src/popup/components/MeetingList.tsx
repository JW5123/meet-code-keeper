import { useEffect, useState } from 'react'
import { Copy, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import type { Meeting, Meetings } from '../../domain/meeting'
import { search } from '../../domain/search'
import { read, watch } from '../../storage/meetings'
import ShowOnClick from './ShowOnClick'

interface Props {
  query: string
  notice: string
  change: (text: string) => void
  edit: (item: Meeting | null) => void
  remove: (item: Meeting) => void
}

export default function MeetingList({ query, notice, change, edit, remove }: Props) {
  const [items, setItems] = useState<Meetings>()
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  const [composition, setComposition] = useState<string>()
  const [feedback, setFeedback] = useState<{ id: string, ok: boolean }>()

  useEffect(() => {
    let version = 0
    async function refresh() {
      const current = ++version
      try {
        const data = await read()
        if (current !== version) return
        setItems(data)
        setFailed(false)
      } catch {
        if (current === version) setFailed(true)
      }
    }
    const stop = watch(refresh)
    refresh()
    return () => { version++; stop() }
  }, [retry])

  async function copy(item: Meeting) {
    try {
      await navigator.clipboard.writeText(item.code)
      setFeedback({ id: item.id, ok: true })
    } catch {
      setFeedback({ id: item.id, ok: false })
    }
  }

  const matches = search(items ?? [], composition ?? query)
  return (
    <>
      <header className="flex items-center justify-between">
        <h1><img src="/icons/48.png" width="26" alt="" />Meet Code Keeper</h1>
        <button className="primary" disabled={!items || failed} onClick={() => edit(null)}><Plus />新增會議</button>
      </header>
      <label className="relative">
        <Search className="absolute top-3 left-3 size-4 text-slate-500" />
        <input className="pl-9" aria-label="搜尋會議" placeholder="搜尋名稱或代碼" value={query}
          onCompositionStart={() => setComposition(query)}
          onCompositionEnd={() => setComposition(undefined)}
          onChange={e => { setFeedback(undefined); change(e.target.value) }} />
      </label>
      <ShowOnClick />
      {notice && <p role="status" className="text-teal-800">{notice}</p>}
      {failed ? <p role="alert">讀取失敗，請重試 <button onClick={() => setRetry(retry + 1)}>重試</button></p>
        : items && !matches.length ? <p className="py-8 text-center text-slate-500" role="status">
          {items.length ? '找不到符合的會議' : '尚無會議'}
        </p> : <ul className="divide-y divide-slate-200 overflow-y-auto">
          {matches.map(item => <li key={item.id} className="py-3 first:pt-1">
            <h2 className="text-base font-semibold wrap-anywhere">{item.name}</h2>
            <div className="flex items-center justify-between">
              <code className="select-all text-slate-600">{item.code}</code>
              <div className="flex text-xs">
                <button onClick={() => copy(item)}><Copy />複製</button>
                <button onClick={() => { setFeedback(undefined); edit(item) }}><Pencil />編輯</button>
                <button className="text-red-700" onClick={() => { setFeedback(undefined); remove(item) }}><Trash2 />刪除</button>
              </div>
            </div>
            {feedback?.id === item.id && <p role="status" className={feedback.ok ? 'text-teal-800' : 'text-red-700'}>
              {feedback.ok ? '已複製' : '複製失敗，請手動複製'}
            </p>}
          </li>)}
        </ul>}
    </>
  );
}
