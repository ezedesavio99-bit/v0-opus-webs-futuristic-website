import { NextResponse } from "next/server"
import { z } from "zod"
import { withAdmin } from "@/lib/opus-nfc/admin-api"
import { jsonError } from "@/lib/opus-nfc/auth"
import { leadStatuses } from "@/lib/opus-connect/schema"
import { getConnectStore } from "@/lib/opus-connect/store"

const day = z.string().date().nullable()
const count = z.coerce.number().int().min(0).max(10_000)
const querySchema = z.object({
  from: day,
  to: day,
  business: z.string().max(60).nullable(),
  minTables: count.nullable(),
  maxTables: count.nullable(),
  status: z.enum(leadStatuses).nullable(),
  page: count,
})

const PAGE_SIZE = 25
/** Days are Argentine calendar days (UTC-3, no daylight saving). */
const startOfDay = (date: string, plusDays = 0) =>
  new Date(Date.parse(`${date}T00:00:00-03:00`) + plusDays * 86_400_000).toISOString()

export async function GET(request: Request) {
  return withAdmin(async () => {
    const params = new URL(request.url).searchParams
    const value = (key: string) => params.get(key) || null
    const parsed = querySchema.safeParse({
      from: value("from"),
      to: value("to"),
      business: value("business"),
      minTables: value("minTables"),
      maxTables: value("maxTables"),
      status: value("status"),
      page: value("page") ?? 0,
    })
    if (!parsed.success) return jsonError("Filtro inválido.", 400)
    const { from, to, page, ...filter } = parsed.data
    const result = await getConnectStore()!.listLeads({
      ...filter,
      from: from && startOfDay(from),
      to: to && startOfDay(to, 1),
      limit: PAGE_SIZE,
      offset: page * PAGE_SIZE,
    })
    return NextResponse.json({ ...result, pageSize: PAGE_SIZE })
  })
}
