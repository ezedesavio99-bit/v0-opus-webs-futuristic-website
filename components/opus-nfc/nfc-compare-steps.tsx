"use client"

import { motion, useInView } from "framer-motion"
import { useRef } from "react"
import { X, Check } from "lucide-react"
import { SectionHeading } from "./nfc-visuals"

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
    <section ref={ref} className="relative py-16 md:py-32 bg-white">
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

        <div className="mt-10 md:mt-16 grid grid-cols-2 gap-3 md:gap-6 max-w-5xl mx-auto items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="rounded-2xl md:rounded-3xl p-4 md:p-8 bg-[var(--surface)] border border-[var(--border-light)]"
          >
            <p className="text-[10px] md:text-xs font-semibold uppercase tracking-wider text-[var(--gray-400)]">
              Método tradicional
            </p>
            <ul className="mt-4 md:mt-6 space-y-3 md:space-y-4">
              {traditional.map((t) => (
                <li key={t} className="flex items-start gap-2 md:gap-3">
                  <span className="mt-0.5 w-4 h-4 md:w-6 md:h-6 shrink-0 rounded-full bg-red-50 border border-red-100 flex items-center justify-center">
                    <X className="w-2.5 h-2.5 md:w-3.5 md:h-3.5 text-red-500" />
                  </span>
                  <span className="text-xs md:text-base leading-snug text-[var(--text-muted)]">{t}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-2xl md:rounded-3xl p-4 md:p-8 overflow-hidden text-white"
            style={{ background: "var(--ink)", boxShadow: "0 30px 60px -25px rgba(47,156,255,0.35)" }}
          >
            <div
              className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl"
              style={{ background: "rgba(47,156,255,0.22)" }}
            />
            <div className="relative">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] md:text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                  Opus NFC
                </p>
                <span className="text-[9px] md:text-[11px] px-2 md:px-2.5 py-0.5 md:py-1 rounded-full border border-white/15 text-white/70 whitespace-nowrap">
                  1 paso
                </span>
              </div>
              <ul className="mt-4 md:mt-6 space-y-3 md:space-y-4">
                {withNfc.map((t, i) => (
                  <motion.li
                    key={t}
                    initial={{ opacity: 0, x: 12 }}
                    animate={isInView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.4, delay: 0.6 + i * 0.08 }}
                    className="flex items-start gap-2 md:gap-3"
                  >
                    <span
                      className="mt-0.5 w-4 h-4 md:w-6 md:h-6 shrink-0 rounded-full flex items-center justify-center"
                      style={{ background: "var(--accent)" }}
                    >
                      <Check className="w-2.5 h-2.5 md:w-3.5 md:h-3.5 text-white" strokeWidth={3} />
                    </span>
                    <span className="text-xs md:text-base leading-snug text-white/90">{t}</span>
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
