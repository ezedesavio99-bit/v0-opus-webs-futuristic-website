"use client"

import { useState } from "react"
import { ImagePlus, Loader2 } from "lucide-react"
import type { Content } from "@/lib/opus-connect/schema"
import { compress } from "../../opus-nfc/admin/item-form"
import { ErrorNote, TextField, api, cardClass, inputClass, primaryButton, secondaryButton, useSection, type SectionProps } from "./fields"

type TextKey = { [K in keyof Content]: Content[K] extends string ? K : never }[keyof Content]
type FieldSpec = { key: TextKey; label: string; long?: boolean; hint?: string }

const groups: { title: string; hint?: string; fields: FieldSpec[] }[] = [
  {
    title: "Primera pantalla",
    fields: [
      { key: "heroTitle", label: "Título", long: true },
      { key: "heroSubtitle", label: "Subtítulo", long: true },
      { key: "heroVideoLabel", label: "Botón que lleva al video" },
    ],
  },
  {
    title: "Segunda sección: video (VSL)",
    fields: [
      { key: "videoTitle", label: "Título", long: true },
      { key: "videoCue", label: "Texto de la flecha que señala el video" },
      { key: "videoUrl", label: "Enlace del video", hint: "YouTube, Vimeo o un archivo .mp4. Vacío = queda el espacio reservado." },
      { key: "heroCta", label: "Botón principal (debajo del video)" },
      { key: "heroNote", label: "Texto debajo del botón" },
      { key: "featuresTitle", label: "Título de la lista de funciones", long: true },
    ],
  },
  {
    title: "Cuestionario",
    fields: [
      { key: "continueLabel", label: "Botón para continuar" },
      { key: "backLabel", label: "Botón para volver" },
      { key: "finishLabel", label: "Botón final" },
    ],
  },
  {
    title: "Propuesta",
    hint: "Podés escribir {negocio} para que aparezca “tu restaurante”, “tu cafetería”, etc.",
    fields: [
      { key: "resultTitle", label: "Título", long: true },
      { key: "resultSubtitle", label: "Subtítulo", long: true },
      { key: "packsTitle", label: "Título de otras opciones" },
      { key: "benefitsTitle", label: "Título de beneficios" },
      { key: "customText", label: "Texto de personalizados" },
      { key: "genericText", label: "Texto de genéricos" },
      { key: "quoteTitle", label: "Título de la cotización a medida" },
      { key: "quoteText", label: "Texto de la cotización a medida" },
    ],
  },
  {
    title: "WhatsApp",
    fields: [
      { key: "whatsappCta", label: "Botón" },
      { key: "whatsappIntro", label: "Inicio del mensaje", long: true },
      { key: "whatsappClosing", label: "Cierre del mensaje", long: true },
    ],
  },
  {
    title: "Medición",
    fields: [{ key: "metaPixelId", label: "ID del Pixel de Meta", hint: "Solo números. Vacío = no se carga el Pixel." }],
  },
]

function ImageField({ label, hint, value, onChange }: { label: string; hint: string; value: string | null; onChange: (url: string | null) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  return (
    <div>
      <p className="text-sm font-semibold text-[var(--ink)]">{label}</p>
      <p className="text-xs text-[var(--text-muted)]">{hint}</p>
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="mt-2 h-28 w-full rounded-xl object-cover" />
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        <label className={`${secondaryButton} cursor-pointer has-[:focus-visible]:ring-2`}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
          {value ? "Cambiar" : "Subir imagen"}
          <input
            type="file"
            accept="image/*"
            disabled={busy}
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              e.target.value = ""
              if (!file) return
              setBusy(true)
              setError("")
              try {
                const data = new FormData()
                data.append("file", await compress(file), "imagen")
                onChange((await api<{ url: string }>("/api/opus-nfc/admin/images", "POST", data)).url)
              } catch (err) {
                setError((err as Error).message)
              } finally {
                setBusy(false)
              }
            }}
          />
        </label>
        {value && (
          <button type="button" className={secondaryButton} onClick={() => onChange(null)}>
            Quitar
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  )
}

function WhatsappNumber({ initial, onSaved }: { initial: string; onSaved: (number: string) => void }) {
  const [number, setNumber] = useState(initial)
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle")
  const [error, setError] = useState("")
  return (
    <form
      className={cardClass}
      onSubmit={async (event) => {
        event.preventDefault()
        setStatus("saving")
        setError("")
        try {
          const { settings } = await api<{ settings: { whatsapp: string } }>("/api/opus-nfc/admin/settings", "PUT", { whatsapp: number })
          setNumber(settings.whatsapp)
          onSaved(settings.whatsapp)
          setStatus("saved")
        } catch (e) {
          setStatus("idle")
          setError((e as Error).message)
        }
      }}
    >
      <label className="block text-sm font-semibold text-[var(--ink)]">
        WhatsApp comercial (con código de país y área)
        <input
          inputMode="tel"
          value={number}
          onChange={(e) => {
            setNumber(e.target.value)
            setStatus("idle")
          }}
          className={`${inputClass} mt-1.5 block max-w-xs`}
        />
      </label>
      <p className="mt-1.5 text-xs text-[var(--text-muted)]">Recibe las propuestas de esta landing. El resto del sitio no cambia.</p>
      <div className="mt-3 flex items-center gap-3">
        <button type="submit" disabled={status === "saving"} className={primaryButton}>
          Guardar número
        </button>
        {status === "saved" && <span className="text-sm text-emerald-700">Guardado.</span>}
      </div>
      {error && (
        <div className="mt-3">
          <ErrorNote>{error}</ErrorNote>
        </div>
      )}
    </form>
  )
}

export function ContentTab({ whatsapp, onWhatsapp, ...props }: SectionProps & { whatsapp: string; onWhatsapp: (number: string) => void }) {
  const { draft, setDraft, saveBar } = useSection("content", props)
  return (
    <div>
      <WhatsappNumber initial={whatsapp} onSaved={onWhatsapp} />
      {groups.map((g) => (
        <section key={g.title} className={`${cardClass} mt-4`}>
          <h2 className="font-display text-lg font-bold text-[var(--ink)]">{g.title}</h2>
          {g.hint && <p className="mt-1 text-sm text-[var(--text-muted)]">{g.hint}</p>}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {g.fields.map((f) => (
              <TextField
                key={f.key}
                label={f.label}
                hint={f.hint}
                long={f.long}
                value={draft[f.key]}
                onChange={(value) => setDraft({ ...draft, [f.key]: value })}
              />
            ))}
          </div>
        </section>
      ))}
      <section className={`${cardClass} mt-4`}>
        <h2 className="font-display text-lg font-bold text-[var(--ink)]">Imágenes</h2>
        <div className="mt-3 grid gap-6 sm:grid-cols-2">
          <ImageField
            label="Portada en el celular de la demostración"
            hint="Reemplaza al plato ilustrado."
            value={draft.phoneCover}
            onChange={(phoneCover) => setDraft({ ...draft, phoneCover })}
          />
          <ImageField
            label="Imagen de la propuesta"
            hint="Se muestra sobre los beneficios. Opcional."
            value={draft.resultImage}
            onChange={(resultImage) => setDraft({ ...draft, resultImage })}
          />
        </div>
      </section>
      {saveBar}
    </div>
  )
}
