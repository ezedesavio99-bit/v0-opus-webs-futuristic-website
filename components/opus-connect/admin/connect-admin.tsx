"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ExternalLink, Loader2, LogOut } from "lucide-react"
import type { ConnectConfig } from "@/lib/opus-connect/schema"
import type { ApiError } from "../../opus-nfc/admin/admin-client"
import { AdminPanel, Login } from "../../opus-nfc/admin/admin-panel"
import { ContentTab } from "./content-tab"
import { api, iconButton, secondaryButton, type SectionProps } from "./fields"
import { LeadsTab } from "./leads-tab"
import { PacksTab } from "./packs-tab"
import { QuestionsTab } from "./questions-tab"
import { RulesTab } from "./rules-tab"
import { StatsTab } from "./stats-tab"

const tabs = [
  { id: "leads", label: "Prospectos" },
  { id: "stats", label: "Estadísticas" },
  { id: "questions", label: "Preguntas" },
  { id: "packs", label: "Precios y packs" },
  { id: "rules", label: "Recomendaciones" },
  { id: "content", label: "Contenido" },
  { id: "catalog", label: "Catálogo anterior" },
] as const
type Tab = (typeof tabs)[number]["id"]

export function ConnectAdmin() {
  const [view, setView] = useState<"loading" | "login" | "ready">("loading")
  const [message, setMessage] = useState("")
  const [tab, setTab] = useState<Tab>("leads")
  const [data, setData] = useState<{ config: ConnectConfig; whatsapp: string } | null>(null)
  const dirty = useRef(false)

  const load = useCallback(async () => {
    try {
      setData(await api("/api/opus-connect/admin/config"))
      setMessage("")
      setView("ready")
    } catch (e) {
      setMessage((e as ApiError).status === 401 ? "" : (e as Error).message)
      setView("login")
    }
  }, [])

  useEffect(() => {
    load()
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault()
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [load])

  if (view === "loading") {
    return <Loader2 className="mx-auto mt-32 w-8 h-8 animate-spin text-[var(--accent)]" aria-label="Cargando" />
  }
  if (view === "login" || !data) return <Login onDone={load} message={message} />

  const leave = () => !dirty.current || confirm("Hay cambios sin guardar. ¿Salir igual?")
  const onExpired = () => {
    setMessage("La sesión venció. Volvé a ingresar.")
    setView("login")
  }
  const section: SectionProps = {
    config: data.config,
    onExpired,
    onDirty: (value) => {
      dirty.current = value
    },
    onSaved: (name, value) => setData((d) => d && { ...d, config: { ...d.config, [name]: value } }),
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pt-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--ink)]">Opus Connect · Administración</h1>
          <p className="text-sm text-[var(--text-muted)]">Los cambios se publican en la landing al guardar.</p>
        </div>
        <div className="flex gap-2">
          <a href="/opus-nfc" target="_blank" className={secondaryButton}>
            Ver landing <ExternalLink className="w-4 h-4" />
          </a>
          <button
            type="button"
            className={iconButton}
            aria-label="Cerrar sesión"
            onClick={async () => {
              if (!leave()) return
              await api("/api/opus-nfc/admin/login", "DELETE").catch(() => {})
              setData(null)
              setView("login")
            }}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <nav aria-label="Secciones del panel" className="-mx-4 mt-5 overflow-x-auto border-b border-[var(--border-light)] px-4">
        <ul className="flex w-max gap-1">
          {tabs.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                aria-current={tab === t.id ? "page" : undefined}
                onClick={() => {
                  if (tab !== t.id && leave()) setTab(t.id)
                }}
                className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold ${
                  tab === t.id ? "border-[var(--accent)] text-[var(--accent)]" : "border-transparent text-[var(--text-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {t.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6">
        {tab === "leads" && <LeadsTab onExpired={onExpired} />}
        {tab === "stats" && <StatsTab config={data.config} onExpired={onExpired} />}
        {tab === "questions" && <QuestionsTab {...section} />}
        {tab === "packs" && <PacksTab {...section} />}
        {tab === "rules" && <RulesTab {...section} />}
        {tab === "content" && (
          <ContentTab {...section} whatsapp={data.whatsapp} onWhatsapp={(whatsapp) => setData((d) => d && { ...d, whatsapp })} />
        )}
        {tab === "catalog" && <AdminPanel />}
      </div>
    </div>
  )
}
