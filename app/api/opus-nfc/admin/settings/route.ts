import { NextResponse } from "next/server"
import { refreshLanding, withAdmin } from "@/lib/opus-nfc/admin-api"
import { jsonError } from "@/lib/opus-nfc/auth"
import { settingsSchema } from "@/lib/opus-nfc/schema"

export async function PUT(request: Request) {
  return withAdmin(async (store) => {
    const parsed = settingsSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) return jsonError(parsed.error.issues[0].message, 400)
    await store.saveSettings(parsed.data)
    refreshLanding()
    return NextResponse.json({ settings: parsed.data })
  })
}
