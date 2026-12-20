import { z } from "zod"

const text = (max: number) => z.string().trim().max(max)
const required = (max: number, label: string) => text(max).min(1, `${label}: no puede quedar vacío.`)
const slug = z.string().regex(/^[a-z0-9-]{1,60}$/, "Identificador inválido")
const image = z
  .string()
  .regex(/^(\/api\/opus-nfc\/images\/[0-9a-f-]{36}|\/images\/[\w\-./]+)$/, "Imagen inválida")
  .nullable()

const unique = <T extends { id: string }>(items: T[]) => new Set(items.map((i) => i.id)).size === items.length
const repeated = { message: "Hay elementos con el mismo identificador." }

export const featureSchema = z.object({
  id: slug,
  label: required(60, "Nombre de la funcionalidad"),
  icon: text(40),
  /** What it does, shown in the benefits grid. */
  description: text(240),
  /** Why we suggest it, when the business does not have it. */
  reason: text(240),
  /** Used instead when the business already has it. Never phrased as a gap. */
  ownedText: text(240),
  /** included = comes with the packs · addon = quoted separately · hidden = not offered */
  availability: z.enum(["included", "addon", "hidden"]),
  /** Suggested even if no answer asked for it. */
  byDefault: z.boolean(),
})

export const optionSchema = z.object({
  id: slug,
  label: required(90, "Texto de la opción"),
  icon: text(40),
  active: z.boolean(),
  /** Selecting it clears the others (e.g. "Ninguna de estas"). */
  exclusive: z.boolean(),
  /** Business question only: how texts refer to it ("tu cafetería"). */
  noun: text(60),
  /** Tables question only: number used by the rules (upper end of the range). */
  tables: z.number().int().min(1).max(10_000).nullable(),
  /** Feature ids: already has / would benefit from / explicitly asks for. */
  has: z.array(slug).max(20),
  needs: z.array(slug).max(20),
  wants: z.array(slug).max(20),
})

export const questionSchema = z
  .object({
    id: slug,
    role: z.enum(["business", "tables", "general"]),
    title: text(120),
    text: required(160, "Pregunta"),
    hint: text(160),
    /** Short label for the summary and the WhatsApp message. */
    summary: required(60, "Etiqueta del resumen"),
    type: z.enum(["single", "multi"]),
    required: z.boolean(),
    active: z.boolean(),
    /** Shown on the same screen as the previous question. */
    withPrevious: z.boolean(),
    /** Tables question: offer "Otra cantidad" with a number input. */
    allowExact: z.boolean(),
    options: z.array(optionSchema).max(20).refine(unique, repeated),
  })
  .refine((q) => !q.active || q.options.some((o) => o.active), {
    message: "Cada pregunta activa necesita al menos una opción activa.",
  })
  .refine((q) => q.role === "general" || q.type === "single", {
    message: "Las preguntas de tipo de negocio y de mesas deben ser de selección única.",
  })
  .refine((q) => q.role !== "tables" || q.options.every((o) => !o.active || o.tables !== null), {
    message: "En la pregunta de mesas, cada opción activa necesita una cantidad de referencia.",
  })
  .refine((q) => q.role === "tables" || !q.allowExact, {
    message: "“Otra cantidad” solo se puede usar en la pregunta de mesas.",
  })

const questionsSchema = z
  .array(questionSchema)
  .max(30)
  .refine(unique, repeated)
  .refine((qs) => qs.some((q) => q.active), { message: "Tiene que haber al menos una pregunta activa." })
  .refine((qs) => (["business", "tables"] as const).every((r) => qs.filter((q) => q.active && q.role === r).length <= 1), {
    message: "Solo puede haber una pregunta activa de tipo de negocio y una de mesas.",
  })

export const packSchema = z.object({
  id: slug,
  name: required(90, "Nombre del pack"),
  units: z.number().int().min(1, "La cantidad debe ser 1 o más.").max(10_000),
  variant: z.enum(["personalizado", "generico"]),
  /** Final sale price in ARS. null = custom quote. */
  price: z.number().int("Usá precios sin centavos.").min(1, "El precio debe ser mayor a 0.").max(1_000_000_000).nullable(),
  /** Visible on the landing. */
  active: z.boolean(),
  /** Can be ordered now. Otherwise it is neither offered nor recommended. */
  available: z.boolean(),
  /** Features this pack does not include even if they are generally included. */
  excludes: z.array(slug).max(20),
})

const packsSchema = z
  .array(packSchema)
  .max(60)
  .refine(unique, repeated)
  .refine(
    (packs) => {
      const keys = packs.filter((p) => p.active).map((p) => `${p.variant}-${p.units}`)
      return new Set(keys).size === keys.length
    },
    { message: "Hay dos packs activos con la misma cantidad y el mismo tipo." },
  )

