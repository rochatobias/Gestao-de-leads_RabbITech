export const ORIGENS = ['Site', 'Indicação', 'Evento'] as const
export const STATUS = ['Novo', 'Em contato', 'Convertido'] as const

export type LeadOrigin = (typeof ORIGENS)[number]
export type LeadStatus = (typeof STATUS)[number]
export type StatusFilter = LeadStatus | ''

export interface LeadInput {
  nome: string
  email: string
  telefone: string
  origem: LeadOrigin
}

export interface Lead extends LeadInput {
  id: string
  status: LeadStatus
  criadoEm: string
}

export interface LeadPage {
  items: Lead[]
  page: number
  limit: number
  total: number
  totalPages: number
}

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(new URL(path, baseUrl), options)
  } catch (error) {
    if (options?.signal?.aborted) throw error
    throw new Error('Não foi possível conectar à API. Confira se ela está rodando e tente novamente.')
  }

  const payload: unknown = await response.json().catch(() => null)
  if (typeof payload === 'object' && payload !== null) {
    if ('error' in payload) {
      const { error } = payload
      if (typeof error === 'object' && error !== null && 'message' in error &&
          typeof error.message === 'string' && error.message.trim()) {
        throw new Error(error.message)
      }
    } else if (response.ok && 'data' in payload && typeof payload.data === 'object' && payload.data !== null) {
      return payload.data as T
    }
  }
  throw new Error('A API retornou uma resposta inesperada. Tente novamente.')
}

export function listLeads(page: number, status: StatusFilter, signal: AbortSignal) {
  const query = new URLSearchParams({ page: String(page), limit: '10' })
  if (status) query.set('status', status)
  return request<LeadPage>('/leads?' + query, { signal })
}

export function createLead(input: LeadInput) {
  return request<Lead>('/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
}
