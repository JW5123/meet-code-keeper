import type { Meetings } from './meeting'

export function normalizeCode(raw: string): string | undefined {
  let value = raw.trim()
  if (/^https:\/\//i.test(value)) {
    try {
      const url = new URL(value)
      if (url.hostname !== 'meet.google.com' || url.username || url.password || url.port ||
          !/^https:\/\/meet\.google\.com(?::0*443)?\/[a-z-]+\/?(?:[?#]|$)/i.test(value)) return
      value = url.pathname.slice(1).replace(/\/$/, '')
    } catch {
      return
    }
  }
  if (!/^(?:[a-z]{10}|[a-z]{3}-[a-z]{4}-[a-z]{3})$/i.test(value)) return
  const code = value.toLowerCase().replaceAll('-', '')
  return [code.slice(0, 3), code.slice(3, 7), code.slice(7)].join('-')
}

export function validName(name: string) {
  return name.trim().length > 0 && Array.from(name.trim()).length <= 60
}

export function validate(name: string, raw: string, items: Meetings, id?: string) {
  const code = normalizeCode(raw)
  const duplicate = items.find(item => item.id !== id && item.code === code)
  const errors = {
    name: validName(name) ? '' : '請輸入 1～60 字的會議名稱',
    code: !code ? '請輸入有效的 Meet 代碼或網址' :
      duplicate ? '此代碼已儲存為「' + duplicate.name + '」' : '',
  }
  if (!code || errors.name || errors.code) return { errors }
  return { value: { name: name.trim(), code } }
}
