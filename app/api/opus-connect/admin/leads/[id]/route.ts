import { NextResponse } from "next/server"
import { z } from "zod"
import { withAdmin } from "@/lib/opus-nfc/admin-api"
import { jsonError } from "@/lib/opus-nfc/auth"
import { leadStatuses } from "@/lib/opus-connect/schema"
import { getConnectStore } from "@/lib/opus-connect/store"

const bodySchema = z.object({ id: z.string().uuid(), status: z.enum(leadStatuses) })

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return withAdmin(async () => {
    const parsed = bodySchema.safeParse({ ...(await request.json().catch(() => null)), id })
    if (!parsed.success) return jsonError("Datos inválidos.", 400)
    const found = await getConnectStore()!.setLeadStatus(id, parsed.data.status)
    return found ? NextResponse.json({ ok: true }) : jsonError("El prospecto ya no existe.", 404)
  })
}
