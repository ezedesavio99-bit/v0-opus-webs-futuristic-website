"use client"

import type React from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useState } from "react"
import { Nfc, Smartphone, MapPin, Star, Check } from "lucide-react"

export function NfcCard({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div
      className={`relative aspect-[1.586/1] rounded-2xl overflow-hidden border border-white/10 ${className}`}
      style={{
        background: "linear-gradient(135deg, #1b1b1f 0%, #0d0d0f 55%, #16161a 100%)",
        boxShadow:
          "0 30px 60px -20px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04) inset, 0 1px 0 rgba(255,255,255,0.08) inset",
      }}
    >
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background: "linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.07) 45%, transparent 60%)",
        }}
      />
      <div
        className="absolute -top-1/2 -right-1/4 w-3/4 h-full rounded-full blur-3xl"
        style={{ background: "rgba(47,156,255,0.14)" }}
      />
      <div className={`relative h-full flex flex-col justify-between ${compact ? "p-3" : "p-5"}`}>
        <div className="flex items-center justify-between">
          <span className={`font-display font-bold text-white tracking-tight ${compact ? "text-xs" : "text-base"}`}>
            Opus<span style={{ color: "var(--accent)" }}> NFC</span>
          </span>
          <span className={`rounded-md border border-white/15 bg-gradient-to-br from-white/20 to-white/5 ${compact ? "w-5 h-4" : "w-8 h-6"}`} />
        </div>
        <div className="flex items-center justify-center">
          <div
            className={`relative rounded-full flex items-center justify-center border border-white/10 ${compact ? "w-8 h-8" : "w-14 h-14"}`}
            style={{ background: "rgba(47,156,255,0.1)" }}
          >
            <Nfc className={compact ? "w-4 h-4" : "w-7 h-7"} style={{ color: "var(--accent)" }} />
          </div>
        </div>
        <div className={`flex items-center gap-1.5 text-white/60 ${compact ? "text-[8px]" : "text-[11px]"}`}>
          <Smartphone className={compact ? "w-2.5 h-2.5" : "w-3.5 h-3.5"} />
          <span className="font-medium tracking-wide">Acercá tu celular</span>
        </div>
      </div>
    </div>
  )
}

export function NfcWaves({ active, className = "" }: { active: boolean; className?: string }) {
  return (
    <div className={`pointer-events-none absolute flex items-center justify-center ${className}`} aria-hidden>
      <AnimatePresence>
        {active &&
          [0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute rounded-full border"
              style={{ borderColor: "rgba(47,156,255,0.55)", width: 40, height: 40 }}
              initial={{ scale: 0.4, opacity: 0.9 }}
              animate={{ scale: 3.4, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.6, delay: i * 0.35, ease: "easeOut", repeat: 1 }}
            />
          ))}
      </AnimatePresence>
    </div>
  )
}

export function Phone({
  children,
  className = "",
  size = "md",
}: {
  children: React.ReactNode
  className?: string
  size?: "sm" | "md" | "lg"
}) {
  const dims = {
    sm: "w-[150px] h-[300px] rounded-[28px] p-[6px]",
    md: "w-[200px] h-[410px] rounded-[36px] p-2",
    lg: "w-[230px] h-[470px] rounded-[40px] p-2",
  }[size]
  const inner = { sm: "rounded-[22px]", md: "rounded-[28px]", lg: "rounded-[32px]" }[size]
  return (
    <div
      className={`relative ${dims} ${className}`}
      style={{
        background: "linear-gradient(160deg, #2a2a2e, #0a0a0b)",
        boxShadow: "0 40px 80px -30px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08) inset",
      }}
    >
      <div className={`relative w-full h-full overflow-hidden bg-white ${inner}`}>
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-4 rounded-full bg-[var(--ink)] z-20" />
        {children}
      </div>
    </div>
  )
}

export function IdleScreen() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-[#f4f6fa] to-white px-4 text-center">
      <span className="font-display text-3xl font-semibold text-[var(--ink)]">9:41</span>
      <div className="mt-6 w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "var(--accent-soft-strong)" }}>
        <Nfc className="w-6 h-6" style={{ color: "var(--accent)" }} />
      </div>
      <p className="text-[11px] text-[var(--text-muted)] leading-snug">Acercá tu celular a la tarjeta</p>
    </div>
  )
}

