import type React from "react"
import {
  Beer,
  BookOpen,
  CalendarCheck,
  Check,
  Circle,
  Coffee,
  FileText,
  Fish,
  Globe,
  Instagram,
  Layers,
  LayoutDashboard,
  MessageCircle,
  Pizza,
  Printer,
  Smartphone,
  Sparkles,
  Star,
  Store,
  UtensilsCrossed,
  Wifi,
  X,
} from "lucide-react"

/** Icons that can be picked from the admin panel, by the name stored in the configuration. */
export const icons: Record<string, { label: string; icon: React.ElementType }> = {
  utensils: { label: "Cubiertos", icon: UtensilsCrossed },
  coffee: { label: "Café", icon: Coffee },
  beer: { label: "Bar", icon: Beer },
  fish: { label: "Pescado", icon: Fish },
  pizza: { label: "Pizza", icon: Pizza },
  store: { label: "Local", icon: Store },
  book: { label: "Carta", icon: BookOpen },
  calendar: { label: "Reservas", icon: CalendarCheck },
  star: { label: "Estrella", icon: Star },
  wifi: { label: "Wi-Fi", icon: Wifi },
  instagram: { label: "Redes", icon: Instagram },
  layers: { label: "Capas", icon: Layers },
  panel: { label: "Panel", icon: LayoutDashboard },
  message: { label: "Mensaje", icon: MessageCircle },
  printer: { label: "Impresora", icon: Printer },
  file: { label: "Archivo", icon: FileText },
  globe: { label: "Web", icon: Globe },
  smartphone: { label: "Celular", icon: Smartphone },
  sparkles: { label: "Destello", icon: Sparkles },
  check: { label: "Sí", icon: Check },
  x: { label: "No", icon: X },
  circle: { label: "Círculo", icon: Circle },
}

export function ConnectIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name]?.icon
  return Icon ? <Icon className={className} aria-hidden /> : null
}
