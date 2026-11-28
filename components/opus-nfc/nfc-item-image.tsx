import { Nfc } from "lucide-react"
import type { NfcItem } from "@/lib/opus-nfc/types"
import { NfcSign } from "./nfc-visuals"

/** Photo uploaded from the admin panel, or an illustrative render while there is none. */
export function ItemImage({
  item,
  className = "",
  thumbnail = false,
}: {
  item: NfcItem
  className?: string
  /** Too small for the sign render: show an icon instead. */
  thumbnail?: boolean
}) {
  if (item.imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={item.imageUrl} alt={item.name} loading="lazy" decoding="async" className={`object-cover ${className}`} />
    )
  }
  if (thumbnail) {
    return (
      <div className={`flex items-center justify-center bg-[var(--ink)] ${className}`} aria-hidden>
        <Nfc className="w-6 h-6" style={{ color: "var(--lilac)" }} />
      </div>
    )
  }
  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${className}`}
      style={{ background: "radial-gradient(circle at 50% 30%, #f6f2fb, #dfd8ea)" }}
      role="img"
      aria-label={`Imagen ilustrativa de ${item.name}`}
    >
      <div className="h-[84%] aspect-[3/4.2] flex items-center">
        <NfcSign compact className="w-full" />
      </div>
    </div>
  )
}
