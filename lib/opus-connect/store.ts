import { neon } from "@neondatabase/serverless"
import type { Sql } from "@/lib/opus-nfc/neon-store"
import { getStore } from "@/lib/opus-nfc/store"
import { WHATSAPP_NUMBER } from "@/lib/whatsapp"
import { defaultConfig } from "./defaults"
import { createConnectFileStore } from "./file-store"
import type { ConnectStore } from "./leads"
import { createConnectNeonStore } from "./neon-store"
import { sectionNames, sectionSchemas, type ConnectConfig } from "./schema"

let cached: ConnectStore | null = null

/** Same database (or local folder) as the existing Opus NFC panel. */
export function getConnectStore(): ConnectStore | null {
  if (cached) return cached
  if (process.env.DATABASE_URL) {
    cached = createConnectNeonStore(neon(process.env.DATABASE_URL) as unknown as Sql)
  } else if (process.env.NFC_DATA_DIR) {
    cached = createConnectFileStore(process.env.NFC_DATA_DIR)
  }
  return cached
}

/** Saved sections over the defaults. A section that no longer validates falls back to its default. */
export async function getConfig(): Promise<ConnectConfig> {
  const saved = (await getConnectStore()?.getConfig()) ?? {}
  const config: Record<string, unknown> = { ...defaultConfig }
  for (const name of sectionNames) {
    if (saved[name] === undefined) continue
    const parsed = sectionSchemas[name].safeParse(saved[name])
    if (parsed.success) config[name] = parsed.data
    else console.error(`Opus Connect: sección "${name}" inválida, se usan los valores iniciales`, parsed.error.issues[0])
  }
  return config as ConnectConfig
}

/** What visitors may see: nothing that was turned off travels to the browser. */
export const publicConfig = (config: ConnectConfig): ConnectConfig => ({
  ...config,
  features: config.features.filter((f) => f.availability !== "hidden"),
  questions: config.questions
    .filter((q) => q.active)
    .map((q) => ({ ...q, options: q.options.filter((o) => o.active) })),
  packs: config.packs.filter((p) => p.active),
})

/** The number already managed by the existing panel. */
export async function getWhatsapp() {
  return (await getStore()?.getSettings())?.whatsapp || WHATSAPP_NUMBER
}

/**
 * Data for the public landing. At build time (or in development) a database
 * problem yields the defaults; during revalidation it throws so Next keeps
 * serving the last good page instead of publishing outdated prices.
 */
export async function getLandingData() {
  try {
    const [config, whatsapp] = await Promise.all([getConfig(), getWhatsapp()])
    return { config: publicConfig(config), whatsapp }
  } catch (error) {
    console.error("Opus Connect: no se pudo leer la configuración", error)
    if (process.env.NEXT_PHASE === "phase-production-build" || process.env.NODE_ENV !== "production") {
      return { config: defaultConfig, whatsapp: WHATSAPP_NUMBER }
    }
    throw error
  }
}
