import { useLayoutEffect, useState } from 'react'
import { Moon, Rabbit, Sun } from 'lucide-react'
import { LeadForm } from './components/LeadForm'
import { LeadList } from './components/LeadList'
import { useLeads } from './hooks/useLeads'
import styles from './App.module.css'

type Theme = 'light' | 'dark'
const themeKey = 'rabbitech-theme'
const systemTheme = '(prefers-color-scheme: dark)'

function savedTheme(): Theme | null {
  try {
    const theme = localStorage.getItem(themeKey)
    return theme === 'light' || theme === 'dark' ? theme : null
  } catch {
    return null
  }
}

export function App() {
  const leads = useLeads()
  const [preference, setPreference] = useState(savedTheme)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(systemTheme).matches)
  const theme = preference ?? (systemDark ? 'dark' : 'light')

  useLayoutEffect(() => {
    const media = window.matchMedia(systemTheme)
    const sync = () => setSystemDark(media.matches)
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      getComputedStyle(document.documentElement).getPropertyValue('--background').trim(),
    )
  }, [theme])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setPreference(next)
    try {
      localStorage.setItem(themeKey, next)
    } catch {
      // The choice still applies to this page when storage is unavailable.
    }
  }

  return (
    <>
      <a className={styles.skip} href="#conteudo">Ir para o conteúdo</a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <span className={styles.brandMark}><Rabbit size={23} aria-hidden="true" /></span>
          <span className={styles.brand} translate="no">RabbITech</span>
          <span className={styles.area}>Gestão comercial</span>
          <button
            type="button"
            className={styles.themeToggle}
            aria-label="Tema escuro"
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
          </button>
        </div>
      </header>
      <main className={styles.main} id="conteudo">
        <div className={styles.intro}>
          <h1>Leads</h1>
          <p>Cadastre e acompanhe seus contatos comerciais.</p>
        </div>
        <div className={styles.workspace}>
          <LeadForm onCreated={leads.refreshAfterCreate} />
          <LeadList
            data={leads.data}
            status={leads.status}
            loading={leads.loading}
            requestedPage={leads.requestedPage}
            error={leads.error}
            onStatusChange={leads.changeStatus}
            onPageChange={leads.changePage}
            onRetry={leads.retry}
          />
        </div>
      </main>
    </>
  )
}
