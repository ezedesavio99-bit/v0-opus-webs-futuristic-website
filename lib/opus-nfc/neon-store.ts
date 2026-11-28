// Only type imports here: this file stays loadable on its own for SQL checks.
import type { NfcItem, NfcSettings, NfcStore, StoredImage } from "./types"

export type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => PromiseLike<any>

/** Postgres "relation does not exist": nothing has been saved yet. */
const isMissingTable = (error: unknown) => (error as { code?: string })?.code === "42P01"

export function createNeonStore(sql: Sql): NfcStore {
  let schema: Promise<void> | null = null

  const ensureSchema = () => {
    schema ??= (async () => {
      await sql`CREATE TABLE IF NOT EXISTS nfc_items (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`
      await sql`CREATE TABLE IF NOT EXISTS nfc_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`
      await sql`CREATE TABLE IF NOT EXISTS nfc_images (
        id TEXT PRIMARY KEY,
        mime TEXT NOT NULL,
        data TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`
    })().catch((error) => {
      schema = null
      throw error
    })
    return schema
  }

  const read = async <T>(query: () => PromiseLike<T[]>): Promise<T[]> => {
    try {
      return await query()
    } catch (error) {
      if (isMissingTable(error)) return []
      throw error
    }
  }

  return {
    async listItems() {
      const rows = await read<{ id: string; data: NfcItem }>(() => sql`SELECT id, data FROM nfc_items`)
      return rows.map((row) => ({ ...row.data, id: row.id }))
    },
    async saveItem(item) {
      await ensureSchema()
      await sql`INSERT INTO nfc_items (id, data) VALUES (${item.id}, ${JSON.stringify(item)}::jsonb)
        ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = CURRENT_TIMESTAMP`
    },
    async deleteItem(id) {
      await ensureSchema()
      await sql`DELETE FROM nfc_items WHERE id = ${id}`
    },
    async getSettings() {
      const rows = await read<{ key: string; value: string }>(() => sql`SELECT key, value FROM nfc_settings`)
      return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Partial<NfcSettings>
    },
    async saveSettings(settings) {
      await ensureSchema()
      await sql`INSERT INTO nfc_settings (key, value) VALUES ('whatsapp', ${settings.whatsapp})
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`
    },
    async saveImage(image) {
      await ensureSchema()
      await sql`INSERT INTO nfc_images (id, mime, data) VALUES (${image.id}, ${image.mime}, ${image.data})`
    },
    async getImage(id) {
      const rows = await read<StoredImage>(() => sql`SELECT id, mime, data FROM nfc_images WHERE id = ${id}`)
      return rows[0] ?? null
    },
    async deleteImage(id) {
      await ensureSchema()
      await sql`DELETE FROM nfc_images WHERE id = ${id}`
    },
  }
}
