import type { Meetings } from './meeting'

export function search(items: Meetings, query: string) {
  const term = query.trim().toLowerCase()
  const letters = term.replaceAll('-', '')
  return items.filter(({ name, code }) =>
    name.toLowerCase().includes(term) || (letters && code.replaceAll('-', '').includes(letters))
  ).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
