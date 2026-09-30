import { whatsappUrl } from "@/lib/whatsapp"
import { WhatsAppIcon } from "./whatsapp-icon"

export function WhatsAppFloat() {
  return (
    <a
      href={whatsappUrl("Hola! Quiero hacer una consulta.")}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] flex items-center justify-center shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all z-50"
      aria-label="Escribinos por WhatsApp"
    >
      <WhatsAppIcon className="w-7 h-7 text-white" />
    </a>
  )
}
