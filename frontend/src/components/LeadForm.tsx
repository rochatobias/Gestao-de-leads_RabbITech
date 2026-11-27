import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, ChevronDown, CircleAlert, LoaderCircle, Plus, UserRoundPlus } from 'lucide-react'
import { createLead, ORIGENS } from '../api/leads'
import type { Lead, LeadInput, LeadOrigin } from '../api/leads'
import styles from './LeadForm.module.css'

type Fields = Omit<LeadInput, 'origem'> & { origem: LeadOrigin | '' }
type FieldErrors = Partial<Record<keyof Fields, string>>

const emptyFields: Fields = { nome: '', email: '', telefone: '', origem: '' }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(fields: Fields) {
  const errors: FieldErrors = {}
  if (!fields.nome) errors.nome = 'Informe o nome.'
  else if (fields.nome.length > 120) errors.nome = 'Use até 120 caracteres.'
  if (!emailPattern.test(fields.email)) errors.email = 'Informe um e-mail válido.'
  if (!fields.telefone) errors.telefone = 'Informe o telefone.'
  if (!fields.origem) errors.origem = 'Selecione a origem.'
  return errors
}

export function LeadForm({ onCreated }: { onCreated: (lead: Lead) => void }) {
  const [fields, setFields] = useState(emptyFields)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const sending = useRef(false)

  function change<K extends keyof Fields>(field: K, value: Fields[K]) {
    setFields((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setError('')
    setSuccess('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return

    const input: Fields = {
      nome: fields.nome.trim(),
      email: fields.email.trim(),
      telefone: fields.telefone.trim(),
      origem: fields.origem,
    }
    const errors = validate(input)
    const firstError = Object.keys(errors)[0]

    setFieldErrors(errors)
    setError('')
    setSuccess('')

    if (firstError || !input.origem) {
      const invalidField = firstError ? event.currentTarget.elements.namedItem(firstError) : null
      if (invalidField instanceof HTMLElement) invalidField.focus()
      return
    }

    sending.current = true
    setPending(true)

    try {
      const lead = await createLead({ ...input, origem: input.origem })
      setFields(emptyFields)
      setSuccess(`${lead.nome} foi cadastrado com sucesso.`)
      onCreated(lead)
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível cadastrar o lead.')
    } finally {
      sending.current = false
      setPending(false)
    }
  }

  const textFields = [
    { name: 'nome', label: 'Nome completo', type: 'text', autoComplete: 'name', placeholder: 'Ex. Ana Souza', maxLength: 120 },
    { name: 'email', label: 'E-mail', type: 'email', autoComplete: 'email', placeholder: 'ana@empresa.com' },
    { name: 'telefone', label: 'Telefone', type: 'tel', autoComplete: 'tel', placeholder: '(11) 99999-9999' },
  ] as const

  return (
    <section className={styles.card} aria-labelledby="novo-lead">
      <div className={styles.heading}>
        <span className={styles.icon}><UserRoundPlus size={20} aria-hidden="true" /></span>
        <h2 id="novo-lead">Novo lead</h2>
      </div>
      <form noValidate onSubmit={submit}>
        <fieldset className={styles.fields} disabled={pending} aria-label="Dados do lead">
          {textFields.map(({ name, label, type, autoComplete, placeholder, ...limits }) => (
            <div className={styles.field} key={name}>
              <label htmlFor={`lead-${name}`}>{label}</label>
              <input
                id={`lead-${name}`}
                name={name}
                type={type}
                autoComplete={autoComplete}
                placeholder={placeholder}
                spellCheck={name === 'email' ? false : undefined}
                required
                value={fields[name]}
                onChange={(event) => change(name, event.target.value)}
                aria-invalid={Boolean(fieldErrors[name])}
                aria-describedby={fieldErrors[name] ? `error-${name}` : undefined}
                {...limits}
              />
              {fieldErrors[name] && <span className={styles.fieldError} id={`error-${name}`}>{fieldErrors[name]}</span>}
            </div>
          ))}
          <div className={styles.field}>
            <label htmlFor="lead-origem">Origem</label>
            <div className={styles.select}>
              <select
                id="lead-origem"
                name="origem"
                value={fields.origem}
                onChange={(event) => {
                  const selected = ORIGENS.find((origin) => origin === event.target.value)
                  change('origem', selected ?? '')
                }}
                required
                aria-invalid={Boolean(fieldErrors.origem)}
                aria-describedby={fieldErrors.origem ? 'error-origem' : undefined}
              >
                <option value="">Selecione a origem</option>
                {ORIGENS.map((origem) => <option key={origem}>{origem}</option>)}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </div>
            {fieldErrors.origem && <span id="error-origem" className={styles.fieldError}>{fieldErrors.origem}</span>}
          </div>
        </fieldset>
        {error && (
          <div className={styles.error} role="alert">
            <CircleAlert size={18} aria-hidden="true" /> <span>{error}</span>
          </div>
        )}
        {success && (
          <div className={styles.success} role="status">
            <CheckCircle2 size={18} aria-hidden="true" /> <span>{success}</span>
          </div>
        )}
        <button className={styles.submit} type="submit" disabled={pending}>
          {pending
            ? <><LoaderCircle className={styles.spinner} size={18} aria-hidden="true" /> Cadastrando…</>
            : error
              ? 'Tentar novamente'
              : <><Plus size={18} aria-hidden="true" /> Cadastrar lead</>}
        </button>
      </form>
    </section>
  )
}
