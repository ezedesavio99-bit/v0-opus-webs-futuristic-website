"use client"

import { motion, useInView, useReducedMotion } from "framer-motion"
import { useRef } from "react"
import { X, Check, Store } from "lucide-react"
import { IdleScreen, NfcCard, NfcWaves, Phone, ReviewScreen, SectionHeading, usePhaseSequence } from "./nfc-visuals"

const traditional = [
  "“Buscá nuestro negocio en Google”",
  "Buscar el nombre correcto",
  "Entrar al perfil",
  "Encontrar dónde dejar una reseña",
  "Copiar o enviar links",
  "El cliente puede olvidarse",
]

const withNfc = [
  "Acercar el celular",
  "Acceso directo",
  "Menos pasos",
  "Experiencia rápida",
  "Fácil de usar",
  "Ideal para el punto de atención",
]

export function NfcComparison() {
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
          <SectionHeading
            eyebrow="Comparación"
            title={
              <>
                Menos pasos. <span style={{ color: "var(--accent)" }}>Más reseñas.</span>
              </>
            }
          />
        </motion.div>

        <div className="mt-16 grid md:grid-cols-2 gap-6 max-w-5xl mx-auto items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="rounded-3xl p-8 bg-[var(--surface)] border border-[var(--border-light)]"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--gray-400)]">Método tradicional</p>
            <ul className="mt-6 space-y-4">
              {traditional.map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="mt-0.5 w-6 h-6 shrink-0 rounded-full bg-red-50 border border-red-100 flex items-center justify-center">
                    <X className="w-3.5 h-3.5 text-red-500" />
                  </span>
                  <span className="text-[var(--text-muted)]">{t}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-3xl p-8 overflow-hidden text-white"
            style={{ background: "var(--ink)", boxShadow: "0 30px 60px -25px rgba(47,156,255,0.35)" }}
          >
            <div
              className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl"
              style={{ background: "rgba(47,156,255,0.22)" }}
            />
            <div className="relative">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                  Opus NFC
                </p>
                <span className="text-[11px] px-2.5 py-1 rounded-full border border-white/15 text-white/70">1 paso</span>
              </div>
              <ul className="mt-6 space-y-4">
                {withNfc.map((t, i) => (
                  <motion.li
                    key={t}
                    initial={{ opacity: 0, x: 12 }}
                    animate={isInView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.4, delay: 0.6 + i * 0.08 }}
                    className="flex items-start gap-3"
                  >
                    <span
                      className="mt-0.5 w-6 h-6 shrink-0 rounded-full flex items-center justify-center"
                      style={{ background: "var(--accent)" }}
                    >
                      <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                    </span>
                    <span className="text-white/90">{t}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function StepPlace() {
  return (
    <div className="relative h-full flex items-end justify-center pb-6">
      <div className="absolute bottom-6 left-6 right-6 h-3 rounded-full bg-[var(--gray-200)]" />
      <div className="absolute top-6 left-6 flex items-center gap-2 text-xs text-[var(--text-muted)]">
        <Store className="w-4 h-4" /> Mostrador
      </div>
      <div className="relative w-[150px] mb-3" style={{ transform: "perspective(700px) rotateX(18deg)" }}>
        <NfcCard compact />
      </div>
    </div>
  )
}

function StepTap({ active, reduced }: { active: boolean; reduced: boolean | null }) {
  const phase = usePhaseSequence([400, 1200], active, reduced)
  return (
    <div className="relative h-full overflow-hidden">
      <div className="absolute left-[12%] bottom-7 w-[130px]">
        <NfcCard compact />
        <NfcWaves active={phase >= 2} className="inset-0" />
      </div>
      <motion.div
        className="absolute right-[8%] top-0"
        initial={{ x: 30, y: -10, opacity: 0 }}
        animate={active ? (phase >= 1 ? { x: -85, y: 22, opacity: 1 } : { x: 30, y: -10, opacity: 1 }) : {}}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="scale-[0.6] origin-top-right">
          <Phone size="sm">
            <IdleScreen />
          </Phone>
        </div>
      </motion.div>
    </div>
  )
}

function StepDone() {
  return (
    <div className="relative h-full flex items-start justify-center pt-4 overflow-hidden">
      <div className="scale-[0.72] origin-top">
        <Phone size="sm">
          <ReviewScreen stage="done" />
        </Phone>
      </div>
    </div>
  )
}

export function NfcSteps() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-120px" })
  const reduced = useReducedMotion()

  const steps = [
    { n: "01", title: "Colocalo", text: "Poné tu Opus NFC en un lugar visible de tu negocio.", visual: <StepPlace /> },
    {
      n: "02",
      title: "Acercá el celular",
      text: "El cliente acerca su teléfono a la tarjeta o cartel NFC.",
      visual: <StepTap active={isInView} reduced={reduced} />,
    },
    {
      n: "03",
      title: "Listo",
      text: "Se abre automáticamente el enlace configurado y el cliente puede dejar su reseña o realizar la acción que hayas elegido.",
      visual: <StepDone />,
    },
  ]

  return (
    <section id="nfc-como-funciona" ref={ref} className="relative py-24 md:py-32 bg-[var(--surface)] scroll-mt-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <SectionHeading eyebrow="Cómo funciona" title="Así de simple" />
        </motion.div>

        <div className="mt-16 grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 + i * 0.15 }}
              className="rounded-3xl card-light overflow-hidden hover:shadow-premium-hover transition-shadow duration-300"
            >
              <div className="relative h-[240px] bg-gradient-to-b from-[var(--surface-alt)] to-white border-b border-[var(--border-light)]">
                {s.visual}
              </div>
              <div className="p-7">
                <span className="font-display font-bold text-4xl" style={{ color: "var(--accent)" }}>
                  {s.n}
                </span>
                <h4 className="mt-2 font-display font-bold text-xl text-[var(--ink)] uppercase tracking-tight">
                  {s.title}
                </h4>
                <p className="mt-2 text-[var(--text-muted)] leading-relaxed">{s.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
