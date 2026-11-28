import { getStore } from "@/lib/opus-nfc/store"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 })
  const image = await getStore()?.getImage(id)
  if (!image) return new Response(null, { status: 404 })
  // Ids are never reused, so the browser and the CDN can keep the file for good.
  return new Response(new Uint8Array(Buffer.from(image.data, "base64")), {
    headers: {
      "Content-Type": image.mime,
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
