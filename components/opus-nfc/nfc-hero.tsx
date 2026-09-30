"use client"

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion"
import { useRef } from "react"
import { ArrowDown, Nfc } from "lucide-react"
import { Button } from "../ui-premium/button"
import { MagneticButton } from "../magnetic-button"
import { DarkShaderBackground } from "../dark-shader-background"
import { IdleScreen, LoadingScreen, NfcCard, NfcWaves, Phone, ReviewScreen, usePhaseSequence } from "./nfc-visuals"

export function NfcHero() {
  const ref = useRef(null)
  const visualRef = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const visualInView = useInView(visualRef, { once: true, margin: "-120px" })
  const reduced = useReducedMotion()
  // 0 idle · 1 approach · 2 wave · 3 loading · 4 review
  const phase = usePhaseSequence([700, 1100, 1000, 800], visualInView, reduced)

  return (
    <section
      id="opus-nfc"
      ref={ref}
      className="relative pt-24 pb-24 md:pt-32 md:pb-32 overflow-hidden scroll-mt-20"
      style={{ background: "var(--ink)" }}
    >
      <DarkShaderBackground scrimOpacity={0.68} />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-14 lg:gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 bg-white/5 text-xs font-semibold uppercase tracking-wider text-white/80">
              <Nfc className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
              Nuevo · Opus NFC
            </span>
            <h2 className="mt-6 font-display font-bold text-4xl md:text-5xl lg:text-6xl text-white leading-[1.05] tracking-tight text-balance">
              Convertí cada cliente satisfecho en una <span style={{ color: "var(--accent)" }}>nueva reseña</span>
            </h2>
            <p className="mt-6 text-lg text-[var(--text-on-dark-muted)] leading-relaxed max-w-xl">
              Con Opus NFC, tus clientes pueden acceder a tu perfil de Google y dejar una reseña simplemente acercando su
              celular. Sin buscar tu negocio, sin escribir links y sin complicaciones.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <MagneticButton>
                <Button href="#nfc-contacto" size="lg" className="w-full sm:w-auto">
                  Quiero mi Opus NFC
                </Button>
              </MagneticButton>
              <Button href="#nfc-como-funciona" variant="ghost" size="lg" className="w-full sm:w-auto">
                ¿Cómo funciona?
                <ArrowDown className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>

          <div ref={visualRef} className="relative h-[440px] sm:h-[500px] max-w-[440px] w-full mx-auto">
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full blur-[90px]"
              style={{ background: "rgba(47,156,255,0.16)" }}
            />

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={visualInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8 }}
              className="absolute left-0 bottom-4 w-[250px] sm:w-[300px]"
            >
              <div className="relative" style={{ transform: "perspective(1100px) rotateX(24deg) rotateZ(-7deg)" }}>
                <NfcCard />
                <NfcWaves active={phase >= 2 && phase < 4} className="inset-0" />
              </div>
            </motion.div>

            <motion.div
              className="absolute right-0 top-0"
              initial={{ opacity: 0, x: 70, y: -40, rotate: 10 }}
              animate={
                !visualInView
                  ? {}
                  : phase === 0
                    ? { opacity: 1, x: 70, y: -40, rotate: 10 }
                    : { opacity: 1, x: 0, y: 16, rotate: -4 }
              }
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <Phone>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={phase < 3 ? "idle" : phase === 3 ? "loading" : "review"}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0"
                  >
                    {phase < 3 ? <IdleScreen /> : phase === 3 ? <LoadingScreen /> : <ReviewScreen stage="rating" />}
                  </motion.div>
                </AnimatePresence>
              </Phone>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
