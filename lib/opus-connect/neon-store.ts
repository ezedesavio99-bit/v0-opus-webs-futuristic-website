// Only type imports here: this file stays loadable on its own for SQL checks.
import type { Sql } from "../opus-nfc/neon-store"
import type { ConnectStore, Lead, PackCount, Stats } from "./leads"

const isMissingTable = (error: unknown) => (error as { code?: string })?.code === "42P01"

export function createConnectNeonStore(sql: Sql): ConnectStore {
  /** Same statements as scripts/create-opus-connect-tables.sql. */
  const createTables = async () => {
    await sql`CREATE TABLE IF NOT EXISTS connect_config (
      section TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`
    await sql`CREATE TABLE IF NOT EXISTS connect_leads (
      id UUID PRIMARY KEY,
      session_id UUID NOT NULL,
      business_id TEXT NOT NULL,
      business_label TEXT NOT NULL,
      tables_count INTEGER,
      answers JSONB NOT NULL,
      summary JSONB NOT NULL,
      needs JSONB NOT NULL,
      recommended JSONB NOT NULL,
      selected JSONB,
      whatsapp_at TIMESTAMPTZ,
      status TEXT NOT NULL DEFAULT 'nuevo'
        CHECK (status IN ('nuevo', 'contactado', 'negociacion', 'vendido', 'no_interesado')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`
    await sql`CREATE INDEX IF NOT EXISTS idx_connect_leads_created_at ON connect_leads (created_at DESC)`
    await sql`CREATE TABLE IF NOT EXISTS connect_events (
      session_id UUID NOT NULL,
      type TEXT NOT NULL,
      detail TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (session_id, type, detail)
    )`
    await sql`CREATE INDEX IF NOT EXISTS idx_connect_events_created_at ON connect_events (created_at)`
  }

  /** Creates the tables on the first write that needs them, then retries once. */
  const write = async (query: () => PromiseLike<unknown>) => {
    try {
      await query()
    } catch (error) {
      if (!isMissingTable(error)) throw error
      // Another request may be creating them at the same time: the retry decides.
      await createTables().catch((e) => console.error("Opus Connect: creación de tablas", e))
      await query()
    }
  }

  const read = async <T = any>(query: () => PromiseLike<T[]>): Promise<T[]> => {
    try {
      return await query()
    } catch (error) {
      if (isMissingTable(error)) return []
      throw error
    }
  }

  const json = (value: unknown) => (value === null ? null : JSON.stringify(value))
  const iso = (value: unknown) => (value ? new Date(value as string).toISOString() : null)

  return {
    async getConfig() {
      const rows = await read(() => sql`SELECT section, data FROM connect_config`)
      return Object.fromEntries(rows.map((r) => [r.section, r.data]))
    },

    saveConfig: (section, data) =>
      write(
        () => sql`INSERT INTO connect_config (section, data) VALUES (${section}, ${json(data)}::jsonb)
          ON CONFLICT (section) DO UPDATE SET data = EXCLUDED.data, updated_at = CURRENT_TIMESTAMP`,
      ),

    // Sent again as the visitor advances. The session must match, and the commercial status is never touched here.
    saveLead: (lead) =>
      write(
        () => sql`INSERT INTO connect_leads AS l
            (id, session_id, business_id, business_label, tables_count, answers, summary, needs, recommended, selected, whatsapp_at)
          VALUES (${lead.id}, ${lead.sessionId}, ${lead.businessId}, ${lead.businessLabel}, ${lead.tablesCount},
            ${json(lead.answers)}::jsonb, ${json(lead.summary)}::jsonb, ${json(lead.needs)}::jsonb,
            ${json(lead.recommended)}::jsonb, ${json(lead.selected)}::jsonb,
            CASE WHEN ${lead.whatsapp}::boolean THEN CURRENT_TIMESTAMP END)
          ON CONFLICT (id) DO UPDATE SET
            business_id = EXCLUDED.business_id,
            business_label = EXCLUDED.business_label,
            tables_count = EXCLUDED.tables_count,
            answers = EXCLUDED.answers,
            summary = EXCLUDED.summary,
            needs = EXCLUDED.needs,
            recommended = EXCLUDED.recommended,
            selected = COALESCE(EXCLUDED.selected, CASE WHEN l.answers = EXCLUDED.answers THEN l.selected END),
            whatsapp_at = COALESCE(l.whatsapp_at, EXCLUDED.whatsapp_at),
            updated_at = CURRENT_TIMESTAMP
          WHERE l.session_id = EXCLUDED.session_id`,
      ),

    async listLeads(f) {
      const [rows, businesses] = await Promise.all([
        read(
          () => sql`SELECT id, business_id, business_label, tables_count, summary, needs, recommended, selected,
              whatsapp_at, status, created_at, COUNT(*) OVER ()::int AS total
            FROM connect_leads
            WHERE (${f.from}::timestamptz IS NULL OR created_at >= ${f.from}::timestamptz)
              AND (${f.to}::timestamptz IS NULL OR created_at < ${f.to}::timestamptz)
              AND (${f.business}::text IS NULL OR business_id = ${f.business}::text)
              AND (${f.minTables}::int IS NULL OR tables_count >= ${f.minTables}::int)
              AND (${f.maxTables}::int IS NULL OR tables_count <= ${f.maxTables}::int)
              AND (${f.status}::text IS NULL OR status = ${f.status}::text)
            ORDER BY created_at DESC, id
            LIMIT ${f.limit}::int OFFSET ${f.offset}::int`,
        ),
        read<{ id: string; label: string }>(
          () => sql`SELECT business_id AS id, MAX(business_label) AS label FROM connect_leads GROUP BY business_id ORDER BY 2`,
        ),
      ])
      const leads = rows.map(
        (r): Lead => ({
          id: r.id,
          businessId: r.business_id,
          businessLabel: r.business_label,
          tablesCount: r.tables_count,
          summary: r.summary,
          needs: r.needs,
          recommended: r.recommended,
          selected: r.selected,
          whatsappAt: iso(r.whatsapp_at),
          status: r.status,
          createdAt: iso(r.created_at)!,
        }),
      )
      return { leads, total: rows[0]?.total ?? 0, businesses }
    },

    async setLeadStatus(id, status) {
      const rows = await read(
        () => sql`UPDATE connect_leads SET status = ${status}, updated_at = CURRENT_TIMESTAMP WHERE id = ${id} RETURNING id`,
      )
      return rows.length > 0
    },

    addEvent: ({ sessionId, type, detail }) =>
      write(
        () => sql`INSERT INTO connect_events (session_id, type, detail) VALUES (${sessionId}, ${type}, ${detail})
          ON CONFLICT DO NOTHING`,
      ),

    async getStats(from) {
      const [events, recommended, selected] = await Promise.all([
        read<Stats["events"][number]>(
          () => sql`SELECT type, detail, COUNT(DISTINCT session_id)::int AS sessions FROM (
              SELECT type, '' AS detail, session_id FROM connect_events
                WHERE ${from}::timestamptz IS NULL OR created_at >= ${from}::timestamptz
              UNION ALL
              SELECT type, detail, session_id FROM connect_events
                WHERE detail <> '' AND (${from}::timestamptz IS NULL OR created_at >= ${from}::timestamptz)
            ) e GROUP BY type, detail`,
        ),
        read<PackCount>(
          () => sql`SELECT recommended->>'name' AS name, recommended->>'variant' AS variant, COUNT(*)::int AS count
            FROM connect_leads WHERE ${from}::timestamptz IS NULL OR created_at >= ${from}::timestamptz
            GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 8`,
        ),
        read<PackCount>(
          () => sql`SELECT selected->>'name' AS name, selected->>'variant' AS variant, COUNT(*)::int AS count
            FROM connect_leads WHERE selected IS NOT NULL
              AND (${from}::timestamptz IS NULL OR created_at >= ${from}::timestamptz)
            GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 8`,
        ),
      ])
      return { events, recommended, selected }
    },
  }
}
