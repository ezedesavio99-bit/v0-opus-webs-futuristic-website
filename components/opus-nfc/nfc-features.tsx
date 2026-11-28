"use client"

import { BookOpen, CalendarCheck, Check, Instagram, MessageCircle, ShoppingBag, Star, Wifi } from "lucide-react"
import { Reveal, SectionHeading } from "./nfc-visuals"

type Availability = "incluido" | "plan" | "modulo"

const badges: Record<Availability, { label: string; className: string }> = {
  incluido: { label: "Acceso incluido", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  plan: { label: "Según el combo", className: "bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/25" },
  modulo: { label: "Módulo adicional", className: "bg-amber-50 text-amber-800 border-amber-200" },
}

const features: {
  icon: typeof Wifi
  title: string
  text: string
  points: string[]
  availability: Availability
  wide?: boolean
}[] = [
  {
    icon: BookOpen,
    title: "Carta digital",
    text: "Tus clientes acceden a tu carta desde su celular.",
    points: [
      "Fotografías de productos",
      "Categorías y descripciones",
      "Precios, variantes y opciones",
      "Actualización desde un panel administrativo",
      "Acceso mediante QR y NFC",
    ],
    availability: "plan",
    wide: true,
  },
  {
    icon: Wifi,
    title: "Wi-Fi inteligente",
    text: "Permití que tus clientes se conecten fácilmente a tu red.",
    points: ["QR de conexión", "Nombre de red y contraseña", "Sin escribir la clave a mano"],
    availability: "incluido",
  },
  {
    icon: Star,
    title: "Reseñas de Google",
    text: "Facilitá que los clientes satisfechos puedan dejar su opinión.",
    points: ["Acceso directo a Google Reviews", "Menos pasos hasta el formulario", "Vinculado a tu perfil"],
    availability: "incluido",
  },
  {
    icon: CalendarCheck,
    title: "Reservas",
    text: "Facilitá el acceso al sistema de reservas de tu restaurante.",
    points: ["Desde NFC o QR", "Se integra con tu sistema actual cuando corresponda"],
    availability: "incluido",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp",
    text: "Conectá directamente con el restaurante.",
    points: ["Consultas y atención", "Mensajes predeterminados", "Acceso inmediato"],
    availability: "incluido",
  },
  {
    icon: Instagram,
    title: "Instagram",
    text: "Facilitá el acceso al perfil de tu restaurante.",
    points: ["Un toque hasta tu perfil"],
    availability: "incluido",
  },
  {
    icon: ShoppingBag,
    title: "Pedidos online",
    text: "Tus clientes recorren la carta y hacen el pedido desde el celular.",
    points: ["Disponible si el restaurante habilita el módulo"],
    availability: "modulo",
  },
]

export function NfcFeatures() {
  return (
    <section id="funciones" className="relative py-16 md:py-28 bg-white">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Mucho más que un cartel NFC"
          title="Una sola conexión. Todo tu restaurante."
          description="Transformá la manera en que tus clientes interactúan con tu local: una sola experiencia para la carta, el Wi-Fi, las reseñas, las reservas y más."
        />

        <div className="mt-10 md:mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 max-w-6xl mx-auto">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 4) * 0.07} className={f.wide ? "sm:col-span-2" : ""}>
              <article
                className={`group h-full rounded-2xl p-5 md:p-6 border transition-all duration-300 hover:-translate-y-1 hover:shadow-premium-hover ${
                  f.wide
                    ? "bg-[var(--ink)] border-white/10 text-white"
                    : "card-light hover:border-[var(--accent)]/30"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                      f.wide ? "bg-[var(--accent)] text-white" : "bg-[var(--accent-soft)] text-[var(--accent)]"
                    }`}
                  >
                    <f.icon className="w-5 h-5" />
                  </span>
                  <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap ${badges[f.availability].className}`}>
                    {badges[f.availability].label}
                  </span>
                </div>
                <h3 className={`mt-4 font-display font-bold text-lg ${f.wide ? "text-white md:text-2xl" : "text-[var(--ink)]"}`}>
                  {f.title}
                </h3>
                <p className={`mt-1.5 text-sm leading-relaxed ${f.wide ? "text-white/70" : "text-[var(--text-muted)]"}`}>{f.text}</p>
                <ul className={`mt-4 gap-x-4 gap-y-2 grid ${f.wide ? "sm:grid-cols-2" : ""}`}>
                  {f.points.map((p) => (
                    <li key={p} className={`flex items-start gap-2 text-sm ${f.wide ? "text-white/85" : "text-[var(--ink)]"}`}>
                      <Check
                        className="w-4 h-4 mt-0.5 shrink-0"
                        style={{ color: f.wide ? "var(--lilac)" : "var(--accent)" }}
                      />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>

        <p className="mt-6 md:mt-8 text-center text-xs md:text-sm text-[var(--text-muted)] max-w-2xl mx-auto">
          El alcance de cada funcionalidad se define según el combo elegido. Los módulos adicionales requieren
          desarrollo o configuración aparte.
        </p>
      </div>
    </section>
  )
}
