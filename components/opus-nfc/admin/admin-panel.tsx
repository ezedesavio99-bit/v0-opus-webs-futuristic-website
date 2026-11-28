"use client"

import type React from "react"
import { useCallback, useEffect, useState } from "react"
import { ArrowDown, ArrowUp, ExternalLink, Loader2, LogOut, Pencil, Plus, Trash2 } from "lucide-react"
import { formatPrice, unitPrice } from "@/lib/opus-nfc/pricing"
import type { Catalog, NfcItem } from "@/lib/opus-nfc/types"
import { ApiError, api, inputClass, primaryButton } from "./admin-client"
import { ItemForm } from "./item-form"

const iconButton =
  "w-9 h-9 shrink-0 rounded-full border border-[var(--border-light-strong)] bg-white flex items-center justify-center text-[var(--ink)] hover:border-[var(--accent)]/50 disabled:opacity-30"

function Login({ onDone, message }: { onDone: () => void; message: string }) {
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  return (
    <form
      className="mx-auto mt-24 max-w-sm rounded-2xl card-light p-8"
      onSubmit={async (event) => {
        event.preventDefault()
        setBusy(true)
        setError("")
        try {
          await api("/api/opus-nfc/admin/login", "POST", { password })
          onDone()
        } catch (e) {
          setError((e as Error).message)
        } finally {
          setBusy(false)
        }
      }}
    >
      <h1 className="font-display text-2xl font-bold text-[var(--ink)]">Opus NFC · Administración</h1>
      <p className="mt-2 text-sm text-[var(--text-muted)]">Ingresá para gestionar combos y productos.</p>
      <label className="mt-6 block text-sm font-medium text-[var(--ink)]">
        Contraseña
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={`${inputClass} mt-1.5`}
        />
      </label>
      {(error || message) && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error || message}
        </p>
      )}
      <button type="submit" disabled={busy} className={`${primaryButton} mt-5 w-full`}>
        {busy && <Loader2 className="w-4 h-4 animate-spin" />}
        Ingresar
      </button>
    </form>
  )
}