const units = z.number().int().min(1).max(10_000)

const rulesSchema = z.object({
  defaultVariant: z.enum(["personalizado", "generico"]),
  maxHighlights: z.number().int().min(1).max(12),
  /** First matching range wins. */
  tables: z
    .array(
      z
        .object({
          id: slug,
          min: z.number().int().min(1).max(10_000),
          max: z.number().int().min(1).max(10_000).nullable(),
          units,
          /** null = nearest smaller / larger pack. */
          lowerUnits: units.nullable(),
          higherUnits: units.nullable(),
          /** Suggest a custom quote besides the pack. */
          quote: z.boolean(),
          reason: text(300),
        })
        .refine((r) => r.max === null || r.max >= r.min, { message: "En una regla, “hasta” es menor que “desde”." }),
    )
    .max(30)
    .refine(unique, repeated),
})

const contentSchema = z.object({
  heroTitle: required(140, "Título principal"),
  heroSubtitle: text(240),
  heroCta: required(60, "Botón principal"),
  heroNote: text(120),
  continueLabel: required(40, "Botón continuar"),
  backLabel: required(40, "Botón volver"),
  finishLabel: required(60, "Botón final del cuestionario"),
  resultTitle: required(160, "Título del resultado"),
  resultSubtitle: text(240),
  packsTitle: text(120),
  benefitsTitle: text(120),
  customText: text(200),
  genericText: text(200),
  quoteTitle: required(90, "Título de cotización"),
  quoteText: text(200),
  whatsappCta: required(60, "Botón de WhatsApp"),
  whatsappIntro: required(240, "Inicio del mensaje"),
  whatsappClosing: text(240),
  heroVideoLabel: required(40, "Botón que lleva al video").default("Mirá el video"),
  videoCue: text(80).default("Empezá por acá: tocá play"),
  featuresTitle: required(120, "Título de funciones").default("Todo lo que se abre con un solo toque."),
  videoTitle: required(120, "Título del video").default("Mirá cómo funciona OPUS CONNECT"),
  videoUrl: z
    .string()
    .trim()
    .max(400)
    .refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "El video debe ser un enlace https://"),
  phoneCover: image,
  resultImage: image,
  metaPixelId: z.string().trim().regex(/^(\d{8,20})?$/, "El ID del Pixel son solo números."),
})

export const sectionSchemas = {
  features: z.array(featureSchema).max(20).refine(unique, repeated),
  questions: questionsSchema,
  packs: packsSchema,
  rules: rulesSchema,
  content: contentSchema,
}

export type SectionName = keyof typeof sectionSchemas
export const sectionNames = Object.keys(sectionSchemas) as SectionName[]

export type Feature = z.infer<typeof featureSchema>
export type Option = z.infer<typeof optionSchema>
export type Question = z.infer<typeof questionSchema>
export type Pack = z.infer<typeof packSchema>
export type Variant = Pack["variant"]
export type Rules = z.infer<typeof rulesSchema>
export type TableRule = Rules["tables"][number]
export type Content = z.infer<typeof contentSchema>
export type ConnectConfig = {
  features: Feature[]
  questions: Question[]
  packs: Pack[]
  rules: Rules
  content: Content
}

export const answersSchema = z.record(
  slug,
  z.object({
    options: z.array(slug).max(20),
    exact: z.number().int().min(1).max(10_000).optional(),
  }),
)
export type Answers = z.infer<typeof answersSchema>

/** units null = custom quote. */
export const selectionSchema = z.object({
  units: units.nullable(),
  variant: z.enum(["personalizado", "generico"]),
})
export type Selection = z.infer<typeof selectionSchema>

export const leadStatuses = ["nuevo", "contactado", "negociacion", "vendido", "no_interesado"] as const
export type LeadStatus = (typeof leadStatuses)[number]
export const statusLabels: Record<LeadStatus, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  negociacion: "En negociación",
  vendido: "Vendido",
  no_interesado: "No interesado",
}

export const eventTypes = [
  "PageView",
  "ViewContent",
  "QuizStart",
  "QuizStepCompleted",
  "QuizCompleted",
  "RecommendationViewed",
  "PackSelected",
  "WhatsAppClick",
] as const
export type EventType = (typeof eventTypes)[number]

export const eventSchema = z.object({
  sessionId: z.string().uuid(),
  type: z.enum(eventTypes),
  detail: z.string().regex(/^[\w-]{0,80}$/).default(""),
})

export const leadInputSchema = z.object({
  id: z.string().uuid(),
  sessionId: z.string().uuid(),
  answers: answersSchema,
  selection: selectionSchema.nullable().default(null),
  whatsapp: z.boolean().default(false),
})
