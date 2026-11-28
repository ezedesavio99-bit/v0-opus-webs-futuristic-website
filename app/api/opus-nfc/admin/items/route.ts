import { randomUUID } from "node:crypto"
import { NextResponse } from "next/server"
import { refreshLanding, withAdmin } from "@/lib/opus-nfc/admin-api"
import { jsonError } from "@/lib/opus-nfc/auth"
import { itemSchema, reorderSchema } from "@/lib/opus-nfc/schema"
import { getCatalog } from "@/lib/opus-nfc/store"

export async function GET() {
  return withAdmin(async () => NextResponse.json(await getCatalog()))
}

export async function POST(request: Request) {
  return withAdmin(async (store) => {
    const parsed = itemSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) return jsonError(parsed.error.issues[0].message, 400)
    const item = { ...parsed.data, id: randomUUID() }
    await store.saveItem(item)
    refreshLanding()
    return NextResponse.json({ item }, { status: 201 })
  })
}

/** Reorder: receives every id in its new order. */
export async function PATCH(request: Request) {
  return withAdmin(async (store) => {
    const parsed = reorderSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) return jsonError("Orden inválido", 400)
    const items = await store.listItems()
    for (const item of items) {
      const sortOrder = parsed.data.ids.indexOf(item.id)
      if (sortOrder >= 0 && sortOrder !== item.sortOrder) await store.saveItem({ ...item, sortOrder })
    }
    refreshLanding()
    return NextResponse.json({ ok: true })
  })
}
