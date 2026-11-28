"use client"

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { ArrowDown, Check, Nfc, ShoppingBag } from "lucide-react"
import { DarkShaderBackground } from "../dark-shader-background"
import { Dish } from "./nfc-dishes"
import { DigitalCard, cardActions } from "./nfc-digital-card"
import { IdleScreen, LoadingScreen, NfcSign, Phone, usePhaseSequence } from "./nfc-visuals"

const anchors = [
  { href: "#funciones", label: "Funciones" },
  { href: "#experiencia", label: "Demo" },
  { href: "#carta", label: "Carta digital" },
  { href: "#combos", label: "Combos" },
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#faq", label: "Preguntas" },
]

export function NfcHero() {
  const visualRef = useRef<HTMLDivElement>(null)
  const inView = useInView(visualRef, { margin: "-80px" })
  const reduced = useReducedMotion()
  const [runId, setRunId] = useState(0)
  const [started, setStarted] = useState(false)
  // 0 apart · 1 approach · 2 detect · 3 loading · 4 card · 5..10 options
  const phase = usePhaseSequence([900, 1100, 1300, 800, 500, 260, 260, 260, 260, 260], started, reduced, runId)
  const finished = phase >= 10

  useEffect(() => {
    if (inView) setStarted(true)
  }, [inView])

  // Replays while the scene is on screen.
  useEffect(() => {
    if (!finished || !inView || reduced) return
    const timer = setTimeout(() => setRunId((r) => r + 1), 5000)
    return () => clearTimeout(timer)
  }, [finished, inView, reduced])

  const screen = phase < 3 ? "idle" : phase === 3 ? "loading" : "card"

  return (
    <section id="opus-nfc" className="relative pt-28 pb-10 md:pt-40 md:pb-20 overflow-hidden" style={{ background: "var(--ink)" }}>
      <DarkShaderBackground className="nfc-shader" scrimOpacity={0.78} />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-10 items-center">
          {/* CSS entrance without fading: the headline is visible before JavaScript loads. */}
          <div className="animate-in slide-in-from-bottom-6 duration-700">
            <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 bg-white/5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-white/80">
              <Nfc className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--lilac)" }} />
              Opus NFC · Tecnología para la experiencia gastronómica
            </p>
            <h1 className="mt-5 md:mt-6 font-display font-bold text-[36px] md:text-5xl lg:text-[52px] xl:text-[58px] text-white leading-[1.05] tracking-tight text-balance">
              Tu restaurante merece una experiencia digital <span style={{ color: "var(--lilac)" }}>a su altura.</span>
            </h1>
            <p className="mt-4 md:mt-6 text-base md:text-lg text-[var(--text-on-dark-muted)] leading-relaxed max-w-xl">
              Con Opus NFC, tus clientes pueden acceder a tu carta digital, conectarse al Wi-Fi, dejar reseñas, hacer
              reservas y mucho más, simplemente acercando su celular.
            </p>
            <div className="mt-7 md:mt-9 flex flex-col sm:flex-row gap-3">
              <a
                href="#combos"
                className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-semibold uppercase tracking-wide text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] shadow-[0_16px_40px_-12px_var(--glow)] transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                Quiero Opus NFC
              </a>
              <a
                href="#experiencia"
                className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-semibold uppercase tracking-wide text-white border border-white/25 hover:border-white/50 hover:bg-white/5 transition-colors"
              >
                Descubrir cómo funciona
                <ArrowDown className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Table scene: sign on the table, phone approaching, Digital Card opening. */}
          <div
            ref={visualRef}
            role="img"
            aria-label="Un celular se acerca a un cartel Opus NFC sobre la mesa y abre la Digital Card del restaurante"
            className="relative h-[400px] sm:h-[540px] max-w-[500px] w-full mx-auto"
          >
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full blur-[100px]"
              style={{ background: "var(--glow)" }}
            />
            {/* table top */}
            <div
              className="absolute -inset-x-6 bottom-0 h-[34%] rounded-[50%]"
              style={{
                background:
                  "repeating-linear-gradient(94deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 22px), radial-gradient(ellipse at 50% 20%, #5a3a26 0%, #2c1a11 55%, #120a07 100%)",
                boxShadow: "0 30px 60px -20px rgba(0,0,0,0.8), 0 2px 0 rgba(255,255,255,0.1) inset",
              }}
            />
            {/* plate and glass */}
            <div className="absolute left-[34%] sm:left-[38%] bottom-1 w-[96px] sm:w-[136px]" style={{ transform: "perspective(500px) rotateX(58deg)" }}>
              <Dish kind="pizza" className="aspect-square rounded-full ring-4 ring-white/10" />
            </div>
            <div className="absolute left-1 bottom-[4%] w-[34px] h-[52px] sm:w-[46px] sm:h-[72px] rounded-b-2xl rounded-t-md border border-white/25 bg-white/[0.06] overflow-hidden">
              <div className="absolute bottom-0 inset-x-0 h-[62%] bg-gradient-to-t from-[#7a1330]/90 to-[#b3274f]/70" />
            </div>

            <div className="absolute left-[8%] sm:left-[7%] bottom-[17%] w-[130px] sm:w-[190px]">
              <div style={{ transform: "perspective(1000px) rotateY(14deg)" }}>
                <NfcSign waves={phase === 2 || phase === 3} />
              </div>
            </div>

            <AnimatePresence>
              {phase >= 2 && phase < 5 && (
                <motion.p
                  initial={{ opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute left-2 top-4 z-20 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)] shadow-xl"
                >
                  <span className="w-4 h-4 rounded-full bg-[#22c55e] flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-white" strokeWidth={3.5} />
                  </span>
                  NFC detectado
                </motion.p>
              )}
            </AnimatePresence>

            <motion.div
              className="absolute right-0 top-0 z-10"
              initial={false}
              animate={
                phase === 0
                  ? { x: 40, y: -6, rotate: 10 }
                  : phase < 4
                    ? { x: -34, y: 44, rotate: -12 }
                    : { x: -2, y: 4, rotate: -2 }
              }
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            >
              <Phone className="scale-[0.82] origin-top-right sm:scale-100">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={screen}
                    initial={{ opacity: 0, scale: screen === "card" ? 0.94 : 1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0"
                  >
                    {screen === "idle" ? (
                      <IdleScreen />
                    ) : screen === "loading" ? (
                      <LoadingScreen />
                    ) : (
                      <DigitalCard visible={reduced ? cardActions.length : phase - 4} />
                    )}
                  </motion.div>
                </AnimatePresence>
              </Phone>
            </motion.div>
          </div>
        </div>

        <nav aria-label="Secciones de Opus NFC" className="nfc-scroll mt-8 md:mt-14 -mx-4 px-4 overflow-x-auto">
          <ul className="flex md:justify-center gap-2 w-max md:w-auto">
            {anchors.map((a) => (
              <li key={a.href}>
                <a
                  href={a.href}
                  className="block whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/75 hover:text-white hover:border-white/30 transition-colors"
                >
                  {a.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}
