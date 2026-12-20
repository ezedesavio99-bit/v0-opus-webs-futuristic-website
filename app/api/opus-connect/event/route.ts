import { after, NextResponse } from "next/server"
import { jsonError } from "@/lib/opus-nfc/auth"
import { sendToMeta } from "@/lib/opus-connect/meta"
import { readPublicBody } from "@/lib/opus-connect/public-api"
import { eventSchema } from "@/lib/opus-connect/schema"
import { getConfig, getConnectStore } from "@/lib/opus-connect/store"

/** Anonymous journey events. */
export async function POST(request: Request) {
  const result = await readPublicBody(request)
  if ("error" in result) return result.error
  const parsed = eventSchema.safeParse(result.body)
  if (!parsed.success) return jsonError("Evento inválido.", 400)

  if (process.env.META_CAPI_ACCESS_TOKEN) {
    after(async () => {
      const config = await getConfig().catch(() => null)
      if (config) await sendToMeta(request, config.content.metaPixelId, parsed.data)
    })
  }
  try {
    await getConnectStore()?.addEvent(parsed.data)
  } catch (error) {
    console.error("Opus Connect evento:", error)
    return jsonError("No se pudo registrar.", 500)
  }
  return NextResponse.json({ ok: true })
}
