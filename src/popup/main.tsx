import { createRoot } from 'react-dom/client'
import { I18nextProvider } from 'react-i18next'
import { i18n, watchLanguage } from '../i18n'
import App from './App'
import './styles.css'

const root = createRoot(document.getElementById('root')!)
watchLanguage(preference => {
  document.documentElement.lang = i18n.language
  root.render(<I18nextProvider i18n={i18n}><App preference={preference} /></I18nextProvider>)
})
