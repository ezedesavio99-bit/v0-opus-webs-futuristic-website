"use client"

import type React from "react"
import { AnimatePresence, motion, useInView } from "framer-motion"
import { useRef, useState } from "react"
import {
  Star,
  MessageCircle,
  Instagram,
  Globe,
  BookOpen,
  Link2,
  Zap,
  Smartphone,
  Link2Off,
  Brain,
  Store,
  Palette,
  Repeat,
  Coffee,
  UtensilsCrossed,
  Scissors,
  Sparkles,
  Dumbbell,
  Shirt,
  Glasses,
  Hotel,
  Car,
  Flower2,
  MapPin,
  Send,
} from "lucide-react"
import { Phone, SectionHeading } from "./nfc-visuals"

type Dest = {
  id: string
  label: string
  icon: React.ElementType
  text: string
  color: string
  screen: React.ReactNode
}

function ScreenShell({
  color,
  icon: Icon,
  title,
  children,
  filler = true,
}: {
  color: string
  icon: React.ElementType
  title: string
  children: React.ReactNode
  filler?: boolean
}) {
  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      <div className="pt-9 pb-4 px-4 flex items-center gap-2.5" style={{ background: color }}>
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
          <Icon className="w-4 h-4 text-white" />
        </div>
        <span className="text-white text-xs font-semibold">{title}</span>
      </div>
      <div className="flex-1 p-4 space-y-2.5">{children}</div>
      {filler && (
        <div className="px-4 pb-5 space-y-2">
          {[0, 1].map((i) => (
            <div key={i} className="flex items-center gap-2.5 rounded-xl border border-[var(--border-light)] p-2.5">
              <div className="w-7 h-7 rounded-full bg-[var(--gray-100)] shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-2 rounded-full bg-[var(--gray-200)] w-2/3" />
                <div className="h-2 rounded-full bg-[var(--gray-100)] w-full" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const line = (w: string) => <div className="h-2.5 rounded-full bg-[var(--gray-100)]" style={{ width: w }} />

const destinations: Dest[] = [
  {
    id: "google",
    label: "Google",
    icon: Star,
    text: "Llevá a tus clientes directamente a dejar una reseña.",
    color: "#2f9cff",
    screen: (
      <ScreenShell color="#2f9cff" icon={MapPin} title="Tu Negocio · Reseñas">
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} className="w-5 h-5" style={{ color: "#f5b400", fill: "#f5b400" }} />
          ))}
        </div>
        {line("90%")}
        {line("70%")}
        <div className="mt-4 rounded-full py-2 text-center text-[11px] font-semibold text-white bg-[#2f9cff]">
          Dejar una reseña
        </div>
      </ScreenShell>
    ),
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    icon: MessageCircle,
    text: "Facilitá el contacto directo con tu negocio.",
    color: "#25D366",
    screen: (
      <ScreenShell color="#1faa59" icon={MessageCircle} title="Tu Negocio" filler={false}>
        <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-[var(--gray-100)] px-3 py-2 text-[10px] text-[var(--ink)]">
          ¡Hola! ¿En qué te podemos ayudar?
        </div>
        <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-[#dcf8c6] px-3 py-2 text-[10px] text-[var(--ink)]">
          Hola, quería hacer una consulta
        </div>
        <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2">
          <div className="flex-1 h-8 rounded-full bg-[var(--gray-100)]" />
          <div className="w-8 h-8 rounded-full bg-[#1faa59] flex items-center justify-center">
            <Send className="w-3.5 h-3.5 text-white" />
          </div>
        </div>
      </ScreenShell>
    ),
  },
  {
    id: "instagram",
    label: "Instagram",
    icon: Instagram,
    text: "Conectá a tus clientes con tus redes sociales.",
    color: "#e1306c",
    screen: (
      <ScreenShell color="linear-gradient(135deg,#f58529,#dd2a7b,#8134af)" icon={Instagram} title="@tunegocio">
        <div className="grid grid-cols-3 gap-1">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-sm bg-[var(--gray-100)]" />
          ))}
        </div>
        <div className="mt-2 rounded-lg py-1.5 text-center text-[11px] font-semibold text-white bg-[#3897f0]">Seguir</div>
      </ScreenShell>
    ),
  },
  {
    id: "web",
    label: "Web",
    icon: Globe,
    text: "Dirigí el tráfico hacia tu página web.",
    color: "#0a0a0b",
    screen: (
      <ScreenShell color="#0a0a0b" icon={Globe} title="tunegocio.com">
        <div className="h-20 rounded-lg bg-gradient-to-br from-[var(--gray-100)] to-[var(--gray-200)]" />
        {line("85%")}
        {line("60%")}
        <div className="mt-2 w-24 rounded-full py-1.5 text-center text-[10px] font-semibold text-white bg-[var(--ink)]">
          Ver más
        </div>
      </ScreenShell>
    ),
  },
  {
    id: "menu",
    label: "Menú / Catálogo",
    icon: BookOpen,
    text: "Ideal para restaurantes, tiendas y negocios que necesitan mostrar productos.",
    color: "#f59e0b",
    screen: (
      <ScreenShell color="#d97706" icon={BookOpen} title="Menú digital">
        {["Entradas", "Principales", "Postres", "Bebidas"].map((c) => (
          <div key={c} className="flex items-center justify-between rounded-lg border border-[var(--border-light)] px-3 py-2">
            <span className="text-[10px] font-semibold text-[var(--ink)]">{c}</span>
            <span className="text-[10px] text-[var(--gray-400)]">›</span>
          </div>
        ))}
      </ScreenShell>
    ),
  },
  {
    id: "custom",
    label: "Personalizado",
    icon: Link2,
    text: "Configurá el enlace que quieras.",
    color: "#8b5cf6",
    screen: (
      <ScreenShell color="#6d28d9" icon={Link2} title="Tu enlace">
        <div className="rounded-lg border border-dashed border-[var(--gray-300)] px-3 py-3 text-[10px] text-[var(--text-muted)] text-center">
          tunegocio.com/lo-que-quieras
        </div>
        {line("75%")}
        {line("55%")}
      </ScreenShell>
    ),
  },
]

