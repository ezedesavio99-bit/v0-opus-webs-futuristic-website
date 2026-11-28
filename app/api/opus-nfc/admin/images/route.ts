import { randomUUID } from "node:crypto"
import { NextResponse } from "next/server"
import { withAdmin } from "@/lib/opus-nfc/admin-api"
import { jsonError } from "@/lib/opus-nfc/auth"

const MAX_BYTES = 1_500_000

/** Detects the type from the file signature; the client-provided type is ignored. */
function sniff(bytes: Buffer) {
  const ascii = (from: number, to: number) => bytes.subarray(from, to).toString("ascii")
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp"
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg"
  if (bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "image/png"
  return null
}

export async function POST(request: Request) {
  return withAdmin(async (store) => {
    const file = (await request.formData().catch(() => null))?.get("file")
    if (!(file instanceof File)) return jsonError("No se recibió ninguna imagen.", 400)
    if (file.size > MAX_BYTES) return jsonError("La imagen supera 1,5 MB.", 413)
    const bytes = Buffer.from(await file.arrayBuffer())
    const mime = sniff(bytes)
    if (!mime) return jsonError("Formato no admitido. Usá JPG, PNG o WebP.", 415)
    const id = randomUUID()
    await store.saveImage({ id, mime, data: bytes.toString("base64") })
    return NextResponse.json({ url: `/api/opus-nfc/images/${id}` }, { status: 201 })
  })
}
