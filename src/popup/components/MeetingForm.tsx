import { useTranslation } from 'react-i18next'
import { useRef, useState, type FormEvent } from 'react'
import type { Meeting } from '../../domain/meeting'
import { validate } from '../../domain/validation'
import { read, write } from '../../storage/meetings'

interface Props {
  item: Meeting | null
  cancel: () => void
  saved: () => void
}

export default function MeetingForm({ item, cancel, saved }: Props) {
  const { t } = useTranslation()
  const name = useRef<HTMLInputElement>(null)
  const code = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<{ name: string, code: string, duplicateName?: string }>({ name: '', code: '' })
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setFailure('')
    setErrors({ name: '', code: '' })
    let reading = true
    try {
      const items = await read()
      reading = false
      const current = items.find(m => m.id === item?.id)
      if (item && !current) return setFailure('missing')
      const result = validate(name.current!.value, code.current!.value, items, item?.id)
      if (result.errors) {
        setErrors(result.errors)
        const field = result.errors.name ? name : code
        field.current?.focus()
        return
      }
      const now = new Date().toISOString()
      const updated = { ...result.value, updatedAt: now }
      await write(current
        ? items.map(m => m.id === current.id ? { ...m, ...updated } : m)
        : [{ ...updated, id: crypto.randomUUID(), createdAt: now }, ...items])
      saved()
    } catch {
      setFailure(reading ? 'readFailed' : 'saveFailed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main>
      <h1>{item ? t('editMeeting') : t('add')}</h1>
      <form className="grid gap-4" onSubmit={submit} autoComplete="off">
        <div>
          <label htmlFor="name">{t('name')}</label>
          <input className="mt-1" autoFocus id="name" ref={name} readOnly={busy} defaultValue={item?.name}
            aria-invalid={!!errors.name} aria-describedby="name-error" />
          <p role="alert" id="name-error">{errors.name && t(errors.name)}</p>
        </div>
        <div>
          <label htmlFor="code">{t('code')}</label>
          <input className="mt-1" id="code" ref={code} readOnly={busy} defaultValue={item?.code}
            aria-invalid={!!errors.code} aria-describedby="code-error" />
          <p role="alert" className="wrap-anywhere" id="code-error">{errors.code && t(errors.code, { name: errors.duplicateName })}</p>
        </div>
        {failure && <p role="alert">{t(failure)}</p>}
        <footer className="flex justify-end gap-3">
          <button type="button" disabled={busy} onClick={cancel}>{t('cancel')}</button>
          <button className="primary" disabled={busy}>{t('save')}</button>
        </footer>
      </form>
    </main>
  );
}