export function NfcDestinations() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const [active, setActive] = useState(destinations[0].id)
  const current = destinations.find((d) => d.id === active) ?? destinations[0]

  return (
    <section ref={ref} className="relative py-24 md:py-32 overflow-hidden" style={{ background: "var(--ink)" }}>
      <div
        className="absolute left-1/2 top-0 -translate-x-1/2 w-[900px] h-[400px] rounded-full blur-[140px]"
        style={{ background: "rgba(47,156,255,0.12)" }}
      />
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <SectionHeading
            dark
            eyebrow="Todo en un solo lugar"
            title="Un solo dispositivo. Múltiples posibilidades."
            description="Opus NFC no tiene que limitarse a Google. Elegí a dónde querés llevar a tus clientes."
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-12 -mx-4 px-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div role="tablist" className="flex md:justify-center gap-2 w-max md:w-auto mx-auto">
            {destinations.map((d) => {
              const selected = d.id === active
              return (
                <button
                  key={d.id}
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActive(d.id)}
                  className={`relative shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold transition-colors ${
                    selected ? "text-[var(--ink)]" : "text-white/70 hover:text-white border border-white/10 hover:border-white/25"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="nfc-tab-pill"
                      className="absolute inset-0 rounded-full bg-white"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <d.icon className="relative w-4 h-4" />
                  <span className="relative">{d.label}</span>
                </button>
              )
            })}
          </div>
        </motion.div>

        <div className="mt-14 grid md:grid-cols-2 gap-12 items-center max-w-4xl mx-auto">
          <div className="order-2 md:order-1 min-h-[160px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="text-center md:text-left"
              >
                <div
                  className="inline-flex w-12 h-12 rounded-2xl items-center justify-center border border-white/10"
                  style={{ background: `${current.color}22` }}
                >
                  <current.icon className="w-6 h-6" style={{ color: current.color === "#0a0a0b" ? "#fff" : current.color }} />
                </div>
                <h4 className="mt-5 font-display font-bold text-3xl text-white">{current.label}</h4>
                <p className="mt-3 text-lg text-[var(--text-on-dark-muted)] leading-relaxed">{current.text}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="order-1 md:order-2 flex justify-center">
            <Phone>
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0"
                >
                  {current.screen}
                </motion.div>
              </AnimatePresence>
            </Phone>
          </div>
        </div>
      </div>
    </section>
  )
}

const benefits = [
  { icon: Zap, title: "Rapidez", text: "El cliente puede acceder al enlace en segundos." },
  { icon: Smartphone, title: "Sin apps", text: "No hace falta instalar una aplicación específica para utilizar NFC." },
  { icon: Link2Off, title: "Sin links complicados", text: "No necesitás estar pasando URLs largas por WhatsApp." },
  { icon: Star, title: "Más oportunidades de reseñas", text: "Facilitá el acceso al lugar donde tus clientes pueden dejar su opinión." },
  { icon: Brain, title: "Menos fricción", text: "Cuantos menos pasos tenga que realizar una persona, más simple es completar una acción." },
  { icon: Store, title: "Ideal para negocios físicos", text: "Colocalo en mostradores, mesas, recepciones, cajas, vidrieras o puntos estratégicos." },
  { icon: Palette, title: "Personalizable", text: "El diseño puede adaptarse a la identidad visual de cada negocio." },
  { icon: Repeat, title: "Versátil", text: "Puede utilizarse para Google, WhatsApp, Instagram, web, menú digital y otros destinos." },
]

export function NfcBenefits() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <section ref={ref} className="relative py-24 md:py-32 bg-white">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <SectionHeading eyebrow="Beneficios" title="Diseñado para hacerle la vida más fácil a tu negocio." />
        </motion.div>

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-light)] rounded-3xl overflow-hidden border border-[var(--border-light)] max-w-6xl mx-auto">
          {benefits.map((b, i) => (
            <motion.div
              key={b.title}
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.06 }}
              className="group relative bg-white p-7 hover:bg-[var(--surface)] transition-colors"
            >
              <b.icon className="w-6 h-6 transition-transform duration-300 group-hover:-translate-y-0.5" style={{ color: "var(--accent)" }} />
              <h4 className="mt-5 font-display font-semibold text-[var(--ink)]">{b.title}</h4>
              <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed">{b.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

const businesses = [
  { icon: Coffee, label: "Cafeterías" },
  { icon: UtensilsCrossed, label: "Restaurantes" },
  { icon: Scissors, label: "Barberías" },
  { icon: Sparkles, label: "Peluquerías" },
  { icon: Dumbbell, label: "Gimnasios" },
  { icon: Shirt, label: "Tiendas" },
  { icon: Glasses, label: "Ópticas" },
  { icon: Hotel, label: "Hoteles" },
  { icon: Car, label: "Concesionarias" },
  { icon: Flower2, label: "Centros de estética" },
]

export function NfcBusinesses() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-80px" })

  return (
    <section ref={ref} className="relative py-24 md:py-28 bg-[var(--surface)] border-y border-[var(--border-light)]">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <SectionHeading eyebrow="Para cualquier negocio" title="Pensado para cualquier negocio" />
        </motion.div>

        <div className="mt-14 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 max-w-5xl mx-auto">
          {businesses.map((b, i) => (
            <motion.div
              key={b.label}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.45, delay: 0.15 + i * 0.07 }}
              className="group flex flex-col items-center gap-3 rounded-2xl bg-white border border-[var(--border-light)] py-6 px-3 hover:border-[var(--accent)]/30 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-[var(--surface)] group-hover:bg-[var(--accent-soft)] transition-colors">
                <b.icon className="w-5 h-5 text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors" />
              </div>
              <span className="text-sm font-medium text-[var(--ink)] text-center">{b.label}</span>
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.9 }}
          className="mt-12 text-center font-display font-semibold text-xl md:text-2xl text-[var(--ink)] text-balance"
        >
          Si tenés clientes, Opus NFC puede ayudarte a conectarlos con tu negocio.
        </motion.p>
      </div>
    </section>
  )
}
