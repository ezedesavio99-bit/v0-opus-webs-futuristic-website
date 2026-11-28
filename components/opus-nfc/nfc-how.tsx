"use client"

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { Check, Package, ShoppingBag } from "lucide-react"
import { DigitalCard } from "./nfc-digital-card"
import { NfcSign, Phone, SectionHeading } from "./nfc-visuals"

const steps = [
  { title: "Elegís tu solución Opus NFC", text: "Seleccionás el combo según tu local y las funciones que necesitás." },
  { title: "La personalizamos", text: "Diseñamos tus carteles y configuramos tu experiencia digital." },
  { title: "Recibís y colocás", text: "Te llegan los productos y ubicás los carteles en tu negocio." },
  { title: "Tus clientes se conectan", text: "Acercan el celular o escanean el QR y acceden a todo." },
]

const STEP_MS = 4200
const tints = ["#7f3fbf", "#b91c1c", "#047857", "#b45309"]

function ChooseScene() {
  return (
    <div className="flex items-end gap-3">
      {[1, 2, 3].map((n, i) => (
        <motion.div
          key={n}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: i === 1 ? -22 : 0 }}
          transition={{ delay: i * 0.18, type: "spring", stiffness: 200, damping: 18 }}
          className={`w-[88px] sm:w-[110px] rounded-2xl border p-3 ${
            i === 1 ? "border-[var(--lilac)] bg-white/10" : "border-white/10 bg-white/[0.04]"
          }`}
        >
          <ShoppingBag className="w-5 h-5" style={{ color: "var(--lilac)" }} />
          <div className="mt-3 h-2 w-3/4 rounded-full bg-white/30" />
          {[0, 1, 2].map((l) => (
            <div key={l} className="mt-2 h-1.5 rounded-full bg-white/10" />
          ))}
          <div className={`mt-4 h-6 rounded-full flex items-center justify-center ${i === 1 ? "bg-[var(--accent)]" : "bg-white/10"}`}>
            {i === 1 && <Check className="w-3.5 h-3.5 text-white" />}
          </div>
        </motion.div>
      ))}
    </div>
  )
}

function CustomizeScene() {
  const [tint, setTint] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTint((t) => (t + 1) % tints.length), 900)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="flex items-center gap-6">
      <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} className="w-[150px] sm:w-[180px]">
        <NfcSign name="Tu marca" tint={tints[tint]} />
      </motion.div>
      <div className="flex flex-col gap-3" aria-hidden>
        {tints.map((c, i) => (
          <span
            key={c}
            className={`w-8 h-8 rounded-full border-2 transition-transform ${i === tint ? "border-white scale-125" : "border-transparent"}`}
            style={{ background: c }}
          />
        ))}
      </div>
    </div>
  )
}

function DeliveryScene() {
  return (
    <div className="flex flex-col items-center gap-6">
      <motion.span
        initial={{ x: -160, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="w-20 h-20 rounded-3xl bg-[var(--accent)] flex items-center justify-center shadow-2xl"
      >
        <Package className="w-10 h-10 text-white" />
      </motion.span>
      <div className="flex gap-3 sm:gap-5">
        {[1, 2, 3].map((n, i) => (
          <motion.div
            key={n}
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 + i * 0.3, type: "spring", stiffness: 220, damping: 14 }}
            className="flex flex-col items-center gap-2"
          >
            <NfcSign compact name={`Mesa ${n}`} className="w-[70px] sm:w-[84px]" />
            <div className="w-[86px] sm:w-[104px] h-2.5 rounded-full bg-gradient-to-b from-[#6b4530] to-[#2c1a11]" />
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function ConnectScene() {
  return (
    <div className="flex items-end gap-0">
      <div className="w-[110px] sm:w-[150px] mb-6">
        <NfcSign waves />
      </div>
      <motion.div initial={{ x: 80, rotate: 10 }} animate={{ x: -8, rotate: -5 }} transition={{ duration: 1 }}>
        <Phone size="sm">
          <div className="absolute inset-0 origin-top-left w-[200px] h-[418px] scale-[0.69]">
            <DigitalCard />
          </div>
        </Phone>
      </motion.div>
    </div>
  )
}

const scenes = [ChooseScene, CustomizeScene, DeliveryScene, ConnectScene]

export function NfcHow() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: "-120px" })
  const reduced = useReducedMotion()
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(true)
  const playing = auto && inView && !reduced
  const Scene = scenes[step]

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setStep((s) => (s + 1) % steps.length), STEP_MS)
    return () => clearTimeout(timer)
  }, [playing, step])

  return (
    <section id="como-funciona" className="relative py-16 md:py-28 overflow-hidden" style={{ background: "var(--ink)" }}>
      {/* Previous anchor of this demo, kept so old links keep working. */}
      <span id="nfc-demo" className="absolute top-0" />
      <div className="container mx-auto px-4 relative z-10">
        <SectionHeading dark eyebrow="Cómo funciona" title="De tu pedido a la mesa, en cuatro pasos" />

        <div ref={ref} className="mt-8 md:mt-16 grid lg:grid-cols-[1fr_1.1fr] gap-6 md:gap-12 items-center max-w-5xl mx-auto">
          <ol className="order-2 lg:order-1 space-y-2">
            {steps.map((s, i) => {
              const current = i === step
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    aria-current={current ? "step" : undefined}
                    onClick={() => {
                      setStep(i)
                      setAuto(false)
                    }}
                    className={`relative w-full overflow-hidden flex gap-4 rounded-2xl border p-4 text-left transition-colors ${
                      current ? "bg-white/[0.06] border-white/15" : "border-transparent hover:bg-white/[0.03]"
                    }`}
                  >
                    <span
                      className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-semibold ${
                        current ? "bg-[var(--accent)] text-white" : "bg-white/5 text-white/50"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span>
                      <span className={`block font-display font-semibold ${current ? "text-white" : "text-white/60"}`}>{s.title}</span>
                      <span className={`block mt-0.5 text-sm leading-relaxed ${current ? "text-white/70" : "text-white/40"}`}>
                        {s.text}
                      </span>
                    </span>
                    {current && playing && (
                      <motion.span
                        key={step}
                        className="absolute left-0 bottom-0 h-0.5 w-full origin-left bg-[var(--lilac)]"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: STEP_MS / 1000, ease: "linear" }}
                      />
                    )}
                  </button>
                </li>
              )
            })}
          </ol>

          <div className="order-1 lg:order-2 relative h-[340px] sm:h-[420px] flex items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] overflow-hidden">
            <div className="absolute w-[300px] h-[300px] rounded-full blur-[90px]" style={{ background: "var(--glow)" }} />
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="relative"
              >
                <Scene />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
