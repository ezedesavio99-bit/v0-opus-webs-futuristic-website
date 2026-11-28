import { NextResponse } from "next/server"
import {
  SESSION_COOKIE,
  SESSION_SECONDS,
  adminPassword,
  createSession,
  jsonError,
  passwordMatches,
} from "@/lib/opus-nfc/auth"

// Best-effort throttle (per server instance).
const attempts = new Map<string, { count: number; reset: number }>()
const WINDOW = 10 * 60 * 1000
const MAX_ATTEMPTS = 8

export async function POST(request: Request) {
  if (!adminPassword()) {
    return jsonError("El panel está deshabilitado: configurá NFC_ADMIN_PASSWORD (mínimo 8 caracteres).", 503)
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local"
  const now = Date.now()
  const entry = attempts.get(ip)
  const current = entry && entry.reset > now ? entry : { count: 0, reset: now + WINDOW }
  if (current.count >= MAX_ATTEMPTS) return jsonError("Demasiados intentos. Probá en unos minutos.", 429)

  const body = await request.json().catch(() => null)
  if (typeof body?.password !== "string" || !passwordMatches(body.password)) {
    attempts.set(ip, { ...current, count: current.count + 1 })
    return jsonError("Contraseña incorrecta.", 401)
  }

  attempts.delete(ip)
  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, createSession(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  })
  return response
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true })
  response.cookies.delete(SESSION_COOKIE)
  return response
}
