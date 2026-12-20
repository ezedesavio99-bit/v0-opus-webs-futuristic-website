"use client"

import { useCallback, useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import type { LeadPage, PackSnapshot } from "@/lib/opus-connect/leads"
import { leadStatuses, statusLabels, type LeadStatus } from "@/lib/opus-connect/schema"
import { formatPrice } from "@/lib/opus-nfc/pricing"
import type { ApiError } from "../../opus-nfc/admin/admin-client"
import { ErrorNote, Field, NumberField, SelectField, api, cardClass, inputClass, secondaryButton } from "./fields"

const empty = { from: "", to: "", business: "", minTables: null as number | null, maxTables: null as number | null, status: "" as LeadStatus | "" }

const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", dateStyle: "short", timeStyle: "short" })

const variantLabel = (p: PackSnapshot) => (p.variant === "personalizado" ? "Personalizado" : "Genérico")
const packText = (p: PackSnapshot) => `${p.name} · ${variantLabel(p)} · ${p.price === null ? "a cotizar" : formatPrice(p.price)}`

export function LeadsTab({ onExpired }: { onExpired: () => void }) {
  const [filter, setFilter] = useState(empty)
  const [page, setPage] = useState(0)
  const [data, setData] = useState<(LeadPage & { pageSize: number }) | null>(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState("")

  const fail = useCallback(
    (e: unknown) => {
      if ((e as ApiError).status === 401) onExpired()
      else setError((e as Error).message)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    let current = true
    const timer = setTimeout(async () => {
      setBusy(true)
      setError("")
      const query = new URLSearchParams({ page: String(page) })
      for (const [key, value] of Object.entries(filter)) if (value !== "" && value !== null) query.set(key, String(value))
      try {
        const result = await api<LeadPage & { pageSize: number }>(`/api/opus-connect/admin/leads?${query}`)
        if (current) setData(result)
      } catch (e) {
        if (current) fail(e)
      } finally {
        if (current) setBusy(false)
      }
    }, 250)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [filter, page, fail])

  const change = (patch: Partial<typeof empty>) => {
    setFilter({ ...filter, ...patch })
    setPage(0)
  }
  const setStatus = async (id: string, status: LeadStatus) => {
    const previous = data
    setData((d) => d && { ...d, leads: d.leads.map((l) => (l.id === id ? { ...l, status } : l)) })
    try {
      await api(`/api/opus-connect/admin/leads/${id}`, "PATCH", { status })
    } catch (e) {
      setData(previous)
      fail(e)
    }
  }

  const pages = data ? Math.ceil(data.total / data.pageSize) : 0

  return (
    <div>
      <div className={`${cardClass} grid grid-cols-2 gap-3 md:grid-cols-6`}>
        <Field label="Desde">
          <input type="date" value={filter.from} onChange={(e) => change({ from: e.target.value })} className={inputClass} />
        </Field>
        <Field label="Hasta">
          <input type="date" value={filter.to} onChange={(e) => change({ to: e.target.value })} className={inputClass} />
        </Field>
        <SelectField
          label="Negocio"
          value={filter.business}
          onChange={(business) => change({ business })}
          options={[{ value: "", label: "Todos" }, ...(data?.businesses ?? []).filter((b) => b.id).map((b) => ({ value: b.id, label: b.label }))]}
        />
        <SelectField
          label="Estado"
          value={filter.status}
          onChange={(status) => change({ status })}
          options={[{ value: "" as const, label: "Todos" }, ...leadStatuses.map((s) => ({ value: s, label: statusLabels[s] }))]}
        />
        <NumberField label="Mesas desde" value={filter.minTables} onChange={(minTables) => change({ minTables })} />
        <NumberField label="Mesas hasta" value={filter.maxTables} onChange={(maxTables) => change({ maxTables })} />
      </div>

      <div className="mt-4 flex h-8 items-center gap-3 text-sm text-[var(--text-muted)]">
        {data && <span>{`${data.total} ${data.total === 1 ? "prospecto" : "prospectos"}`}</span>}
        {busy && <Loader2 className="w-4 h-4 animate-spin" aria-label="Cargando" />}
        {JSON.stringify(filter) !== JSON.stringify(empty) && (
          <button type="button" className="font-semibold text-[var(--accent)] hover:underline" onClick={() => change(empty)}>
            Quitar filtros
          </button>
        )}
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}

      {data && data.leads.length === 0 && !busy && (
        <p className="mt-2 rounded-2xl border border-dashed border-[var(--border-light-strong)] p-8 text-center text-sm text-[var(--text-muted)]">
          No hay prospectos para mostrar. Aparecen acá cuando alguien completa el cuestionario.
        </p>
      )}

      <ul className="mt-2 space-y-3">
        {data?.leads.map((l) => (
          <li key={l.id} className={cardClass} data-testid="prospecto">
            <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
              <div className="min-w-[150px]">
                <p className="font-semibold text-[var(--ink)]">{l.businessLabel || "Sin tipo de negocio"}</p>
                <p className="text-sm text-[var(--text-muted)]">{dateTime(l.createdAt)}</p>
                {l.whatsappAt && (
                  <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">Abrió WhatsApp</span>
                )}
              </div>
              <div className="min-w-[220px] flex-1 text-sm text-[var(--ink)]">
                <p>
                  <span className="text-[var(--text-muted)]">Recomendado:</span> {packText(l.recommended)}
                </p>
                <p>
                  <span className="text-[var(--text-muted)]">Seleccionado:</span> {l.selected ? packText(l.selected) : "Sin cambios"}
                </p>
                <p>
                  <span className="text-[var(--text-muted)]">Necesidades:</span> {l.needs.join(", ") || "Ninguna en particular"}
                </p>
              </div>
              <SelectField
                label="Estado"
                className="w-44"
                value={l.status}
                onChange={(status) => setStatus(l.id, status)}
                options={leadStatuses.map((s) => ({ value: s, label: statusLabels[s] }))}
              />
            </div>
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-semibold text-[var(--accent)]">Ver respuestas</summary>
              <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                {l.summary.map((s) => (
                  <div key={s.id} className="text-sm">
                    <dt className="text-[var(--text-muted)]">{s.label}</dt>
                    <dd className="font-medium text-[var(--ink)]">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          <button type="button" className={secondaryButton} disabled={page === 0 || busy} onClick={() => setPage(page - 1)}>
            Anteriores
          </button>
          Página {page + 1} de {pages}
          <button type="button" className={secondaryButton} disabled={page >= pages - 1 || busy} onClick={() => setPage(page + 1)}>
            Siguientes
          </button>
        </div>
      )}
    </div>
  )
}
