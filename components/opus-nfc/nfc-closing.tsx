"use client"

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion"
import { useRef, useState } from "react"
import { RotateCcw, Star } from "lucide-react"
import { Button } from "../ui-premium/button"
import { MagneticButton } from "../magnetic-button"
import { DarkShaderBackground } from "../dark-shader-background"
import { WhatsAppIcon } from "../whatsapp-icon"
import { whatsappUrl } from "@/lib/whatsapp"
import {
  IdleScreen,
  LoadingScreen,
  NfcSign,
  Phone,
  ReviewScreen,
  SectionHeading,
  usePhaseSequence,
} from "./nfc-visuals"

const demoSteps = [
  "El teléfono está separado del cartel",
  "El cliente acerca su celular",
  "Se detecta la conexión NFC",
  "La pantalla cambia automáticamente",
  "Se abre el perfil de reseñas",
  "Toca “Dejar una reseña”",
  "Reseña enviada",
]

export function NfcDemo() {
  const ref = useRef(null)
  const visualRef = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const visualInView = useInView(visualRef, { once: true, margin: "-150px" })
  const reduced = useReducedMotion()
  const [runId, setRunId] = useState(0)
  // 0 apart · 1 approach · 2 wave · 3 loading · 4 profile · 5 rating · 6 done
  const phase = usePhaseSequence([900, 1300, 1300, 900, 1400, 1700], visualInView, reduced, runId)

  const screenKey = phase < 3 ? "idle" : phase === 3 ? "loading" : "review"
  const reviewStage = phase >= 6 ? "done" : phase === 5 ? "rating" : "profile"

  return (
    <section
      id="nfc-demo"
      ref={ref}
      className="relative py-16 md:py-32 overflow-hidden scroll-mt-20"
      style={{ background: "var(--ink)" }}
    >
      <DarkShaderBackground scrimOpacity={0.74} />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <SectionHeading
            dark
            eyebrow="Demostración"
            title="Mirá cómo funciona en segundos"
            description="Así es la experiencia de tu cliente desde que acerca el celular hasta que deja su reseña."
          />
        </motion.div>

        <div className="mt-8 md:mt-16 grid lg:grid-cols-[1fr_1.1fr] gap-6 md:gap-12 items-center max-w-5xl mx-auto">
          <ol className="order-2 lg:order-1 grid grid-cols-2 lg:grid-cols-1 gap-1.5 lg:gap-2">
            {demoSteps.map((s, i) => {
              const state = phase > i ? "done" : phase === i ? "current" : "todo"
              return (
                <li
                  key={s}
                  className={`flex items-center gap-2 lg:gap-4 rounded-xl px-2.5 py-2 lg:px-4 lg:py-3 border transition-all duration-500 ${
                    state === "current"
                      ? "bg-white/[0.06] border-white/15"
                      : "border-transparent"
                  }`}
                >
                  <span
                    className={`w-5 h-5 lg:w-7 lg:h-7 shrink-0 rounded-full flex items-center justify-center text-[10px] lg:text-xs font-semibold transition-colors duration-500 ${
                      state === "todo" ? "bg-white/5 text-white/40" : "text-white"
                    }`}
                    style={state !== "todo" ? { background: "var(--accent)" } : undefined}
                  >
                    {i + 1}
                  </span>
                  <span
                    className={`text-xs lg:text-base leading-snug transition-colors duration-500 ${
                      state === "todo" ? "text-white/40" : "text-white"
                    }`}
                  >
                    {s}
                  </span>
                </li>
              )
            })}
            <li className="col-span-2 lg:col-span-1 pt-2 lg:pt-4 pl-2.5 lg:pl-4">
              <button
                onClick={() => setRunId((r) => r + 1)}
                disabled={!reduced && phase < demoSteps.length - 1}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 hover:text-white disabled:opacity-0 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                Ver de nuevo
              </button>
            </li>
          </ol>

          <div ref={visualRef} className="order-1 lg:order-2 relative h-[380px] sm:h-[520px] max-w-[460px] w-full mx-auto">
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] rounded-full blur-[90px]"
              style={{ background: "rgba(47,156,255,0.18)" }}
            />
            <div className="absolute left-0 sm:left-2 bottom-8 w-[155px] sm:w-[220px]">
              <div style={{ transform: "perspective(1000px) rotateY(16deg)" }}>
                <NfcSign waves={phase === 2} />
              </div>
            </div>

            <motion.div
              className="absolute right-0 top-0"
              initial={false}
              animate={
                phase === 0
                  ? { x: 60, y: -10, rotate: 8, opacity: 1 }
                  : { x: -30, y: 36, rotate: -3, opacity: 1 }
              }
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <Phone className="scale-[0.8] origin-top-right sm:scale-100">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={screenKey}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0"
                  >
                    {screenKey === "idle" ? (
                      <IdleScreen />
                    ) : screenKey === "loading" ? (
                      <LoadingScreen />
                    ) : (
                      <ReviewScreen stage={reviewStage} />
                    )}
                  </motion.div>
                </AnimatePresence>
              </Phone>
            </motion.div>
          </div>
        </div>
        <p className="mt-6 md:mt-10 text-center text-xs text-white/40">
          Interfaz ilustrativa. La pantalla real depende del destino configurado.
        </p>
      </div>
    </section>
  )
}

