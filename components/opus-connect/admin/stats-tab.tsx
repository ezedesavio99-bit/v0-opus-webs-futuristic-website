"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { toScreens } from "@/lib/opus-connect/engine"
import type { PackCount, Stats } from "@/lib/opus-connect/leads"
import type { ConnectConfig, EventType } from "@/lib/opus-connect/schema"
import type { ApiError } from "../../opus-nfc/admin/admin-client"
import { ErrorNote, api, cardClass } from "./fields"

const periods = [
  { days: 7, label: "7 días" },
  { days: 30, label: "30 días" },
  { days: 90, label: "90 días" },
  { days: 0, label: "Todo" },
]

/** Horizontal bars: label, value and length relative to the largest. */
function Bars({ rows, empty }: { rows: { label: string; value: number }[]; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  if (!rows.some((r) => r.value > 0)) return <p className="mt-3 text-sm text-[var(--text-muted)]">{empty}</p>
  return (
    <ul className="mt-3 space-y-2.5">
      {rows.map((r) => (
        <li key={r.label}>
          <p className="flex justify-between gap-3 text-sm text-[var(--ink)]">
            <span>{r.label}</span>
            <span className="font-semibold tabular-nums">{r.value}</span>
          </p>
          <div className="mt-1 h-2 rounded-full bg-[var(--gray-100)]">
            <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

const packRows = (list: PackCount[]) =>
  list.map((p) => ({ label: `${p.name} · ${p.variant === "personalizado" ? "Personalizado" : "Genérico"}`, value: p.count }))

export function StatsTab({ config, onExpired }: { config: ConnectConfig; onExpired: () => void }) {
  const [days, setDays] = useState(30)
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    let current = true
    setStats(null)
    setError("")
    api<Stats>(`/api/opus-connect/admin/stats?days=${days}`)
      .then((s) => current && setStats(s))
      .catch((e: ApiError) => {
        if (!current) return
        if (e.status === 401) onExpired()
        else setError(e.message)
      })
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days])

  const count = (type: EventType, detail = "") => stats?.events.find((e) => e.type === type && e.detail === detail)?.sessions ?? 0
  const started = count("QuizStart")
  const completed = count("QuizCompleted")
  const figures = [
    { label: "Visitantes", value: count("PageView") },
    { label: "Cuestionarios iniciados", value: started },
    { label: "Cuestionarios completados", value: completed },
    { label: "Cotizaciones generadas", value: count("RecommendationViewed") },
    { label: "Clics en WhatsApp", value: count("WhatsAppClick") },
    { label: "Tasa de finalización", value: started ? `${Math.min(100, Math.round((completed / started) * 100))}%` : "Sin datos" },
  ]

  return (
    <div>
      <div role="group" aria-label="Período" className="flex flex-wrap gap-2">
        {periods.map((p) => (
          <button
            key={p.days}
            type="button"
            aria-pressed={days === p.days}
            onClick={() => setDays(p.days)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold ${
              days === p.days ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border-light-strong)] bg-white text-[var(--ink)]"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      {error && (
        <div className="mt-4">
          <ErrorNote>{error}</ErrorNote>
        </div>
      )}
      {!stats && !error && <Loader2 className="mx-auto mt-16 w-7 h-7 animate-spin text-[var(--accent)]" aria-label="Cargando" />}
      {stats && (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
            {figures.map((f) => (
              <div key={f.label} className={cardClass}>
                <dt className="text-sm text-[var(--text-muted)]">{f.label}</dt>
                <dd className="mt-1 font-display text-3xl font-bold text-[var(--ink)] tabular-nums">{f.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            Se cuentan visitas anónimas, una vez por sesión del navegador. Un clic en WhatsApp indica interés, no una venta: las ventas se registran en Prospectos.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <section className={`${cardClass} md:col-span-2`}>
              <h2 className="font-semibold text-[var(--ink)]">Visitas que completaron cada paso</h2>
              <Bars
                empty="Todavía no hay datos en este período."
                rows={toScreens(config.questions).map(([q], i) => ({ label: `${i + 1}. ${q.title || q.text}`, value: count("QuizStepCompleted", q.id) }))}
              />
            </section>
            <section className={cardClass}>
              <h2 className="font-semibold text-[var(--ink)]">Packs más recomendados</h2>
              <Bars empty="Todavía no hay datos en este período." rows={packRows(stats.recommended)} />
            </section>
            <section className={cardClass}>
              <h2 className="font-semibold text-[var(--ink)]">Packs más seleccionados</h2>
              <Bars empty="Nadie eligió un pack en este período." rows={packRows(stats.selected)} />
            </section>
          </div>
        </>
      )}
    </div>
  )
}