export type ReviewStage = "profile" | "rating" | "done"

export function ReviewScreen({ stage }: { stage: ReviewStage }) {
  const filled = stage === "profile" ? 0 : 5
  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      <div className="h-20 shrink-0 bg-gradient-to-br from-[var(--accent)] to-[#1c6fd1]" />
      <div className="-mt-7 px-4 flex-1 flex flex-col">
        <div className="w-14 h-14 rounded-2xl bg-white shadow-md flex items-center justify-center border border-[var(--border-light)]">
          <MapPin className="w-6 h-6" style={{ color: "var(--accent)" }} />
        </div>
        <p className="mt-3 font-display font-bold text-[var(--ink)] text-sm">Tu Negocio</p>
        <p className="text-[10px] text-[var(--text-muted)]">Perfil del negocio · Reseñas</p>

        <div className="mt-4 rounded-xl border border-[var(--border-light)] p-3">
          <p className="text-[10px] font-semibold text-[var(--ink)] mb-2">Calificá tu experiencia</p>
          <div className="flex gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.span
                key={i}
                initial={false}
                animate={{ scale: i < filled ? [1, 1.25, 1] : 1 }}
                transition={{ delay: i * 0.12, duration: 0.35 }}
              >
                <Star
                  className="w-5 h-5 transition-colors duration-300"
                  style={{
                    color: i < filled ? "#f5b400" : "var(--gray-300)",
                    fill: i < filled ? "#f5b400" : "transparent",
                    transitionDelay: `${i * 120}ms`,
                  }}
                />
              </motion.span>
            ))}
          </div>
          <div className="mt-3 h-8 rounded-md bg-[var(--gray-100)]" />
        </div>

        <div
          className={`mt-3 rounded-full py-2 text-center text-[11px] font-semibold text-white transition-all duration-300 ${
            stage === "rating" ? "scale-95 opacity-90" : ""
          }`}
          style={{ background: "var(--accent)" }}
        >
          Dejar una reseña
        </div>
      </div>

      <AnimatePresence>
        {stage === "done" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/95 backdrop-blur-sm px-4 text-center"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="w-14 h-14 rounded-full flex items-center justify-center bg-[#22c55e]"
            >
              <Check className="w-7 h-7 text-white" strokeWidth={3} />
            </motion.div>
            <p className="font-display font-bold text-sm text-[var(--ink)]">¡Gracias por tu reseña!</p>
            <p className="text-[10px] text-[var(--text-muted)]">Tu opinión ayuda a otros clientes.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function LoadingScreen() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white">
      <motion.div
        className="w-9 h-9 rounded-full border-2 border-[var(--gray-200)]"
        style={{ borderTopColor: "var(--accent)" }}
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
      />
      <p className="text-[10px] text-[var(--text-muted)]">Abriendo enlace…</p>
    </div>
  )
}

/** Advances through `durations.length` phases once `start` is true; returns the current phase index. */
export function usePhaseSequence(durations: number[], start: boolean, reduced: boolean | null, runId = 0) {
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (!start) return
    if (reduced) {
      setPhase(durations.length)
      return
    }
    setPhase(0)
    const timers: ReturnType<typeof setTimeout>[] = []
    let acc = 0
    durations.forEach((d, i) => {
      acc += d
      timers.push(setTimeout(() => setPhase(i + 1), acc))
    })
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, reduced, runId])

  return phase
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  dark = false,
  className = "",
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  dark?: boolean
  className?: string
}) {
  return (
    <div className={`text-center max-w-2xl mx-auto ${className}`}>
      {eyebrow && (
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
          {eyebrow}
        </span>
      )}
      <h3
        className={`font-display font-bold text-3xl md:text-4xl lg:text-5xl mt-4 leading-[1.1] text-balance ${
          dark ? "text-white" : "text-[var(--ink)]"
        }`}
      >
        {title}
      </h3>
      {description && (
        <p className={`mt-5 text-lg leading-relaxed ${dark ? "text-[var(--text-on-dark-muted)]" : "text-[var(--text-muted)]"}`}>
          {description}
        </p>
      )}
    </div>
  )
}
