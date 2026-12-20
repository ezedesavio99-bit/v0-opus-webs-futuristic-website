import { NextResponse } from "next/server"
import { dropUnusedImage, refreshLanding, withAdmin } from "@/lib/opus-nfc/admin-api"
import { jsonError } from "@/lib/opus-nfc/auth"
import { sectionNames, sectionSchemas, type Content, type SectionName } from "@/lib/opus-connect/schema"
import { getConfig, getConnectStore, getWhatsapp } from "@/lib/opus-connect/store"

export async function GET() {
  return withAdmin(async () => {
    const [config, whatsapp] = await Promise.all([getConfig(), getWhatsapp()])
    return NextResponse.json({ config, whatsapp })
  })
}

/** Replaces one whole section. */
export async function PUT(request: Request) {
  return withAdmin(async (nfcStore) => {
    const body = await request.json().catch(() => null)
    const section = body?.section as SectionName
    if (!sectionNames.includes(section)) return jsonError("Sección inválida.", 400)
    const parsed = sectionSchemas[section].safeParse(body.data)
    if (!parsed.success) return jsonError(parsed.error.issues[0].message, 400)

    const previous = await getConfig()
    await getConnectStore()!.saveConfig(section, parsed.data)
    if (section === "content") {
      const next = parsed.data as Content
      const inUse = [next.phoneCover, next.resultImage]
      const items = await nfcStore.listItems()
      for (const url of [previous.content.phoneCover, previous.content.resultImage]) {
        if (!inUse.includes(url)) await dropUnusedImage(nfcStore, url, items)
      }
    }
    refreshLanding()
    return NextResponse.json({ data: parsed.data })
  })
}
