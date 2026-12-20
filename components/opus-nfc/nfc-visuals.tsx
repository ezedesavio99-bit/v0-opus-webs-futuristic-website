"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { Nfc, Smartphone, Star, Check, MapPin } from "lucide-react"

/** Countertop NFC sign: portrait acrylic panel on a small stand, with its QR. */
export function NfcSign({
  className = "",
  compact = false,
  waves = false,
  name = "Tu Restaurante",
  tint = "#7f3fbf",
  brand = "Opus NFC",
}: {
  className?: string
  compact?: boolean
  waves?: boolean
  name?: string
  tint?: string
  brand?: string
}) {
  return (
    <div className={`relative ${className}`}>
      <div
        className="relative aspect-[3/4] rounded-t-[20px] rounded-b-[6px] overflow-hidden border border-white/15"
        style={{
          background: "linear-gradient(160deg, #1d1b24 0%, #0c0b0f 55%, #16131d 100%)",
          boxShadow:
            "0 30px 60px -20px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04) inset, 0 1px 0 rgba(255,255,255,0.12) inset",
        }}
      >
        <div
          className="absolute inset-0 opacity-70"
          style={{ background: "linear-gradient(115deg, transparent 25%, rgba(255,255,255,0.09) 40%, transparent 55%)" }}
        />
        <div
          className="absolute -top-1/4 left-1/2 -translate-x-1/2 w-[160%] h-full opacity-45"
          style={{ background: `radial-gradient(closest-side, ${tint}, transparent)` }}
        />
        <div
          className={`relative h-full flex flex-col items-center justify-between text-center ${
            compact ? "px-2 py-2" : "px-3 py-3 sm:px-4 sm:py-4"
          }`}
        >
          <p className={`font-display font-bold text-white leading-tight ${compact ? "text-[8px]" : "text-[11px] sm:text-sm"}`}>
            {name}
          </p>

          <div className={`flex flex-col items-center ${compact ? "gap-1" : "gap-1.5 sm:gap-2"}`}>
            <QrArt className={`rounded-md bg-white ${compact ? "w-9 p-0.5" : "w-14 sm:w-24 p-1 sm:p-1.5"}`} />
            <p className={`text-white/75 leading-tight ${compact ? "text-[6px]" : "text-[8px] sm:text-[11px]"}`}>
              Carta · Wi-Fi · Reseñas
            </p>
          </div>

          <div
            className={`flex items-center gap-1 rounded-full text-white ${
              compact ? "px-1.5 py-0.5 text-[6px]" : "px-2 py-1 text-[8px] sm:px-3 sm:py-1.5 sm:text-[11px]"
            }`}
            style={{ background: tint }}
          >
            <Nfc className={compact ? "w-2 h-2" : "w-3 h-3 sm:w-3.5 sm:h-3.5"} />
            <span className="font-semibold whitespace-nowrap">Acercá tu celular</span>
          </div>
          <span className={`font-display font-bold text-white/50 ${compact ? "text-[5px]" : "text-[8px] sm:text-[10px]"}`}>
            {brand}
          </span>
        </div>
      </div>

      <div
        className={`relative left-1/2 -translate-x-1/2 w-[118%] rounded-b-xl rounded-t-[3px] ${compact ? "h-2" : "h-3.5"}`}
        style={{
          background: "linear-gradient(180deg, #55505f 0%, #1f1b27 60%, #121017 100%)",
          boxShadow: "0 14px 24px -10px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.18) inset",
        }}
      />

      <NfcWaves active={waves} className="inset-x-0 top-0 aspect-[3/4]" />
    </div>
  )
}

/** Illustrative QR pattern (deterministic, not scannable). */
export function QrArt({ className = "" }: { className?: string }) {
  const size = 21
  const cells: string[] = []
  const inFinder = (x: number, y: number) => (x < 8 && y < 8) || (x > size - 9 && y < 8) || (x < 8 && y > size - 9)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!inFinder(x, y) && (x * 7 + y * 13 + x * y * 3) % 5 < 2) cells.push(`M${x} ${y}h1v1h-1z`)
    }
  }
  const finders = [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ]
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={`aspect-square ${className}`} aria-hidden>
      <path d={cells.join("")} fill="#0a0a0b" />
      {finders.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <path d={`M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z`} fill="#0a0a0b" fillRule="evenodd" />
          <path d={`M${x + 2} ${y + 2}h3v3h-3z`} fill="#0a0a0b" />
        </g>
      ))}
    </svg>
  )
}

