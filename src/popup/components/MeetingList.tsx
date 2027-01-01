import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import { Copy, Pencil, Plus, Search, Settings, Trash2 } from 'lucide-react'
import type { Meeting, Meetings } from '../../domain/meeting'
import { search } from '../../domain/search'
import { read, watch } from '../../storage/meetings'

interface Props {
  settings: () => void
  query: string
  notice: string
  change: (text: string) => void
  edit: (item: Meeting | null) => void
  remove: (item: Meeting) => void
}

export default function MeetingList({ query, notice, change, edit, remove, settings }: Props) {
  const { t } = useTranslation()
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
        <button onClick={settings} aria-label={t('settings')} title={t('settings')}><Settings /></button>
      </header>
      <div className="flex items-center gap-2">
        <label className="relative min-w-0 flex-1">
          <Search className="absolute top-3 left-3 size-4 text-slate-500" />
          <input className="pl-9" aria-label={t('search')} placeholder={t('placeholder')} value={query}
            onCompositionStart={() => setComposition(query)}
            onCompositionEnd={() => setComposition(undefined)}
            onChange={e => { setFeedback(undefined); change(e.target.value) }} />
        </label>
        <button className="primary shrink-0" disabled={!items || failed} onClick={() => edit(null)}><Plus />{t('add')}</button>
      </div>
      {notice && <p role="status" className="text-teal-800">{t(notice)}</p>}
      {failed ? <p role="alert">{t('readFailed')} <button onClick={() => setRetry(retry + 1)}>{t('retry')}</button></p>
        : items && !matches.length ? <p className="py-8 text-center text-slate-500" role="status">
          {items.length ? t('noMatch') : t('empty')}
        </p> : <ul className="divide-y divide-slate-200 overflow-y-auto">
          {matches.map(item => <li key={item.id} className="py-3 first:pt-1">
            <h2 className="text-base font-semibold wrap-anywhere">{item.name}</h2>
            <div className="flex items-center justify-between">
              <code className="select-all text-slate-600">{item.code}</code>
              <div className="flex text-xs">
                <button onClick={() => copy(item)}><Copy />{t('copy')}</button>
                <button onClick={() => { setFeedback(undefined); edit(item) }}><Pencil />{t('edit')}</button>
                <button className="text-red-700" onClick={() => { setFeedback(undefined); remove(item) }}><Trash2 />{t('delete')}</button>
              </div>
            </div>
            {feedback?.id === item.id && <p role="status" className={feedback.ok ? 'text-teal-800' : 'text-red-700'}>
              {feedback.ok ? t('copied') : t('copyFailed')}
            </p>}
          </li>)}
        </ul>}
    </>
  );
}
