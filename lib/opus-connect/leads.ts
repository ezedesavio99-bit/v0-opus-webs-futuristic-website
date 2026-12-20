import type { Answers, EventType, LeadStatus, SectionName, Variant } from "./schema"

/** What was shown to the visitor, frozen so later price changes do not rewrite history. */
export type PackSnapshot = {
  packId: string | null
  name: string
  units: number | null
  variant: Variant
  price: number | null
}

export type LeadInput = {
  id: string
  sessionId: string
  businessId: string
  businessLabel: string
  tablesCount: number | null
  answers: Answers
  /** Question and answer texts as they were when answered. */
  summary: { id: string; label: string; value: string }[]
  needs: string[]
  recommended: PackSnapshot
  selected: PackSnapshot | null
  whatsapp: boolean
}

export type Lead = Omit<LeadInput, "sessionId" | "answers" | "whatsapp"> & {
  createdAt: string
  whatsappAt: string | null
  status: LeadStatus
}

export type LeadFilter = {
  /** ISO timestamps: from inclusive, to exclusive. */
  from: string | null
  to: string | null
  business: string | null
  minTables: number | null
  maxTables: number | null
  status: LeadStatus | null
  limit: number
  offset: number
}

export type LeadPage = { leads: Lead[]; total: number; businesses: { id: string; label: string }[] }

export type PackCount = { name: string; variant: Variant; count: number }
export type Stats = {
  /** detail "" = the whole event type. */
  events: { type: EventType; detail: string; sessions: number }[]
  recommended: PackCount[]
  selected: PackCount[]
}

export interface ConnectStore {
  getConfig(): Promise<Partial<Record<SectionName, unknown>>>
  saveConfig(section: SectionName, data: unknown): Promise<void>
  saveLead(lead: LeadInput): Promise<void>
  listLeads(filter: LeadFilter): Promise<LeadPage>
  setLeadStatus(id: string, status: LeadStatus): Promise<boolean>
  addEvent(event: { sessionId: string; type: EventType; detail: string }): Promise<void>
  getStats(from: string | null): Promise<Stats>
}
