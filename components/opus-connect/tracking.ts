import { eventId } from "@/lib/opus-connect/event-id"
import type { EventType } from "@/lib/opus-connect/schema"

type Fbq = ((...args: unknown[]) => void) & { disablePushState?: boolean; [key: string]: unknown }
declare global {
  interface Window {
    fbq?: Fbq
    _fbq?: Fbq
  }
}

const SESSION_KEY = "opus-connect-session"
const standard: EventType[] = ["PageView", "ViewContent"]
const sent = new Set<string>()
let memorySession = ""
let pixel = ""

/** crypto.randomUUID is missing on plain http (e.g. testing from a phone on the local network). */
export function newId() {
  if (crypto.randomUUID) return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const hex = [...b].map((x) => x.toString(16).padStart(2, "0")).join("")
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5")
}

/** Random id that lasts as long as the browser tab. It identifies the visit, not the person. */
export function sessionId() {
  if (memorySession) return memorySession
  try {
    memorySession = sessionStorage.getItem(SESSION_KEY) || newId()
    sessionStorage.setItem(SESSION_KEY, memorySession)
  } catch {
    memorySession ||= newId()
  }
  return memorySession
}

/** Loads the Meta Pixel when an id is configured. Safe to call more than once. */
export function startPixel(id: string) {
  if (!id || pixel) return
  pixel = id
  if (!window.fbq) {
    const queue: unknown[] = []
    const fbq = ((...args: unknown[]) => {
      const call = fbq.callMethod as ((...a: unknown[]) => void) | undefined
      if (call) call.apply(fbq, args)
      else queue.push(args)
    }) as Fbq
    Object.assign(fbq, { push: fbq, loaded: true, version: "2.0", queue })
    window.fbq = window._fbq = fbq
    const script = document.createElement("script")
    script.async = true
    script.src = "https://connect.facebook.net/en_US/fbevents.js"
    document.head.appendChild(script)
  }
  // Every screen changes the URL hash: without this the Pixel would count extra page views.
  window.fbq.disablePushState = true
  // Automatic events read button texts, which here are the visitor's answers.
  window.fbq("set", "autoConfig", false, id)
  window.fbq("init", id)
}

/** Records each action once per visit. `data` only goes to the Pixel and must not carry answers. */
export function track(type: EventType, detail = "", data: Record<string, unknown> = {}) {
  const session = sessionId()
  const id = eventId(session, type, detail)
  if (sent.has(id)) return
  sent.add(id)
  if (pixel) window.fbq?.(standard.includes(type) ? "trackSingle" : "trackSingleCustom", pixel, type, data, { eventID: id })
  fetch("/api/opus-connect/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId: session, type, detail }),
    keepalive: true,
  }).catch(() => {})
}
