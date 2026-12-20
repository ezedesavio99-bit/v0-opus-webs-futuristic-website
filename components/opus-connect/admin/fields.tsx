"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { ArrowDown, ArrowUp, Loader2 } from "lucide-react"
import { ApiError, api, inputClass, primaryButton } from "../../opus-nfc/admin/admin-client"
import type { ConnectConfig, SectionName } from "@/lib/opus-connect/schema"
import { icons } from "../connect-icons"

export { api, inputClass, primaryButton }

export const cardClass = "rounded-2xl card-light p-4 sm:p-5"
export const iconButton =
  "w-9 h-9 shrink-0 rounded-full border border-[var(--border-light-strong)] bg-white inline-flex items-center justify-center text-[var(--ink)] hover:border-[var(--accent)]/50 disabled:opacity-30"
export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-light-strong)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)]/50 disabled:opacity-50"

export const newSlug = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`

export function moveItem<T>(list: T[], index: number, delta: number) {
  const next = [...list]
  const [item] = next.splice(index, 1)
  next.splice(index + delta, 0, item)
  return next
}

export function Field({ label, hint, className = "", children }: { label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-sm font-semibold text-[var(--ink)]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-[var(--text-muted)]">{hint}</span>}
    </label>
  )
}

export function TextField({
  label,
  hint,
  value,
  onChange,
  long,
  className,
}: {
  label: string
  hint?: string
  value: string
  onChange: (value: string) => void
  long?: boolean
  className?: string
}) {
  return (
    <Field label={label} hint={hint} className={className}>
      {long ? (
        <textarea rows={2} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      )}
    </Field>
  )
}

/** Whole numbers; accepts "400.000". Empty = null. */
export function NumberField({
  label,
  hint,
  value,
  onChange,
  placeholder,
  money,
  className,
}: {
  label: string
  hint?: string
  value: number | null
  onChange: (value: number | null) => void
  placeholder?: string
  money?: boolean
  className?: string
}) {
  const shown = value === null ? "" : money ? value.toLocaleString("es-AR") : String(value)
  return (
    <Field label={label} hint={hint} className={className}>
      <input
        inputMode="numeric"
        value={shown}
        placeholder={placeholder}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 10)
          onChange(digits ? Number(digits) : null)
        }}
        className={inputClass}
      />
    </Field>
  )
}

export function SelectField<T extends string>({
  label,
  hint,
  value,
  onChange,
  options,
  className,
}: {
  label: string
  hint?: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string }[]
  className?: string
}) {
  return (
    <Field label={label} hint={hint} className={className}>
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className={inputClass}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  )
}

export const iconOptions = [
  { value: "", label: "Sin ícono" },
  ...Object.entries(icons).map(([value, { label }]) => ({ value, label })),
]

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm text-[var(--ink)]">
      <input type="checkbox" className="w-4 h-4 accent-[var(--accent)]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}

/** Picks several features by name. */
export function FeaturePicker({
  label,
  features,
  value,
  onChange,
}: {
  label: string
  features: { id: string; label: string }[]
  value: string[]
  onChange: (value: string[]) => void
}) {
  return (
    <fieldset>
      <legend className="mb-1 text-xs font-semibold text-[var(--ink)]">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {features.map((f) => {
          const on = value.includes(f.id)
          return (
            <label
              key={f.id}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--accent)]/40 ${
                on ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border-light-strong)] bg-white text-[var(--text-muted)]"
              }`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={on}
                onChange={() => onChange(on ? value.filter((v) => v !== f.id) : [...value, f.id])}
              />
              {f.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export function OrderButtons({ index, count, name, onMove }: { index: number; count: number; name: string; onMove: (delta: number) => void }) {
  return (
    <span className="flex gap-1">
      <button type="button" className={iconButton} aria-label={`Subir ${name}`} disabled={index === 0} onClick={() => onMove(-1)}>
        <ArrowUp className="w-4 h-4" />
      </button>
      <button type="button" className={iconButton} aria-label={`Bajar ${name}`} disabled={index === count - 1} onClick={() => onMove(1)}>
        <ArrowDown className="w-4 h-4" />
      </button>
    </span>
  )
}

export function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      {children}
    </p>
  )
}

export type SectionProps = {
  config: ConnectConfig
  onSaved: <K extends SectionName>(section: K, data: ConnectConfig[K]) => void
  onExpired: () => void
  /** Reports unsaved edits, to warn before leaving. */
  onDirty: (dirty: boolean) => void
}

/** Local draft of one configuration section, with its save bar. */
export function useSection<K extends SectionName>(section: K, { config, onSaved, onExpired, onDirty }: SectionProps) {
  const [draft, setDraftState] = useState<ConnectConfig[K]>(config[section])
  const [dirty, setDirty] = useState(false)
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle")
  const [error, setError] = useState("")

  useEffect(() => {
    onDirty(dirty)
    return () => onDirty(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dirty])

  const setDraft = (next: ConnectConfig[K]) => {
    setDraftState(next)
    setDirty(true)
    setStatus("idle")
  }
  const save = async () => {
    setStatus("saving")
    setError("")
    try {
      const { data } = await api<{ data: ConnectConfig[K] }>("/api/opus-connect/admin/config", "PUT", { section, data: draft })
      setDraftState(data)
      setDirty(false)
      setStatus("saved")
      onSaved(section, data)
    } catch (e) {
      setStatus("idle")
      if ((e as ApiError).status === 401) onExpired()
      else setError((e as Error).message)
    }
  }

  const saveBar = (
    <div className="sticky bottom-0 z-10 -mx-4 mt-6 border-t border-[var(--border-light)] bg-white/95 px-4 py-3 backdrop-blur">
      {error && (
        <div className="mb-2">
          <ErrorNote>{error}</ErrorNote>
        </div>
      )}
      <div className="flex items-center gap-3">
        <button type="button" onClick={save} disabled={!dirty || status === "saving"} className={primaryButton}>
          {status === "saving" && <Loader2 className="w-4 h-4 animate-spin" />}
          Guardar y publicar
        </button>
        <span className="text-sm text-[var(--text-muted)]" aria-live="polite">
          {dirty ? "Hay cambios sin guardar." : status === "saved" ? "Guardado y publicado." : ""}
        </span>
      </div>
    </div>
  )
  return { draft, setDraft, saveBar }
}
