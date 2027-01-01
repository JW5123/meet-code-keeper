import { useState } from 'react'
import type { Meeting } from '../domain/meeting'
import MeetingList from './components/MeetingList'
import MeetingForm from './components/MeetingForm'
import DeleteDialog from './components/DeleteDialog'

export default function App() {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Meeting | null>()
  const [deleting, setDeleting] = useState<Meeting>()
  const [notice, setNotice] = useState('')

  if (editing !== undefined) return <MeetingForm item={editing}
    cancel={() => setEditing(undefined)}
    saved={() => {
      if (editing) setNotice('已更新')
      else setQuery('')
      setEditing(undefined)
    }} />

  return (
    <main>
      <MeetingList query={query} notice={notice}
        change={text => { setNotice(''); setQuery(text) }}
        edit={item => { setNotice(''); setEditing(item) }}
        remove={item => { setNotice(''); setDeleting(item) }} />
      {deleting && <DeleteDialog item={deleting} close={() => setDeleting(undefined)} />}
    </main>
  );
}
