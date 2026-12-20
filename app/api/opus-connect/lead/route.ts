import { NextResponse } from "next/server"
import { jsonError } from "@/lib/opus-nfc/auth"
import { analyze, isComplete, keepValid, recommend, resolvePack } from "@/lib/opus-connect/engine"
import type { PackSnapshot } from "@/lib/opus-connect/leads"
import { readPublicBody } from "@/lib/opus-connect/public-api"
import { leadInputSchema, type Pack, type Variant } from "@/lib/opus-connect/schema"
import { getConfig, getConnectStore, publicConfig } from "@/lib/opus-connect/store"

const snapshot = (pack: Pack | null, variant: Variant): PackSnapshot =>
  pack
    ? { packId: pack.id, name: pack.name, units: pack.units, variant: pack.variant, price: pack.price }
    : { packId: null, name: "Cotización personalizada", units: null, variant, price: null }

/**
 * Saves a finished questionnaire. The browser only sends answers and the chosen
 * quantity: recommendation and prices are always worked out here.
 */
export async function POST(request: Request) {
  const result = await readPublicBody(request)
  if ("error" in result) return result.error
  const parsed = leadInputSchema.safeParse(result.body)
  if (!parsed.success) return jsonError("Datos inválidos.", 400)
  const { id, sessionId, selection, whatsapp } = parsed.data

  try {
    const config = await getConfig()
    const answers = keepValid(config.questions, parsed.data.answers)
    if (!isComplete(config.questions, answers)) return jsonError("Faltan respuestas.", 422)

    const analysis = analyze(config, answers)
    const variant = config.rules.defaultVariant
    const store = getConnectStore()
    await store?.saveLead({
      id,
      sessionId,
      businessId: analysis.business.id,
      businessLabel: analysis.business.label,
      tablesCount: analysis.tables.count,
      answers,
      summary: analysis.summary,
      needs: analysis.needs.map((f) => f.label),
      recommended: snapshot(recommend(config, analysis.tables, variant).recommended, variant),
      selected: selection && snapshot(resolvePack(config.packs, selection), selection.variant),
      whatsapp,
    })
    // Current packs, in case the visitor opened the page before a price change.
    return NextResponse.json({ saved: !!store, packs: publicConfig(config).packs })
  } catch (error) {
    console.error("Opus Connect prospecto:", error)
    return jsonError("No se pudo guardar.", 500)
  }
}
