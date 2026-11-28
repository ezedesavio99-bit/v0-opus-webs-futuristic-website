import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export const SESSION_COOKIE = "opus_nfc_admin"
export const SESSION_SECONDS = 60 * 60 * 8

/** The panel stays disabled until a password of at least 8 characters is configured. */
export function adminPassword() {
  const value = process.env.NFC_ADMIN_PASSWORD
  return value && value.length >= 8 ? value : null
}

const digest = (value: string) => createHash("sha256").update(value).digest()
const sign = (payload: string, password: string) =>
  createHmac("sha256", digest(`opus-nfc:${password}`)).update(payload).digest("hex")

export function passwordMatches(candidate: string) {
  const password = adminPassword()
  return password !== null && timingSafeEqual(digest(candidate), digest(password))
}

export function createSession() {
  const password = adminPassword()
  if (!password) throw new Error("NFC_ADMIN_PASSWORD no configurada")
  const expires = String(Date.now() + SESSION_SECONDS * 1000)
  return `${expires}.${sign(expires, password)}`
}

export async function isAdmin() {
  const password = adminPassword()
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!password || !token) return false
  const [expires, signature] = token.split(".")
  if (!expires || !signature || !(Number(expires) > Date.now())) return false
  return timingSafeEqual(digest(signature), digest(sign(expires, password)))
}

export const jsonError = (error: string, status: number) => NextResponse.json({ error }, { status })