export function NfcTrust() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <section ref={ref} className="relative py-16 md:py-40 bg-white">
      <div className="container mx-auto px-4 text-center max-w-4xl">
        <div className="flex justify-center gap-2 mb-6 md:mb-10" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 8, scale: 0.6 }}
              animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.45, delay: 0.3 + i * 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              <Star className="w-6 h-6 md:w-7 md:h-7" style={{ color: "#f5b400", fill: "#f5b400" }} />
            </motion.span>
          ))}
        </div>
        <motion.h3
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="font-display font-bold text-3xl md:text-5xl lg:text-6xl text-[var(--ink)] leading-[1.08] tracking-tight text-balance"
        >
          No se trata de pedir más. <span style={{ color: "var(--accent)" }}>Se trata de hacerlo más fácil.</span>
        </motion.h3>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mt-5 md:mt-8 text-base md:text-xl text-[var(--text-muted)] leading-relaxed max-w-2xl mx-auto"
        >
          Tus clientes ya tuvieron una experiencia con tu negocio. Opus NFC simplemente elimina los pasos innecesarios
          para que puedan compartirla.
        </motion.p>
      </div>
    </section>
  )
}

export function NfcFinalCta() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <section
      id="nfc-contacto"
      ref={ref}
      className="relative py-12 md:py-32 overflow-hidden scroll-mt-20"
      style={{ background: "var(--ink)" }}
    >
      <DarkShaderBackground scrimOpacity={0.6} />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="relative max-w-4xl mx-auto text-center rounded-[28px] md:rounded-[32px] border border-white/10 bg-white/[0.03] backdrop-blur-sm px-5 py-9 md:px-14 md:py-20"
        >
          <div
            className="absolute inset-x-0 top-0 h-px"
            style={{ background: "linear-gradient(90deg, transparent, rgba(47,156,255,0.6), transparent)" }}
          />
          <div className="mx-auto w-[100px] md:w-[120px] mb-6 md:mb-10 animate-float">
            <NfcSign compact />
          </div>

          <SectionHeading
            dark
            title="Convertí cada experiencia positiva en una oportunidad."
            description="Dale a tus clientes una forma rápida y sencilla de conectar con tu negocio."
          />

          <div className="mt-7 md:mt-10 flex flex-col sm:flex-row justify-center gap-3 md:gap-4">
            <MagneticButton>
              <Button
                href={whatsappUrl("Hola! Quiero mi Opus NFC para mi negocio.")}
                external
                size="lg"
                className="w-full sm:w-auto uppercase tracking-wide"
              >
                Quiero mi Opus NFC
              </Button>
            </MagneticButton>
            <MagneticButton>
              <a
                href={whatsappUrl("Hola! Quiero consultar por Opus NFC.")}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-base font-semibold uppercase tracking-wide text-white bg-[#25D366] hover:bg-[#1ebe5b] shadow-[0_12px_32px_-8px_rgba(37,211,102,0.55)] transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5" />
                Comunicarse por WhatsApp
              </a>
            </MagneticButton>
          </div>

          <p className="mt-6 md:mt-8 text-xs md:text-sm text-[var(--text-on-dark-muted)]">
            Personalizado para tu negocio · Fácil de usar · Sin complicaciones
          </p>
        </motion.div>
      </div>
    </section>
  )
}
