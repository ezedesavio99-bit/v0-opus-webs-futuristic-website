"use client"

import { motion, useInView, useReducedMotion } from "framer-motion"
import { Fragment, useRef } from "react"
import {
  Star,
  MessageCircle,
  Instagram,
  Globe,
  BookOpen,
  ShoppingBag,
  Share2,
  LayoutTemplate,
  Link2,
  User,
  Nfc,
  ExternalLink,
  MapPin,
  Rocket,
  MessagesSquare,
  ShieldCheck,
} from "lucide-react"
import { SectionHeading, usePhaseSequence } from "./nfc-visuals"

const destinations = [
  { icon: Star, label: "Reseñas de Google" },
  { icon: MessageCircle, label: "WhatsApp" },
  { icon: Instagram, label: "Instagram" },
  { icon: Globe, label: "Página web" },
  { icon: BookOpen, label: "Menú digital" },
  { icon: ShoppingBag, label: "Catálogo" },
  { icon: Share2, label: "Redes sociales" },
  { icon: LayoutTemplate, label: "Landing page" },
  { icon: Link2, label: "Cualquier enlace" },
]

const flow = [
  { icon: User, title: "Cliente", text: "Tuvo una buena experiencia en tu negocio." },
  { icon: Nfc, title: "Acerca el celular", text: "Lo apoya sobre la tarjeta o cartel Opus NFC." },
  { icon: ExternalLink, title: "Se abre el enlace", text: "Llega directo al destino que configuraste." },
]

