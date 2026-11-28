import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"
import { isAdmin, jsonError } from "./auth"
import { getStore } from "./store"
import type { NfcItem, NfcStore } from "./types"

/** Shared guard for admin endpoints: session, storage and error handling. */
export async function withAdmin(handler: (store: NfcStore) => Promise<NextResponse>) {
  if (!(await isAdmin())) return jsonError("Sesión no válida. Volvé a ingresar.", 401)
  const store = getStore()
  if (!store) return jsonError("Falta configurar la base de datos (DATABASE_URL).", 503)
  try {
    return await handler(store)
  } catch (error) {
    console.error("Opus NFC admin:", error)
    return jsonError("No se pudo completar la operación. Intentá nuevamente.", 500)
  }
}

export const refreshLanding = () => revalidatePath("/opus-nfc")

const UPLOADED = "/api/opus-nfc/images/"

/** Removes an uploaded image once no item references it. */
export async function dropUnusedImage(store: NfcStore, url: string | null, items: NfcItem[]) {
  if (!url?.startsWith(UPLOADED) || items.some((item) => item.imageUrl === url)) return
  await store.deleteImage(url.slice(UPLOADED.length))
}
