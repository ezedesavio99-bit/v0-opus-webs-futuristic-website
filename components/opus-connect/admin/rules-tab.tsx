"use client"

import { useRef } from "react"
import { Plus, Trash2 } from "lucide-react"
import type { Feature, TableRule } from "@/lib/opus-connect/schema"
import {
  NumberField,
  OrderButtons,
  SelectField,
  TextField,
  Toggle,
  cardClass,
  iconButton,
  iconOptions,
  moveItem,
  newSlug,
  secondaryButton,
  useSection,
  type SectionProps,
} from "./fields"

function TableRules(props: SectionProps) {
  const { draft, setDraft, saveBar } = useSection("rules", props)
  const change = (id: string, patch: Partial<TableRule>) =>
    setDraft({ ...draft, tables: draft.tables.map((r) => (r.id === id ? { ...r, ...patch } : r)) })

  return (
    <section>
      <h2 className="font-display text-lg font-bold text-[var(--ink)]">Cantidad de carteles según las mesas</h2>
      <p className="mt-1 text-sm text-[var(--text-muted)]">
        Se usa la primera regla que coincide. En el texto podés escribir {"{mesas}"} y {"{unidades}"}. Si un rango queda sin regla, se ofrece una cotización.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <SelectField
          label="Diseño seleccionado al inicio"
          value={draft.defaultVariant}
          onChange={(defaultVariant) => setDraft({ ...draft, defaultVariant })}
          options={[
            { value: "personalizado", label: "Personalizado" },
            { value: "generico", label: "Genérico" },
          ]}
        />
        <NumberField
          label="Máximo de funcionalidades en la propuesta"
          value={draft.maxHighlights || null}
          onChange={(n) => setDraft({ ...draft, maxHighlights: n ?? 0 })}
        />
      </div>
      <ul className="mt-4 space-y-3">
        {draft.tables.map((r, i) => (
          <li key={r.id} className={cardClass} data-testid={`regla-${r.id}`}>
            <div className="flex flex-wrap items-end gap-3">
              <NumberField label="Desde (mesas)" className="w-28" value={r.min || null} onChange={(min) => change(r.id, { min: min ?? 0 })} />
              <NumberField label="Hasta (mesas)" className="w-28" placeholder="Sin límite" value={r.max} onChange={(max) => change(r.id, { max })} />
              <NumberField label="Pack sugerido" className="w-28" value={r.units || null} onChange={(u) => change(r.id, { units: u ?? 0 })} />
              <NumberField label="Más económico" className="w-32" placeholder="Automático" value={r.lowerUnits} onChange={(lowerUnits) => change(r.id, { lowerUnits })} />
              <NumberField label="Mayor cobertura" className="w-32" placeholder="Automático" value={r.higherUnits} onChange={(higherUnits) => change(r.id, { higherUnits })} />
              <span className="ml-auto flex gap-1">
                <OrderButtons
                  index={i}
                  count={draft.tables.length}
                  name={`regla ${i + 1}`}
                  onMove={(d) => setDraft({ ...draft, tables: moveItem(draft.tables, i, d) })}
                />
                <button
                  type="button"
                  className={iconButton}
                  aria-label={`Eliminar regla ${i + 1}`}
                  onClick={() => setDraft({ ...draft, tables: draft.tables.filter((x) => x.id !== r.id) })}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </span>
            </div>
            <TextField long className="mt-3" label="Por qué lo recomendamos" value={r.reason} onChange={(reason) => change(r.id, { reason })} />
            <div className="mt-3">
              <Toggle label="Destacar también la cotización personalizada" checked={r.quote} onChange={(quote) => change(r.id, { quote })} />
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className={`${secondaryButton} mt-3`}
        onClick={() =>
          setDraft({
            ...draft,
            tables: [...draft.tables, { id: newSlug("regla"), min: 1, max: null, units: 0, lowerUnits: null, higherUnits: null, quote: false, reason: "" }],
          })
        }
      >
        <Plus className="w-4 h-4" /> Nueva regla
      </button>
      {saveBar}
    </section>
  )
}

function Features(props: SectionProps) {
  const { draft, setDraft, saveBar } = useSection("features", props)
  const change = (id: string, patch: Partial<Feature>) => setDraft(draft.map((f) => (f.id === id ? { ...f, ...patch } : f)))

  return (
    <section className="mt-12">
      <h2 className="font-display text-lg font-bold text-[var(--ink)]">Funcionalidades</h2>
      <p className="mt-1 text-sm text-[var(--text-muted)]">
        Qué respuesta activa cada una se define en Preguntas, dentro de cada opción. El orden de esta lista desempata las sugerencias.
      </p>
      <ul className="mt-4 space-y-3">
        {draft.map((f, i) => (
          <li key={f.id} className={cardClass} data-testid={`funcionalidad-${f.id}`}>
            <div className="flex flex-wrap items-end gap-3">
              <TextField label="Nombre" className="flex-1 basis-48" value={f.label} onChange={(label) => change(f.id, { label })} />
              <SelectField label="Ícono" className="w-36" value={f.icon} onChange={(icon) => change(f.id, { icon })} options={iconOptions} />
              <SelectField
                label="Disponibilidad"
                className="w-48"
                value={f.availability}
                onChange={(availability) => change(f.id, { availability })}
                options={[
                  { value: "included", label: "Incluida en los packs" },
                  { value: "addon", label: "Se cotiza aparte" },
                  { value: "hidden", label: "No se ofrece" },
                ]}
              />
              <OrderButtons index={i} count={draft.length} name={f.label} onMove={(d) => setDraft(moveItem(draft, i, d))} />
              <button
                type="button"
                className={iconButton}
                aria-label={`Eliminar ${f.label}`}
                onClick={() => {
                  if (confirm(`¿Eliminar "${f.label}"? Si solo querés ocultarla, elegí “No se ofrece”.`)) setDraft(draft.filter((x) => x.id !== f.id))
                }}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <TextField long label="Descripción" value={f.description} onChange={(description) => change(f.id, { description })} />
              <TextField long label="Si la necesita" value={f.reason} onChange={(reason) => change(f.id, { reason })} />
              <TextField long label="Si ya la tiene" value={f.ownedText} onChange={(ownedText) => change(f.id, { ownedText })} />
            </div>
            <div className="mt-3">
              <Toggle label="Sugerir aunque ninguna respuesta la pida" checked={f.byDefault} onChange={(byDefault) => change(f.id, { byDefault })} />
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className={`${secondaryButton} mt-3`}
        onClick={() =>
          setDraft([
            ...draft,
            { id: newSlug("func"), label: "Nueva funcionalidad", icon: "sparkles", description: "", reason: "", ownedText: "", availability: "hidden", byDefault: false },
          ])
        }
      >
        <Plus className="w-4 h-4" /> Nueva funcionalidad
      </button>
      {saveBar}
    </section>
  )
}

export function RulesTab({ onDirty, ...props }: SectionProps) {
  // Two independent sections share this tab: either one can hold unsaved edits.
  const dirty = useRef({ rules: false, features: false })
  const report = (key: "rules" | "features") => (value: boolean) => {
    dirty.current[key] = value
    onDirty(dirty.current.rules || dirty.current.features)
  }
  return (
    <div>
      <TableRules {...props} onDirty={report("rules")} />
      <Features {...props} onDirty={report("features")} />
    </div>
  )
}
