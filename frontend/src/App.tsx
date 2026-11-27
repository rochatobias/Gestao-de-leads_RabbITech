import { Rabbit } from 'lucide-react'
import { LeadForm } from './components/LeadForm'
import { LeadList } from './components/LeadList'
import { useLeads } from './hooks/useLeads'
import styles from './App.module.css'

export function App() {
  const leads = useLeads()

  return (
    <>
      <a className={styles.skip} href="#conteudo">Ir para o conteúdo</a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <span className={styles.brandMark}><Rabbit size={23} aria-hidden="true" /></span>
          <span className={styles.brand} translate="no">RabbITech</span>
          <span className={styles.area}>Gestão comercial</span>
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
