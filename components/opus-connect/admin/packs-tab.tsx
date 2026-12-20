"use client"

import { Plus, Trash2 } from "lucide-react"
import { unitPrice } from "@/lib/opus-connect/engine"
import type { Pack, Variant } from "@/lib/opus-connect/schema"
import { formatPrice } from "@/lib/opus-nfc/pricing"
import {
  FeaturePicker,
  NumberField,
  SelectField,
  TextField,
  Toggle,
  cardClass,
  iconButton,
  newSlug,
  secondaryButton,
  useSection,
  type SectionProps,
} from "./fields"

const groups: { variant: Variant; title: string }[] = [
  { variant: "personalizado", title: "Personalizados" },
  { variant: "generico", title: "Genéricos" },
]

export function PacksTab(props: SectionProps) {
  const { draft, setDraft, saveBar } = useSection("packs", props)
  const included = props.config.features.filter((f) => f.availability === "included")
  const change = (id: string, patch: Partial<Pack>) => setDraft(draft.map((p) => (p.id === id ? { ...p, ...patch } : p)))

  return (
    <div>
      <p className="text-sm text-[var(--text-muted)]">
        Cargá el precio final de venta: no se aplica ningún descuento encima. Sin precio, el pack se muestra “A cotizar”.
      </p>
      {groups.map(({ variant, title }) => (
        <section key={variant} className="mt-6">
          <h2 className="font-display text-lg font-bold text-[var(--ink)]">{title}</h2>
          <ul className="mt-3 space-y-3">
            {draft
              .filter((p) => p.variant === variant)
              .map((p) => {
                const each = p.units ? unitPrice(p) : null
                return (
                  <li key={p.id} className={cardClass} data-testid={`pack-${p.id}`}>
                    <div className="flex flex-wrap items-end gap-3">
                      <TextField label="Nombre" className="flex-1 basis-56" value={p.name} onChange={(name) => change(p.id, { name })} />
                      <NumberField label="Unidades" className="w-24" value={p.units || null} onChange={(units) => change(p.id, { units: units ?? 0 })} />
                      <NumberField label="Precio total" className="w-36" money placeholder="A cotizar" value={p.price} onChange={(price) => change(p.id, { price })} />
                      <SelectField
                        label="Tipo"
                        className="w-40"
                        value={p.variant}
                        onChange={(v) => change(p.id, { variant: v })}
                        options={[
                          { value: "personalizado", label: "Personalizado" },
                          { value: "generico", label: "Genérico" },
                        ]}
                      />
                      <button
                        type="button"
                        className={iconButton}
                        aria-label={`Eliminar ${p.name}`}
                        onClick={() => {
                          if (confirm(`¿Eliminar "${p.name}"? Si solo querés ocultarlo, desactivalo.`)) setDraft(draft.filter((x) => x.id !== p.id))
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <Toggle label="Activo" checked={p.active} onChange={(active) => change(p.id, { active })} />
                      <Toggle label="Disponible" checked={p.available} onChange={(available) => change(p.id, { available })} />
                      {each !== null && <span className="text-sm text-[var(--text-muted)]">{formatPrice(each)} por unidad</span>}
                    </div>
                    <details className="mt-3">
                      <summary className="cursor-pointer text-sm font-semibold text-[var(--accent)]">
                        Funcionalidades que no incluye{p.excludes.length ? ` (${p.excludes.length})` : ""}
                      </summary>
                      <div className="mt-2">
                        <FeaturePicker label="Se mostrarán como “Se cotiza aparte”" features={included} value={p.excludes} onChange={(excludes) => change(p.id, { excludes })} />
                      </div>
                    </details>
                  </li>
                )
              })}
          </ul>
          <button
            type="button"
            className={`${secondaryButton} mt-3`}
            onClick={() =>
              setDraft([
                ...draft,
                { id: newSlug("pack"), name: "Nuevo pack", units: 0, variant, price: null, active: false, available: true, excludes: [] },
              ])
            }
          >
            <Plus className="w-4 h-4" /> Nuevo pack
          </button>
        </section>
      ))}
      <p className="mt-6 text-xs text-[var(--text-muted)]">
        Un pack inactivo o no disponible deja de ofrecerse. Si era el que indican las reglas, la landing propone una cotización personalizada en su lugar.
      </p>
      {saveBar}
    </div>
  )
}
