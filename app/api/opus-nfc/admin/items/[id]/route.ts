import { NextResponse } from "next/server"
import { dropUnusedImage, refreshLanding, withAdmin } from "@/lib/opus-nfc/admin-api"
import { jsonError } from "@/lib/opus-nfc/auth"
import { itemSchema } from "@/lib/opus-nfc/schema"

type Context = { params: Promise<{ id: string }> }

export async function PUT(request: Request, { params }: Context) {
  const { id } = await params
  return withAdmin(async (store) => {
    const parsed = itemSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) return jsonError(parsed.error.issues[0].message, 400)
    const items = await store.listItems()
    const previous = items.find((item) => item.id === id)
    if (!previous) return jsonError("El producto ya no existe.", 404)
    const item = { ...parsed.data, id }
    await store.saveItem(item)
    await dropUnusedImage(store, previous.imageUrl, [...items.filter((i) => i.id !== id), item])
    refreshLanding()
    return NextResponse.json({ item })
  })
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params
  return withAdmin(async (store) => {
    const items = await store.listItems()
    const previous = items.find((item) => item.id === id)
    if (!previous) return jsonError("El producto ya no existe.", 404)
    await store.deleteItem(id)
    const remaining = items.filter((i) => i.id !== id)
    await dropUnusedImage(store, previous.imageUrl, remaining)
    refreshLanding()
    return NextResponse.json({ ok: true })
  })
}
