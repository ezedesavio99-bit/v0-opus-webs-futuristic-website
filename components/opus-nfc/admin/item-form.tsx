"use client"

import type React from "react"
import { useState } from "react"
import { ArrowLeft, ImagePlus, Loader2 } from "lucide-react"
import type { NfcItem } from "@/lib/opus-nfc/types"
import { api, inputClass, primaryButton } from "./admin-client"

const MAX_SIDE = 1200

/** Resizes and re-encodes in the browser so only a light WebP (or JPEG) is stored. */
export async function compress(file: File) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext("2d")!
  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82))
  let blob = await encode("image/webp")
  // Browsers without WebP encoding silently return PNG.
  if (blob?.type !== "image/webp") blob = await encode("image/jpeg")
  if (!blob) throw new Error("No se pudo procesar la imagen.")
  return blob
}

const toLines = (value: string) =>
  value
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)

/** Accepts "12000", "12.000" or "12.000,50" (es-AR). Empty = price on request. */
function toNumber(value: string, label: string) {
  const clean = value.replace(/[$\s]/g, "").replace(/\./g, "").replace(",", ".")
  if (!clean) return null
  const number = Number(clean)
  if (!Number.isFinite(number) || number < 0) throw new Error(`${label}: ingresá un número válido.`)
  return number
}

const fromNumber = (value: number | null | undefined) => (value == null ? "" : String(value).replace(".", ","))

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-[var(--ink)] mb-1.5">{label}</span>
      {children}
      {hint && <span className="block mt-1 text-xs text-[var(--text-muted)]">{hint}</span>}
    </label>
  )
}

export function ItemForm({
  item,
  nextOrder,
  onSaved,
  onCancel,
}: {
  item: NfcItem | null
  nextOrder: number
  onSaved: () => Promise<void>
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    kind: item?.kind ?? "combo",
    name: item?.name ?? "",
    description: item?.description ?? "",
    includes: item?.includes.join("\n") ?? "",
    features: item?.features.join("\n") ?? "",
    customization: item?.customization ?? "",
    signsCount: fromNumber(item?.signsCount),
    price: fromNumber(item?.price),
    promoPrice: fromNumber(item?.promoPrice),
    promoActive: item?.promoActive ?? false,
    featured: item?.featured ?? false,
    active: item?.active ?? true,
    sortOrder: item?.sortOrder ?? nextOrder,
    imageUrl: item?.imageUrl ?? null,
  })
  const [error, setError] = useState("")
  const [busy, setBusy] = useState<"" | "saving" | "uploading">("")

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }))
  const text = (key: "name" | "description" | "includes" | "features" | "customization" | "signsCount" | "price" | "promoPrice") => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, e.target.value),
    className: inputClass,
  })

  const upload = async (file: File) => {
    setBusy("uploading")
    setError("")
    try {
      const data = new FormData()
      data.append("file", await compress(file), "imagen")
      const { url } = await api<{ url: string }>("/api/opus-nfc/admin/images", "POST", data)
      set("imageUrl", url)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy("")
    }
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy("saving")
    setError("")
    try {
      const signs = toNumber(form.signsCount, "Cantidad de carteles")
      const body = {
        ...form,
        includes: toLines(form.includes),
        features: toLines(form.features),
        signsCount: signs === null ? null : Math.round(signs),
        price: toNumber(form.price, "Precio"),
        promoPrice: toNumber(form.promoPrice, "Precio promocional"),
      }
      await api(item ? `/api/opus-nfc/admin/items/${item.id}` : "/api/opus-nfc/admin/items", item ? "PUT" : "POST", body)
      await onSaved()
    } catch (e) {
      setError((e as Error).message)
      setBusy("")
    }
  }

  const check = (key: "promoActive" | "featured" | "active", label: string) => (
    <label className="flex items-center gap-2 text-sm text-[var(--ink)]">
      <input type="checkbox" className="w-4 h-4 accent-[var(--accent)]" checked={form[key]} onChange={(e) => set(key, e.target.checked)} />
      {label}
    </label>
  )

  return (
    <form onSubmit={save} className="mx-auto max-w-2xl px-4 pt-8">
      <button type="button" onClick={onCancel} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">
        <ArrowLeft className="w-4 h-4" /> Volver
      </button>
      <h1 className="mt-3 font-display text-2xl font-bold text-[var(--ink)]">{item ? "Editar" : "Nuevo combo o producto"}</h1>

      <div className="mt-6 space-y-5 rounded-2xl card-light p-5 md:p-6">
        <Field label="Tipo" hint="Los combos van en “Combos y packs”; los productos, en “Productos físicos”.">
          <select className={inputClass} value={form.kind} onChange={(e) => set("kind", e.target.value as NfcItem["kind"])}>
            <option value="combo">Combo / pack</option>
            <option value="producto">Producto físico</option>
          </select>
        </Field>
        <Field label="Nombre">
          <input required minLength={2} maxLength={90} {...text("name")} />
        </Field>
        <Field label="Descripción">
          <textarea rows={3} maxLength={600} {...text("description")} />
        </Field>
        <Field label="Qué incluye" hint="Un ítem por línea.">
          <textarea rows={4} {...text("includes")} />
        </Field>
        <Field label="Características" hint="Un ítem por línea.">
          <textarea rows={3} {...text("features")} />
        </Field>
        <Field label="Opciones de personalización">
          <input maxLength={400} {...text("customization")} />
        </Field>

        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Cantidad de carteles">
            <input inputMode="numeric" {...text("signsCount")} />
          </Field>
          <Field label="Precio ($)" hint="Vacío: a consultar.">
            <input inputMode="decimal" {...text("price")} />
          </Field>
          <Field label="Precio promocional ($)">
            <input inputMode="decimal" {...text("promoPrice")} />
          </Field>
        </div>

        <div className="flex flex-wrap gap-5">
          {check("promoActive", "Promoción activa")}
          {check("featured", "Destacado")}
          {check("active", "Visible en la página")}
        </div>

        <div>
          <p className="text-sm font-semibold text-[var(--ink)] mb-2">Fotografía</p>
          {form.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.imageUrl} alt="Vista previa" className="mb-3 w-48 aspect-[4/3] rounded-xl object-cover" />
          )}
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 rounded-full border border-[var(--border-light-strong)] bg-white px-4 py-2.5 text-sm font-semibold cursor-pointer">
              {busy === "uploading" ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
              {form.imageUrl ? "Cambiar foto" : "Subir foto"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={busy !== ""}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ""
                  if (file) upload(file)
                }}
              />
            </label>
            {form.imageUrl && (
              <button type="button" onClick={() => set("imageUrl", null)} className="text-sm font-semibold text-red-600">
                Quitar foto
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="mt-5 flex gap-3">
        <button type="submit" disabled={busy !== ""} className={primaryButton}>
          {busy === "saving" && <Loader2 className="w-4 h-4 animate-spin" />}
          Guardar
        </button>
        <button type="button" onClick={onCancel} className="rounded-full px-5 py-2.5 text-sm font-semibold text-[var(--text-muted)]">
          Cancelar
        </button>
      </div>
    </form>
  )
}
