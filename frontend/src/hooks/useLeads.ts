import { useEffect, useRef, useState } from 'react'
import { listLeads } from '../api/leads'
import type { LeadPage, StatusFilter } from '../api/leads'

type Query = { page: number; status: StatusFilter; id: number }

export function useLeads() {
  const activeId = useRef(0)
  const [query, setQuery] = useState<Query>({ page: 1, status: '', id: 0 })
  const [result, setResult] = useState<{ query: Query; data: LeadPage }>()
  const [failure, setFailure] = useState<{ id: number; message: string }>()

  useEffect(() => {
    const controller = new AbortController()
    const isActive = () => !controller.signal.aborted && activeId.current === query.id

    listLeads(query.page, query.status, controller.signal)
      .then((data) => {
        if (isActive()) setResult({ query, data })
      })
      .catch((error: unknown) => {
        if (isActive()) {
          setFailure({
            id: query.id,
            message: error instanceof Error ? error.message : 'Tente novamente em instantes.',
          })
        }
      })

    return () => controller.abort()
  }, [query])

  function load(page: number, status: StatusFilter) {
    activeId.current += 1
    setQuery({ page, status, id: activeId.current })
  }

  const error = failure?.id === query.id ? failure.message : null

  return {
    status: query.status,
    requestedPage: query.page,
    data: result?.query.status === query.status ? result.data : undefined,
    loading: result?.query.id !== query.id && error === null,
    error,
    changeStatus: (status: StatusFilter) => load(1, status),
    changePage: (page: number) => load(page, query.status),
    retry: () => load(query.page, query.status),
    refreshAfterCreate: () => load(1, ''),
  }
}
