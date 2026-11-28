import { z } from "zod"

const text = (max: number) => z.string().trim().max(max)
const list = z.array(text(160).min(1)).max(20)
const money = z.number().finite().min(0).max(1_000_000_000).nullable()

export const itemSchema = z
  .object({
    kind: z.enum(["combo", "producto"]),
    name: text(90).min(2, "El nombre es obligatorio"),
    description: text(600),
    includes: list,
    features: list,
    customization: text(400),
    signsCount: z.number().int().min(0).max(10_000).nullable(),
    price: money,
    promoPrice: money,
    promoActive: z.boolean(),
    featured: z.boolean(),
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(100_000),
    imageUrl: z
      .string()
      .regex(/^(\/api\/opus-nfc\/images\/[0-9a-f-]{36}|\/images\/[\w\-./]+)$/, "Imagen inválida")
      .nullable(),
  })
  .refine((v) => !v.promoActive || (v.price !== null && v.promoPrice !== null && v.promoPrice < v.price), {
    message: "Para activar la promoción cargá un precio y un precio promocional menor.",
    path: ["promoPrice"],
  })

export const settingsSchema = z.object({
  whatsapp: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .pipe(z.string().min(8, "Número demasiado corto").max(15, "Número demasiado largo")),
})

export const reorderSchema = z.object({ ids: z.array(z.string().uuid()).max(500) })
