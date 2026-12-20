"use client"

import { useState } from "react"
import { ChevronDown, Plus, Trash2 } from "lucide-react"
import type { Option, Question } from "@/lib/opus-connect/schema"
import {
  FeaturePicker,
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

const newOption = (): Option => ({
  id: newSlug("op"),
  label: "Nueva opción",
  icon: "",
  active: true,
  exclusive: false,
  noun: "",
  tables: null,
  has: [],
  needs: [],
  wants: [],
})
const newQuestion = (): Question => ({
  id: newSlug("preg"),
  role: "general",
  title: "",
  text: "Nueva pregunta",
  hint: "",
  summary: "Nueva pregunta",
  type: "single",
  required: true,
  // Hidden until it is ready.
  active: false,
  withPrevious: false,
  allowExact: false,
  options: [newOption()],
})

export function QuestionsTab(props: SectionProps) {
  const { draft, setDraft, saveBar } = useSection("questions", props)
  const [open, setOpen] = useState("")
  const features = props.config.features

  const change = (id: string, patch: Partial<Question>) => setDraft(draft.map((q) => (q.id === id ? { ...q, ...patch } : q)))
  const changeOption = (q: Question, id: string, patch: Partial<Option>) =>
    change(q.id, { options: q.options.map((o) => (o.id === id ? { ...o, ...patch } : o)) })

  return (
    <div>
      <p className="text-sm text-[var(--text-muted)]">
        Eliminar o desactivar una pregunta no afecta a los prospectos ya guardados: conservan sus respuestas tal como las dieron.
      </p>
      <ul className="mt-4 space-y-3">
        {draft.map((q, index) => {
          const expanded = open === q.id
          return (
            <li key={q.id} className={cardClass} data-testid="pregunta">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? "" : q.id)}
                  className="flex min-w-0 flex-1 basis-60 items-center gap-2 text-left"
                >
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden />
                  <span className={`font-semibold ${q.active ? "text-[var(--ink)]" : "text-[var(--gray-500)]"}`}>
                    {q.text}
                    {!q.active && " (inactiva)"}
                  </span>
                </button>
                <Toggle label="Activa" checked={q.active} onChange={(active) => change(q.id, { active })} />
                <OrderButtons index={index} count={draft.length} name={q.text} onMove={(d) => setDraft(moveItem(draft, index, d))} />
                <button
                  type="button"
                  className={iconButton}
                  aria-label={`Eliminar ${q.text}`}
                  onClick={() => {
                    if (confirm(`¿Eliminar la pregunta "${q.text}"? Si solo querés ocultarla, desactivala.`)) {
                      setDraft(draft.filter((x) => x.id !== q.id))
                    }
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {expanded && (
                <div className="mt-4 space-y-4 border-t border-[var(--border-light)] pt-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <TextField label="Título de la pantalla" value={q.title} onChange={(title) => change(q.id, { title })} />
                    <TextField label="Pregunta" value={q.text} onChange={(text) => change(q.id, { text })} />
                    <TextField label="Aclaración (opcional)" value={q.hint} onChange={(hint) => change(q.id, { hint })} />
                    <TextField
                      label="Etiqueta del resumen"
                      hint="Se usa en la propuesta y en el mensaje de WhatsApp."
                      value={q.summary}
                      onChange={(summary) => change(q.id, { summary })}
                    />
                    <SelectField
                      label="Uso en la recomendación"
                      value={q.role}
                      onChange={(role) =>
                        change(q.id, { role, type: role === "general" ? q.type : "single", allowExact: role === "tables" && q.allowExact })
                      }
                      options={[
                        { value: "general", label: "General" },
                        { value: "business", label: "Define el tipo de negocio" },
                        { value: "tables", label: "Define la cantidad de mesas" },
                      ]}
                    />
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    {q.role === "general" && (
                      <Toggle label="Selección múltiple" checked={q.type === "multi"} onChange={(on) => change(q.id, { type: on ? "multi" : "single" })} />
                    )}
                    <Toggle label="Obligatoria" checked={q.required} onChange={(required) => change(q.id, { required })} />
                    <Toggle
                      label="En la misma pantalla que la anterior"
                      checked={q.withPrevious}
                      onChange={(withPrevious) => change(q.id, { withPrevious })}
                    />
                    {q.role === "tables" && (
                      <Toggle label="Permitir “Otra cantidad”" checked={q.allowExact} onChange={(allowExact) => change(q.id, { allowExact })} />
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-[var(--ink)]">Opciones</h3>
                  <ul className="space-y-3">
                    {q.options.map((o, i) => (
                      <li key={o.id} className="space-y-3 rounded-xl bg-[var(--surface)] p-3">
                        <div className="flex flex-wrap items-end gap-2">
                          <TextField label="Texto" className="flex-1 basis-48" value={o.label} onChange={(label) => changeOption(q, o.id, { label })} />
                          <SelectField label="Ícono" className="w-36" value={o.icon} onChange={(icon) => changeOption(q, o.id, { icon })} options={iconOptions} />
                          {q.role === "tables" && (
                            <NumberField label="Mesas (máx.)" className="w-28" value={o.tables} onChange={(tables) => changeOption(q, o.id, { tables })} />
                          )}
                          {q.role === "business" && (
                            <TextField label="Cómo nombrarlo" className="w-44" value={o.noun} onChange={(noun) => changeOption(q, o.id, { noun })} />
                          )}
                          <OrderButtons
                            index={i}
                            count={q.options.length}
                            name={o.label}
                            onMove={(d) => change(q.id, { options: moveItem(q.options, i, d) })}
                          />
                          <button
                            type="button"
                            className={iconButton}
                            aria-label={`Eliminar ${o.label}`}
                            onClick={() => change(q.id, { options: q.options.filter((x) => x.id !== o.id) })}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-x-5 gap-y-2">
                          <Toggle label="Activa" checked={o.active} onChange={(active) => changeOption(q, o.id, { active })} />
                          {q.type === "multi" && (
                            <Toggle label="Excluye a las demás" checked={o.exclusive} onChange={(exclusive) => changeOption(q, o.id, { exclusive })} />
                          )}
                        </div>
                        {q.role === "general" && (
                          <details>
                            <summary className="cursor-pointer text-sm font-semibold text-[var(--accent)]">Qué significa esta respuesta</summary>
                            <div className="mt-2 space-y-3">
                              <FeaturePicker label="Ya lo tiene (no se le sugiere)" features={features} value={o.has} onChange={(has) => changeOption(q, o.id, { has })} />
                              <FeaturePicker label="Le conviene incorporar" features={features} value={o.needs} onChange={(needs) => changeOption(q, o.id, { needs })} />
                              <FeaturePicker label="Lo pide (máxima prioridad)" features={features} value={o.wants} onChange={(wants) => changeOption(q, o.id, { wants })} />
                            </div>
                          </details>
                        )}
                      </li>
                    ))}
                  </ul>
                  <button type="button" className={secondaryButton} onClick={() => change(q.id, { options: [...q.options, newOption()] })}>
                    <Plus className="w-4 h-4" /> Agregar opción
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <button
        type="button"
        className={`${secondaryButton} mt-4`}
        onClick={() => {
          const q = newQuestion()
          setDraft([...draft, q])
          setOpen(q.id)
        }}
      >
        <Plus className="w-4 h-4" /> Nueva pregunta
      </button>
      {saveBar}
    </div>
  )
}
