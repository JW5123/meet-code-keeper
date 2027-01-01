import { useState } from 'react'
import type { Preference } from '../i18n'
import Settings from './components/Settings'
import type { Meeting } from '../domain/meeting'
import MeetingList from './components/MeetingList'
import MeetingForm from './components/MeetingForm'
import DeleteDialog from './components/DeleteDialog'

export default function App({ preference }: { preference: Preference }) {
  const [settings, setSettings] = useState(false)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Meeting | null>()
  const [deleting, setDeleting] = useState<Meeting>()
  const [notice, setNotice] = useState('')

  if (settings) return <Settings value={preference} back={() => setSettings(false)} />

  if (editing !== undefined) return <MeetingForm item={editing}
    cancel={() => setEditing(undefined)}
    saved={() => {
      if (editing) setNotice('updated')
      else setQuery('')
      setEditing(undefined)
    }} />

  return (
    <main>
      <MeetingList query={query} notice={notice}
        settings={() => setSettings(true)}
        change={text => { setNotice(''); setQuery(text) }}
        edit={item => { setNotice(''); setEditing(item) }}
        remove={item => { setNotice(''); setDeleting(item) }} />
      {deleting && <DeleteDialog item={deleting} close={() => setDeleting(undefined)} />}
    </main>
  );
}
