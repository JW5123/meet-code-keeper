import type { Meetings } from '../domain/meeting'
import { normalizeCode, validName } from '../domain/validation'

function timestamp(value: unknown) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString() === value
}

export function parse(data: unknown): Meetings {
  if (data === undefined) return []
  const ids = new Set<string>()
  const codes = new Set<string>()
  if (!Array.isArray(data)) throw Error('Invalid list')
  for (const m of data) {
    if (!m || Object.keys(m).length !== 5 ||
        typeof m.id !== 'string' || !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(m.id) ||
        typeof m.name !== 'string' || !validName(m.name) || m.name !== m.name.trim() ||
        typeof m.code !== 'string' || normalizeCode(m.code) !== m.code ||
        !timestamp(m.createdAt) || !timestamp(m.updatedAt) || ids.has(m.id) || codes.has(m.code)) {
      throw Error('Invalid meeting')
    }
    ids.add(m.id)
    codes.add(m.code)
  }
  return data
}

export async function read() {
  return parse((await chrome.storage.local.get('meetings')).meetings)
}

export function write(items: Meetings) {
  return chrome.storage.local.set({ meetings: parse(items) })
}

export function watch(refresh: () => void) {
  const listener = (changes: Record<string, unknown>, area: string) => {
    if (area === 'local' && 'meetings' in changes) refresh()
  }
  chrome.storage.onChanged.addListener(listener)
  return () => chrome.storage.onChanged.removeListener(listener)
}