function Badge({ children, tone }: { children: React.ReactNode; tone: string }) {
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${tone}`}>{children}</span>
}

export function AdminPanel() {
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [view, setView] = useState<"loading" | "login" | "ready">("loading")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  /** undefined = list, null = new item */
  const [editing, setEditing] = useState<NfcItem | null | undefined>(undefined)
  const [whatsapp, setWhatsapp] = useState("")
  const [saved, setSaved] = useState(false)

  const load = useCallback(async () => {
    try {
      const data = await api<Catalog>("/api/opus-nfc/admin/items")
      setCatalog(data)
      setWhatsapp(data.settings.whatsapp)
      setMessage("")
      setView("ready")
    } catch (e) {
      const status = (e as ApiError).status
      setMessage(status === 401 ? "" : (e as Error).message)
      setView("login")
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true)
    setError("")
    try {
      await action()
      await load()
    } catch (e) {
      if ((e as ApiError).status === 401) setView("login")
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (view === "loading") {
    return <Loader2 className="mx-auto mt-32 w-8 h-8 animate-spin text-[var(--accent)]" aria-label="Cargando" />
  }
  if (view === "login" || !catalog) return <Login onDone={load} message={message} />

  if (editing !== undefined) {
    return (
      <ItemForm
        item={editing}
        nextOrder={catalog.items.length}
        onCancel={() => setEditing(undefined)}
        onSaved={async () => {
          await load()
          setEditing(undefined)
        }}
      />
    )
  }

  const { items } = catalog
  const move = (index: number, delta: number) => {
    const ids = items.map((i) => i.id)
    ;[ids[index], ids[index + delta]] = [ids[index + delta], ids[index]]
    run(() => api("/api/opus-nfc/admin/items", "PATCH", { ids }))
  }
  const update = (item: NfcItem, change: Partial<NfcItem>) => {
    const { id, ...data } = { ...item, ...change }
    run(() => api(`/api/opus-nfc/admin/items/${id}`, "PUT", data))
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pt-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--ink)]">Opus NFC · Administración</h1>
          <p className="text-sm text-[var(--text-muted)]">Los cambios se publican en la página al guardar.</p>
        </div>
        <div className="flex gap-2">
          <a href="/opus-nfc" target="_blank" className="inline-flex items-center gap-2 rounded-full border border-[var(--border-light-strong)] bg-white px-4 py-2.5 text-sm font-semibold">
            Ver página <ExternalLink className="w-4 h-4" />
          </a>
          <button
            type="button"
            className={iconButton}
            aria-label="Cerrar sesión"
            onClick={async () => {
              await api("/api/opus-nfc/admin/login", "DELETE").catch(() => {})
              setCatalog(null)
              setView("login")
            }}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-[var(--ink)]">Combos y productos</h2>
        <button type="button" onClick={() => setEditing(null)} className={primaryButton}>
          <Plus className="w-4 h-4" /> Nuevo
        </button>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-[var(--border-light-strong)] p-8 text-center text-sm text-[var(--text-muted)]">
          Todavía no hay combos. Creá el primero con “Nuevo”.
        </p>
      ) : (
        <ul className="mt-4 space-y-3" aria-busy={busy}>
          {items.map((item, index) => {
            const price = unitPrice(item)
            return (
              <li key={item.id} data-testid="admin-item" className="flex flex-wrap items-center gap-3 rounded-2xl card-light p-3">
                <div className="flex flex-col gap-1">
                  <button type="button" className={`${iconButton} !w-7 !h-7`} aria-label={`Subir ${item.name}`} disabled={busy || index === 0} onClick={() => move(index, -1)}>
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" className={`${iconButton} !w-7 !h-7`} aria-label={`Bajar ${item.name}`} disabled={busy || index === items.length - 1} onClick={() => move(index, 1)}>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.imageUrl} alt="" className="w-16 h-16 rounded-xl object-cover" />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-[var(--gray-100)] flex items-center justify-center text-[10px] text-[var(--text-muted)]">
                    Sin foto
                  </div>
                )}
                <div className="flex-1 min-w-[160px]">
                  <p className="font-semibold text-[var(--ink)]">{item.name}</p>
                  <p className="text-sm text-[var(--text-muted)]">{price === null ? "Precio a consultar" : formatPrice(price)}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    <Badge tone="bg-[var(--gray-100)] text-[var(--ink)]">{item.kind === "combo" ? "Combo" : "Producto"}</Badge>
                    {!item.active && <Badge tone="bg-red-50 text-red-700">Oculto</Badge>}
                    {item.promoActive && <Badge tone="bg-emerald-50 text-emerald-700">Promo</Badge>}
                    {item.featured && <Badge tone="bg-[var(--accent-soft)] text-[var(--accent)]">Destacado</Badge>}
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm text-[var(--ink)]">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-[var(--accent)]"
                    checked={item.active}
                    disabled={busy}
                    onChange={() => update(item, { active: !item.active })}
                  />
                  Visible
                </label>
                <button type="button" className={iconButton} aria-label={`Editar ${item.name}`} disabled={busy} onClick={() => setEditing(item)}>
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  className={`${iconButton} hover:!border-red-300 hover:text-red-600`}
                  aria-label={`Eliminar ${item.name}`}
                  disabled={busy}
                  onClick={() => {
                    if (confirm(`¿Eliminar "${item.name}"? No se puede deshacer.`)) {
                      run(() => api(`/api/opus-nfc/admin/items/${item.id}`, "DELETE"))
                    }
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <form
        className="mt-10 rounded-2xl card-light p-5"
        onSubmit={(event) => {
          event.preventDefault()
          setSaved(false)
          run(async () => {
            await api("/api/opus-nfc/admin/settings", "PUT", { whatsapp })
            setSaved(true)
          })
        }}
      >
        <label className="block text-sm font-semibold text-[var(--ink)]">
          WhatsApp comercial (con código de país y área)
          <input
            inputMode="tel"
            value={whatsapp}
            onChange={(e) => {
              setWhatsapp(e.target.value)
              setSaved(false)
            }}
            className={`${inputClass} mt-1.5 max-w-xs block`}
          />
        </label>
        <p className="mt-1.5 text-xs text-[var(--text-muted)]">
          Se usa en los pedidos y consultas de la página Opus NFC. El botón flotante y el pie del sitio no cambian.
        </p>
        <div className="mt-3 flex items-center gap-3">
          <button type="submit" disabled={busy} className={primaryButton}>
            Guardar número
          </button>
          {saved && <span className="text-sm text-emerald-700">Guardado ✓</span>}
        </div>
      </form>
    </div>
  )
}