export function NfcWaves({ active, className = "" }: { active: boolean; className?: string }) {
  return (
    <div className={`pointer-events-none absolute flex items-center justify-center ${className}`} aria-hidden>
      {active &&
        [0, 1, 2].map((i) => (
          <span
            key={i}
            className="animate-nfc-wave absolute rounded-full border-2"
            style={{ borderColor: "var(--wave, rgba(196,161,239,0.7))", width: 40, height: 40, animationDelay: `${i * 0.3}s` }}
          />
        ))}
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
    lg: "w-[260px] h-[534px] rounded-[44px] p-2.5",
  }[size]
  const inner = { sm: "rounded-[22px]", md: "rounded-[28px]", lg: "rounded-[34px]" }[size]
  return (
    <div
      className={`relative ${dims} ${className}`}
      style={{
        background: "linear-gradient(160deg, #35323c, #0a0a0b)",
        boxShadow: "0 40px 80px -30px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.1) inset",
      }}
    >
      <div className={`relative w-full h-full overflow-hidden bg-white ${inner}`}>
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-4 rounded-full bg-[#0a0a0b] z-20" />
        {children}
      </div>
    </div>
  )
}

export function IdleScreen() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-[#f5f2fa] to-white px-4 text-center">
      <span className="font-display text-3xl font-semibold text-[var(--ink)]">21:30</span>
      <div className="mt-6 w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "var(--accent-soft-strong)" }}>
        <Nfc className="w-6 h-6" style={{ color: "var(--accent)" }} />
      </div>
      <p className="text-[11px] text-[var(--text-muted)] leading-snug flex items-center gap-1">
        <Smartphone className="w-3 h-3" />
        Acercá tu celular al cartel
      </p>
    </div>
  )
}

export function LoadingScreen() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white">
      <div
        className="w-9 h-9 animate-spin rounded-full border-2 border-[var(--gray-200)]"
        style={{ borderTopColor: "var(--accent)" }}
      />
      <p className="text-[10px] text-[var(--text-muted)]">Abriendo tu Digital Card…</p>
    </div>
  )
}

export function ReviewScreen({ restaurant = "Tu Restaurante" }: { restaurant?: string }) {
  const [filled, setFilled] = useState(0)
  const [sent, setSent] = useState(false)

  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      <div className="h-20 shrink-0" style={{ background: "linear-gradient(135deg, var(--accent), #3b1466)" }} />
      <div className="-mt-7 px-4 flex-1 flex flex-col">
        <div className="w-14 h-14 rounded-2xl bg-white shadow-md flex items-center justify-center border border-[var(--border-light)]">
          <MapPin className="w-6 h-6" style={{ color: "var(--accent)" }} />
        </div>
        <p className="mt-3 font-display font-bold text-[var(--ink)] text-sm">{restaurant}</p>
        <p className="text-[10px] text-[var(--text-muted)]">Perfil de Google · Reseñas</p>

        <div className="mt-4 rounded-xl border border-[var(--border-light)] p-3">
          <p className="text-[10px] font-semibold text-[var(--ink)] mb-2">Calificá tu experiencia</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`${n} estrellas`}
                onClick={() => {
                  setFilled(n)
                  setSent(false)
                }}
              >
                <Star
                  className="w-6 h-6 transition-colors"
                  style={{ color: n <= filled ? "#f5b400" : "var(--gray-300)", fill: n <= filled ? "#f5b400" : "transparent" }}
                />
              </button>
            ))}
          </div>
          <div className="mt-3 h-8 rounded-md bg-[var(--gray-100)]" />
        </div>

        <button
          type="button"
          onClick={() => setSent(true)}
          className="mt-3 rounded-full py-2 text-center text-[11px] font-semibold text-white"
          style={{ background: "var(--accent)" }}
        >
          Dejar una reseña
        </button>
        {sent && (
          <p className="mt-3 flex items-center justify-center gap-1 text-[10px] font-semibold text-[#15803d]">
            <Check className="w-3 h-3" /> ¡Gracias por tu opinión!
          </p>
        )}
      </div>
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

/** True while the element is on screen (shrunk by `margin`). */
export function useOnScreen(ref: React.RefObject<Element | null>, margin = "0px") {
  const [onScreen, setOnScreen] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: margin })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, margin])
  return onScreen
}

/** Fade-and-rise on scroll. */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(ref, "-60px")
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (onScreen) setSeen(true)
  }, [onScreen])

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: seen ? 1 : 0,
        translate: seen ? "0 0" : "0 24px",
        transition: `opacity 0.6s ${delay}s cubic-bezier(0.22,1,0.36,1), translate 0.6s ${delay}s cubic-bezier(0.22,1,0.36,1)`,
      }}
    >
      {children}
    </div>
  )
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
    <Reveal className={`text-center max-w-2xl mx-auto ${className}`}>
      {eyebrow && (
        <span
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: dark ? "var(--lilac)" : "var(--accent)" }}
        >
          {eyebrow}
        </span>
      )}
      <h2
        className={`font-display font-bold text-[28px] md:text-4xl lg:text-5xl mt-3 md:mt-4 leading-[1.1] text-balance ${
          dark ? "text-white" : "text-[var(--ink)]"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-3 md:mt-5 text-base md:text-lg leading-relaxed ${
            dark ? "text-[var(--text-on-dark-muted)]" : "text-[var(--text-muted)]"
          }`}
        >
          {description}
        </p>
      )}
    </Reveal>
  )
}
