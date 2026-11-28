import { neon } from "@neondatabase/serverless"
import { WHATSAPP_NUMBER } from "@/lib/whatsapp"
import { createFileStore } from "./file-store"
import { createNeonStore, type Sql } from "./neon-store"
import type { Catalog, NfcItem, NfcStore } from "./types"

let cached: NfcStore | null = null

export function getStore(): NfcStore | null {
  if (cached) return cached
  if (process.env.DATABASE_URL) {
    cached = createNeonStore(neon(process.env.DATABASE_URL) as unknown as Sql)
  } else if (process.env.NFC_DATA_DIR) {
    cached = createFileStore(process.env.NFC_DATA_DIR)
  }
  return cached
}

export const sortItems = (items: NfcItem[]) =>
  [...items].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "es"))

const emptyCatalog = (): Catalog => ({ items: [], settings: { whatsapp: WHATSAPP_NUMBER } })

export async function getCatalog(): Promise<Catalog> {
  const store = getStore()
  if (!store) return emptyCatalog()
  const [items, settings] = await Promise.all([store.listItems(), store.getSettings()])
  return { items: sortItems(items), settings: { whatsapp: settings.whatsapp || WHATSAPP_NUMBER } }
}

/**
 * Catalog for the public landing. At build time (or in development) a database
 * problem yields an empty catalog; during revalidation it throws so Next keeps
 * serving the last good page instead of caching an empty one.
 */
export async function getPublicCatalog(): Promise<Catalog> {
  try {
    const catalog = await getCatalog()
    return { ...catalog, items: catalog.items.filter((item) => item.active) }
  } catch (error) {
    console.error("Opus NFC: no se pudo leer el catálogo", error)
    if (process.env.NEXT_PHASE === "phase-production-build" || process.env.NODE_ENV !== "production") {
      return emptyCatalog()
    }
    throw error
  }
}
