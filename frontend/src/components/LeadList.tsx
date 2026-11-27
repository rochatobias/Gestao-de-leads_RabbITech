import { ChevronDown, CircleAlert, Inbox, LoaderCircle, RefreshCw } from 'lucide-react'
import { STATUS } from '../api/leads'
import type { LeadPage, LeadStatus, StatusFilter } from '../api/leads'
import styles from './LeadList.module.css'

type Props = {
  data: LeadPage | undefined
  status: StatusFilter
  loading: boolean
  requestedPage: number
  error: string | null
  onStatusChange: (status: StatusFilter) => void
  onPageChange: (page: number) => void
  onRetry: () => void
}

const statusColors: Record<LeadStatus, string> = {
  Novo: styles.new,
  'Em contato': styles.inContact,
  Convertido: styles.converted,
}

const dateFormat = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
const numbers = new Intl.NumberFormat('pt-BR')

export function LeadList({ data, status, loading, requestedPage, error, onStatusChange, onPageChange, onRetry }: Props) {
  const displayedPage = data?.page ?? 1
  const firstItem = data && (data.page - 1) * data.limit + 1
  const lastItem = data && (data.page - 1) * data.limit + data.items.length
  const hasItems = Boolean(data?.items.length)

  return (
    <section className={styles.card} aria-labelledby="lista-leads">
      <div className={styles.header}>
        <h2 id="lista-leads">Lista de leads</h2>
        <div className={styles.filter}>
          <label htmlFor="lead-status-filter">Status</label>
          <div className={styles.select}>
            <select
              id="lead-status-filter"
              value={status}
              onChange={(event) => onStatusChange(STATUS.find((item) => item === event.target.value) ?? '')}
            >
              <option value="">Todos</option>
              {STATUS.map((item) => <option key={item}>{item}</option>)}
            </select>
            <ChevronDown aria-hidden="true" size={16} />
          </div>
        </div>
      </div>

      <div className={styles.loading} role="status">
        {loading && (
          <>
            <LoaderCircle className={styles.spinner} size={16} aria-hidden="true" />
            {data ? `Carregando página ${requestedPage}…` : 'Carregando leads…'}
          </>
        )}
      </div>
      {error && (
        <div className={styles.error}>
          <p role="alert"><CircleAlert size={18} aria-hidden="true" /> {error}</p>
          <button type="button" onClick={onRetry}>
            <RefreshCw size={15} aria-hidden="true" /> Tentar novamente
          </button>
        </div>
      )}

      <div aria-busy={loading}>
        {data && hasItems ? (
          <table className={styles.table} aria-labelledby="lista-leads" role="table">
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">Contato</th>
                <th scope="col" role="columnheader">Telefone</th>
                <th scope="col" role="columnheader">Origem</th>
                <th scope="col" role="columnheader">Status</th>
                <th scope="col" role="columnheader">Cadastro</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {data.items.map((lead) => (
                <tr key={lead.id} role="row">
                  <th scope="row" role="rowheader">
                    <span className={styles.name}>{lead.nome}</span>
                    <span className={styles.email}>{lead.email}</span>
                  </th>
                  <td role="cell" data-label="Telefone">{lead.telefone}</td>
                  <td role="cell" data-label="Origem">{lead.origem}</td>
                  <td role="cell" data-label="Status">
                    <span className={`${styles.badge} ${statusColors[lead.status]}`}>{lead.status}</span>
                  </td>
                  <td role="cell" data-label="Cadastro"><time dateTime={lead.criadoEm}>{dateFormat.format(new Date(lead.criadoEm))}</time></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : loading ? (
          <div className={styles.placeholder} aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => <div className={styles.placeholderRow} key={index}><span /><span /><span /></div>)}
          </div>
        ) : !error && (
          <div className={styles.empty}>
            <Inbox size={25} aria-hidden="true" />
            <p>Nenhum lead encontrado.</p>
          </div>
        )}
      </div>

      {data && (
        <footer className={styles.footer}>
          <span className={styles.count} aria-live="polite">
            {hasItems && firstItem !== undefined && lastItem !== undefined
              ? `${numbers.format(firstItem)}–${numbers.format(lastItem)} de ${numbers.format(data.total)} leads`
              : '0 leads nesta página'}
          </span>
          <nav className={styles.pages} aria-label="Paginação de leads">
            <button type="button" onClick={() => onPageChange(displayedPage - 1)} disabled={loading || displayedPage <= 1}>Anterior</button>
            <span aria-label={`Página ${displayedPage} de ${data.totalPages}`}>{displayedPage} / {data.totalPages}</span>
            <button type="button" onClick={() => onPageChange(displayedPage + 1)} disabled={loading || displayedPage >= data.totalPages}>Próxima</button>
          </nav>
        </footer>
      )}
    </section>
  )
}
