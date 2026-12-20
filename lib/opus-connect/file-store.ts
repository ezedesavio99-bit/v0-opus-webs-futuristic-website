// Local-only storage (used when NFC_DATA_DIR is set and there is no DATABASE_URL).
import { mkdir, readFile, rename, writeFile } from "node:fs/promises"
import path from "node:path"
import type { ConnectStore, Lead, LeadInput, PackCount, PackSnapshot } from "./leads"
import type { EventType, SectionName } from "./schema"

type StoredLead = Lead & Pick<LeadInput, "sessionId" | "answers">
type StoredEvent = { sessionId: string; type: EventType; detail: string; at: string }
type Db = { config: Partial<Record<SectionName, unknown>>; leads: StoredLead[]; events: StoredEvent[] }

// Next bundles each route separately: the queue has to be shared by the whole process.
const shared = globalThis as typeof globalThis & { connectFileQueue?: Promise<unknown> }

/** Windows refuses to replace a file for the instant another request is reading it. */
async function replace(from: string, to: string, attempts = 10): Promise<void> {
  try {
    await rename(from, to)
  } catch (error) {
    if (attempts <= 1 || (error as NodeJS.ErrnoException).code !== "EPERM") throw error
    await new Promise((resolve) => setTimeout(resolve, 20))
    return replace(from, to, attempts - 1)
  }
}

function countPacks(packs: (PackSnapshot | null)[]) {
  const counts = new Map<string, PackCount>()
  for (const p of packs) {
    if (!p) continue
    const key = `${p.name}|${p.variant}`
    const entry = counts.get(key) ?? { name: p.name, variant: p.variant, count: 0 }
    counts.set(key, { ...entry, count: entry.count + 1 })
  }
  return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 8)
}

export function createConnectFileStore(dir: string): ConnectStore {
  const file = path.join(/*turbopackIgnore: true*/ dir, "connect.json")

  const load = async (): Promise<Db> => {
    try {
      return JSON.parse(await readFile(file, "utf8"))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return { config: {}, leads: [], events: [] }
      throw error
    }
  }
  const update = <T>(change: (db: Db) => T): Promise<T> => {
    const next = (shared.connectFileQueue ?? Promise.resolve()).then(async () => {
      const db = await load()
      const result = change(db)
      await mkdir(/*turbopackIgnore: true*/ dir, { recursive: true })
      await writeFile(`${file}.tmp`, JSON.stringify(db, null, 2))
      await replace(`${file}.tmp`, file)
      return result
    })
    shared.connectFileQueue = next.catch(() => {})
    return next
  }

  return {
    getConfig: async () => (await load()).config,
    saveConfig: (section, data) =>
      update((db) => {
        db.config[section] = data
      }),
    saveLead: ({ whatsapp, ...lead }) =>
      update((db) => {
        const now = new Date().toISOString()
        const previous = db.leads.find((l) => l.id === lead.id)
        if (!previous) {
          db.leads.push({ ...lead, createdAt: now, whatsappAt: whatsapp ? now : null, status: "nuevo" })
          return
        }
        if (previous.sessionId !== lead.sessionId) return
        const same = JSON.stringify(previous.answers) === JSON.stringify(lead.answers)
        Object.assign(previous, lead, {
          selected: lead.selected ?? (same ? previous.selected : null),
          whatsappAt: previous.whatsappAt ?? (whatsapp ? now : null),
        })
      }),
    async listLeads(f) {
      const { leads } = await load()
      const matches = leads
        .filter(
          (l) =>
            (!f.from || l.createdAt >= f.from) &&
            (!f.to || l.createdAt < f.to) &&
            (!f.business || l.businessId === f.business) &&
            (f.minTables === null || (l.tablesCount !== null && l.tablesCount >= f.minTables)) &&
            (f.maxTables === null || (l.tablesCount !== null && l.tablesCount <= f.maxTables)) &&
            (!f.status || l.status === f.status),
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      const businesses = new Map(leads.map((l) => [l.businessId, { id: l.businessId, label: l.businessLabel }]))
      return {
        leads: matches.slice(f.offset, f.offset + f.limit).map(({ sessionId: _s, answers: _a, ...lead }) => lead),
        total: matches.length,
        businesses: [...businesses.values()],
      }
    },
    setLeadStatus: (id, status) =>
      update((db) => {
        const lead = db.leads.find((l) => l.id === id)
        if (lead) lead.status = status
        return !!lead
      }),
    addEvent: (event) =>
      update((db) => {
        const known = db.events.some(
          (e) => e.sessionId === event.sessionId && e.type === event.type && e.detail === event.detail,
        )
        if (!known) db.events.push({ ...event, at: new Date().toISOString() })
      }),
    async getStats(from) {
      const db = await load()
      const sessions = new Map<string, Set<string>>()
      for (const e of db.events) {
        if (from && e.at < from) continue
        for (const detail of new Set(["", e.detail])) {
          const key = `${e.type}|${detail}`
          sessions.set(key, (sessions.get(key) ?? new Set<string>()).add(e.sessionId))
        }
      }
      const leads = db.leads.filter((l) => !from || l.createdAt >= from)
      return {
        events: [...sessions].map(([key, set]) => {
          const [type, detail] = key.split("|")
          return { type: type as EventType, detail, sessions: set.size }
        }),
        recommended: countPacks(leads.map((l) => l.recommended)),
        selected: countPacks(leads.map((l) => l.selected)),
      }
    },
  }
}
