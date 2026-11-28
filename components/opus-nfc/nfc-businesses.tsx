"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import { Beer, Coffee, Fish, Martini, Pizza, Sandwich, UtensilsCrossed } from "lucide-react"
import { Dish, type DishKind } from "./nfc-dishes"
import { DigitalCard } from "./nfc-digital-card"
import { NfcSign, Phone, SectionHeading } from "./nfc-visuals"

const businesses: {
  label: string
  icon: typeof Coffee
  name: string
  tagline: string
  dish: DishKind
  tint: string
  use: string
  moments: string[]
}[] = [
  {
    label: "Restaurantes",
    icon: UtensilsCrossed,
    name: "Tu Restaurante",
    tagline: "Cocina de autor",
    dish: "grill",
    tint: "#9f2d20",
    use: "El cliente se sienta, abre la carta desde la mesa y reserva su próxima visita.",
    moments: ["Carta en cada mesa", "Reservas", "Reseña al terminar"],
  },
  {
    label: "Sushi",
    icon: Fish,
    name: "Tu Sushi",
    tagline: "Rolls · Nigiris",
    dish: "sushi",
    tint: "#1d4e89",
    use: "Las piezas se eligen con foto y descripción antes de pedir.",
    moments: ["Carta con fotos", "Consultas por WhatsApp", "Instagram"],
  },
  {
    label: "Cafeterías",
    icon: Coffee,
    name: "Tu Café",
    tagline: "Café de especialidad",
    dish: "coffee",
    tint: "#7c4a21",
    use: "Quien viene a trabajar o estudiar se conecta al Wi-Fi sin pedir la clave.",
    moments: ["Wi-Fi al instante", "Carta y pastelería", "Reseñas"],
  },
  {
    label: "Pizzerías",
    icon: Pizza,
    name: "Tu Pizzería",
    tagline: "Al horno",
    dish: "pizza",
    tint: "#b91c1c",
    use: "Sabores, tamaños y promos a la vista, en el salón y en el mostrador.",
    moments: ["Variantes y tamaños", "Pedidos (módulo)", "WhatsApp"],
  },
  {
    label: "Hamburgueserías",
    icon: Sandwich,
    name: "Tu Burger",
    tagline: "Burgers · Papas",
    dish: "burger",
    tint: "#c2640c",
    use: "El cliente revisa combos y agregados mientras hace la fila.",
    moments: ["Carta en el mostrador", "Opciones y extras", "Instagram"],
  },
  {
    label: "Bares",
    icon: Martini,
    name: "Tu Bar",
    tagline: "Tragos · Tapas",
    dish: "cocktail",
    tint: "#86198f",
    use: "La carta de tragos se consulta desde la barra, incluso con poca luz.",
    moments: ["Carta de tragos", "Wi-Fi", "Reservas"],
  },
  {
    label: "Cervecerías",
    icon: Beer,
    name: "Tu Cervecería",
    tagline: "Canillas del día",
    dish: "beer",
    tint: "#a16207",
    use: "Actualizás las canillas disponibles y tus clientes ven la lista vigente.",
    moments: ["Canillas actualizadas", "Reseñas", "Instagram"],
  },
]

export function NfcBusinesses() {
  const [index, setIndex] = useState(0)
  const b = businesses[index]

  return (
    <section id="rubros" className="relative py-16 md:py-28 bg-[var(--surface)]">
      <div className="container mx-auto px-4">
        <SectionHeading eyebrow="Para cada tipo de negocio gastronómico" title="Pensado para tu forma de atender" />

        <div role="tablist" aria-label="Rubros gastronómicos" className="nfc-scroll mt-8 md:mt-12 -mx-4 px-4 overflow-x-auto">
          <div className="flex gap-2 w-max mx-auto">
            {businesses.map((item, i) => (
              <button
                key={item.label}
                type="button"
                role="tab"
                aria-selected={i === index}
                onClick={() => setIndex(i)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  i === index
                    ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                    : "bg-white border-[var(--border-light)] text-[var(--ink)] hover:border-[var(--accent)]/40"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={b.label}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="mt-6 md:mt-10 grid md:grid-cols-2 overflow-hidden rounded-3xl bg-[var(--ink)] max-w-5xl mx-auto"
          >
            <div className="relative h-[330px] md:h-[440px] overflow-hidden">
              <Dish kind={b.dish} className="absolute inset-0 opacity-40 blur-[2px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--ink)] to-transparent" />
              <div className="absolute left-[10%] bottom-8 w-[130px] md:w-[170px]">
                <NfcSign name={b.name} tint={b.tint} />
              </div>
              <div className="absolute right-[8%] top-8 rotate-[-4deg]">
                <Phone size="sm">
                  <div className="absolute inset-0 origin-top-left w-[200px] h-[418px] scale-[0.69]">
                    <DigitalCard name={b.name} tagline={b.tagline} dish={b.dish} />
                  </div>
                </Phone>
              </div>
            </div>
            <div className="p-6 md:p-10 flex flex-col justify-center">
              <h3 className="font-display font-bold text-2xl md:text-3xl text-white">{b.label}</h3>
              <p className="mt-3 text-base md:text-lg text-[var(--text-on-dark-muted)] leading-relaxed">{b.use}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {b.moments.map((m) => (
                  <li key={m} className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-white">
                    {m}
                  </li>
                ))}
              </ul>
              <a href="#combos" className="mt-7 text-sm font-semibold hover:underline" style={{ color: "var(--lilac)" }}>
                Ver combos para tu local →
              </a>
              <p className="mt-4 text-xs text-white/40">Ejemplo ilustrativo de uso.</p>
            </div>
          </motion.div>
        </AnimatePresence>
        <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
          También para cadenas y franquicias gastronómicas.
        </p>
      </div>
    </section>
  )
}
