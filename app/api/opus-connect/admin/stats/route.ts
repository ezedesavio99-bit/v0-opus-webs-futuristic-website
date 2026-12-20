import { NextResponse } from "next/server"
import { withAdmin } from "@/lib/opus-nfc/admin-api"
import { getConnectStore } from "@/lib/opus-connect/store"

/** ?days=30 limits the period; without it, everything is counted. */
export async function GET(request: Request) {
  return withAdmin(async () => {
    const days = Number(new URL(request.url).searchParams.get("days"))
    const from = days > 0 && days <= 3650 ? new Date(Date.now() - days * 86_400_000).toISOString() : null
    return NextResponse.json(await getConnectStore()!.getStats(from))
  })
}
