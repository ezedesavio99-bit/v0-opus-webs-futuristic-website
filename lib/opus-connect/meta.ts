import type { EventType } from "./schema"
import { eventId } from "./event-id"

const GRAPH_VERSION = "v23.0"
const PAGE_URL = "https://www.opuswebs.com/opus-nfc"

const cookie = (request: Request, name: string) =>
  request.headers.get("cookie")?.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`))?.[1]

/**
 * Conversions API. Off unless META_CAPI_ACCESS_TOKEN is set. Sends only the event
 * name and the technical identifiers Meta needs to match it: never the answers.
 */
export async function sendToMeta(
  request: Request,
  pixelId: string,
  event: { sessionId: string; type: EventType; detail: string },
) {
  const token = process.env.META_CAPI_ACCESS_TOKEN
  if (!token || !pixelId) return
  const payload = {
    data: [
      {
        event_name: event.type,
        event_time: Math.floor(Date.now() / 1000),
        // Same id as the browser Pixel, so Meta counts each action once.
        event_id: eventId(event.sessionId, event.type, event.detail),
        action_source: "website",
        event_source_url: PAGE_URL,
        user_data: {
          client_ip_address: request.headers.get("x-forwarded-for")?.split(",")[0].trim(),
          client_user_agent: request.headers.get("user-agent"),
          fbp: cookie(request, "_fbp"),
          fbc: cookie(request, "_fbc"),
        },
      },
    ],
    ...(process.env.META_TEST_EVENT_CODE ? { test_event_code: process.env.META_TEST_EVENT_CODE } : {}),
  }
  try {
    const response = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5_000),
    })
    if (!response.ok) console.error("Meta CAPI:", response.status, (await response.text()).slice(0, 300))
  } catch (error) {
    console.error("Meta CAPI:", (error as Error).message)
  }
}