export function NfcWhat() {
  const ref = useRef(null)
  const flowRef = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const flowInView = useInView(flowRef, { once: true, margin: "-80px" })
  const reduced = useReducedMotion()
  const step = usePhaseSequence([300, 900, 900], flowInView, reduced)

  return (
    <section ref={ref} className="relative py-16 md:py-32 bg-white">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <SectionHeading
            eyebrow="¿Qué es Opus NFC?"
            title="La forma más simple de pedir una reseña"
            description="Opus NFC es una tarjeta o cartel inteligente que permite que tus clientes accedan rápidamente al destino que vos configuraste simplemente acercando su celular."
          />
        </motion.div>

        <div ref={flowRef} className="mt-10 md:mt-16 max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 md:gap-0">
            {flow.map((item, i) => {
              const active = step >= i + 1
              return (
                <Fragment key={item.title}>
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={flowInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className={`flex-1 flex md:block items-center gap-3 rounded-2xl p-4 md:p-6 border transition-all duration-500 ${
                      active
                        ? "bg-white border-[var(--accent)]/30 shadow-premium"
                        : "bg-[var(--surface)] border-[var(--border-light)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 shrink-0">
                      <div
                        className={`w-10 h-10 md:w-11 md:h-11 rounded-xl flex items-center justify-center transition-colors duration-500 ${
                          active ? "bg-[var(--accent)] text-white" : "bg-[var(--gray-100)] text-[var(--gray-400)]"
                        }`}
                      >
                        <item.icon className="w-5 h-5" />
                      </div>
                      <span className="hidden md:inline text-xs font-semibold text-[var(--gray-400)]">0{i + 1}</span>
                    </div>
                    <div>
                      <p className="md:mt-4 font-display font-semibold text-[var(--ink)]">{item.title}</p>
                      <p className="mt-0.5 md:mt-1 text-xs md:text-sm text-[var(--text-muted)] leading-relaxed">{item.text}</p>
                    </div>
                  </motion.div>

                  {i < flow.length - 1 && (
                    <div className="relative self-center w-0.5 h-3 md:w-14 md:h-0.5 bg-[var(--gray-200)] overflow-hidden">
                      <div
                        className={`absolute inset-0 origin-top md:origin-left transition-transform duration-500 ${
                          step >= i + 2 ? "scale-100" : "scale-y-0 md:scale-y-100 md:scale-x-0"
                        }`}
                        style={{ background: "var(--accent)" }}
                      />
                    </div>
                  )}
                </Fragment>
              )
            })}
          </div>
        </div>

        <div className="mt-12 md:mt-20 grid lg:grid-cols-[1fr_1.3fr] gap-5 md:gap-10 items-center max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h4 className="font-display font-bold text-xl md:text-2xl text-[var(--ink)]">Un destino, el que vos elijas.</h4>
            <p className="mt-2 md:mt-3 text-sm md:text-base text-[var(--text-muted)] leading-relaxed">
              El objetivo es uno solo: <span className="text-[var(--ink)] font-semibold">reducir al máximo la cantidad de
              pasos</span> que tiene que hacer tu cliente. Opus NFC puede llevarlo a:
            </p>
          </motion.div>
          <div className="flex flex-wrap gap-2 md:gap-2.5">
            {destinations.map((d, i) => (
              <motion.span
                key={d.label}
                initial={{ opacity: 0, y: 10 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.4, delay: 0.3 + i * 0.05 }}
                className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-2 md:py-2.5 rounded-full bg-[var(--surface)] border border-[var(--border-light)] text-xs md:text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)]/40 hover:bg-[var(--accent-soft)] transition-colors"
              >
                <d.icon className="w-4 h-4" style={{ color: "var(--accent)" }} />
                {d.label}
              </motion.span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const reasons = [
  {
    icon: ShieldCheck,
    title: "Más confianza",
    text: "Los potenciales clientes pueden sentirse más seguros al elegir un negocio que cuenta con opiniones reales de otros clientes.",
  },
  {
    icon: MapPin,
    title: "Mayor presencia local",
    text: "Las reseñas forman parte de la presencia de un negocio en Google y pueden contribuir a una mejor visibilidad dentro de las búsquedas locales.",
  },
  {
    icon: Rocket,
    title: "Más oportunidades de contacto",
    text: "Una buena reputación online puede ayudar a que más personas consideren visitar, consultar o contactar al negocio.",
  },
  {
    icon: MessagesSquare,
    title: "Más prueba social",
    text: "Las experiencias de otros clientes funcionan como una referencia para quienes todavía no conocen el negocio.",
  },
]

export function NfcReviews() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <section ref={ref} className="relative py-16 md:py-32 bg-[var(--surface)]">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <SectionHeading
            eyebrow="¿Por qué importan las reseñas?"
            title={
              <>
                Más reseñas. Más confianza. <span style={{ color: "var(--accent)" }}>Más oportunidades.</span>
              </>
            }
            description="Las reseñas cumplen un papel importante en la percepción que tienen los potenciales clientes sobre un negocio, antes incluso de conocerlo."
          />
        </motion.div>

        <div className="mt-10 md:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 max-w-6xl mx-auto">
          {reasons.map((r, i) => (
            <motion.div
              key={r.title}
              initial={{ opacity: 0, y: 24 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.1 }}
              className="group p-4 md:p-6 rounded-2xl card-light hover:-translate-y-1 hover:shadow-premium-hover transition-all duration-300"
            >
              <div
                className="w-9 h-9 md:w-11 md:h-11 rounded-xl flex items-center justify-center mb-3 md:mb-5 transition-colors group-hover:bg-[var(--accent)]"
                style={{ background: "var(--accent-soft)" }}
              >
                <r.icon className="w-4 h-4 md:w-5 md:h-5 text-[var(--accent)] group-hover:text-white transition-colors" />
              </div>
              <h4 className="font-display font-semibold text-sm md:text-base leading-snug text-[var(--ink)] mb-1.5 md:mb-2">
                {r.title}
              </h4>
              <p className="text-xs md:text-sm text-[var(--text-muted)] leading-relaxed">{r.text}</p>
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-8 md:mt-12 text-center text-xs md:text-sm text-[var(--text-muted)] max-w-2xl mx-auto leading-relaxed"
        >
          Las reseñas son uno de los factores que pueden contribuir a mejorar la presencia y visibilidad local de un
          negocio en Google.
        </motion.p>
      </div>
    </section>
  )
}
