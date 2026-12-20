import { jsonError } from "@/lib/opus-nfc/auth"

// Best-effort throttle (per server instance), like the admin login.
const hits = new Map<string, { count: number; reset: number }>()
const WINDOW = 60_000
const MAX_HITS = 120
const MAX_BODY = 10_000

const sameOrigin = (request: Request) => {
  const origin = request.headers.get("origin")
  if (!origin) return true
  try {
    return new URL(origin).host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"))
  } catch {
    return false
  }
}

/** Origin, rate and size checks for the endpoints visitors call. */
export async function readPublicBody(request: Request): Promise<{ body: unknown } | { error: Response }> {
  if (!sameOrigin(request)) return { error: jsonError("Origen no permitido.", 403) }

  const now = Date.now()
  if (hits.size > 5_000) for (const [key, old] of hits) if (old.reset <= now) hits.delete(key)
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local"
  const entry = hits.get(ip)
  const current = entry && entry.reset > now ? entry : { count: 0, reset: now + WINDOW }
  current.count += 1
  hits.set(ip, current)
  if (current.count > MAX_HITS) return { error: jsonError("Demasiadas solicitudes.", 429) }

  const raw = await request.text()
  if (raw.length > MAX_BODY) return { error: jsonError("Solicitud demasiado grande.", 413) }
  try {
    return { body: JSON.parse(raw) }
  } catch {
    return { error: jsonError("Solicitud inválida.", 400) }
  }
}
