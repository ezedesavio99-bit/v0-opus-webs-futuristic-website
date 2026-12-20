"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { AnimatePresence, MotionConfig, motion, type Variants } from "framer-motion"
import { Nfc } from "lucide-react"
import { analyze, isComplete, keepValid, recommend, resolvePack, toScreens } from "@/lib/opus-connect/engine"
import type { Answers, ConnectConfig, Pack, Selection } from "@/lib/opus-connect/schema"
import { ConnectHero } from "./connect-hero"
import { ConnectQuiz } from "./connect-quiz"
import { ConnectResult } from "./connect-result"
import { newId, sessionId, startPixel, track } from "./tracking"

const STORAGE_KEY = "opus-connect-quiz"
const RESULT_HASH = "#propuesta"

const slide: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 48 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({ opacity: 0, x: direction * -48 }),
}

type Saved = { id: string; answers: Answers }

function loadSaved(config: ConnectConfig): Saved {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null")
    // Damaged data makes keepValid throw, which also means starting clean.
    if (typeof saved?.id === "string") return { id: saved.id, answers: keepValid(config.questions, saved.answers) }
  } catch {
    // Private mode or damaged data: start clean.
  }
  return { id: newId(), answers: {} }
}

export function ConnectApp({ config: initial, whatsapp }: { config: ConnectConfig; whatsapp: string }) {
  const [packs, setPacks] = useState<Pack[]>(initial.packs)
  const config = useMemo(() => ({ ...initial, packs }), [initial, packs])
  const screens = useMemo(() => toScreens(initial.questions), [initial.questions])
  const total = screens.length

  /** -1 = demo · 0..total-1 = questions · total = proposal */
  const [step, setStep] = useState(-1)
  const [direction, setDirection] = useState(1)
  const [answers, setAnswers] = useState<Answers>({})
  /** null = the recommended pack. */
  const [picked, setPicked] = useState<Selection | null>(null)
  const quizId = useRef("")
  const answersRef = useRef(answers)
  const stepRef = useRef(step)

  const show = useCallback((next: number) => {
    setDirection(next >= stepRef.current ? 1 : -1)
    stepRef.current = next
    setStep(next)
  }, [])

  const saveLead = useCallback(async (extra: { selection?: Selection; whatsapp?: boolean } = {}) => {
    try {
      const response = await fetch("/api/opus-connect/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: quizId.current, sessionId: sessionId(), answers: answersRef.current, ...extra }),
        // Lets the request finish while WhatsApp opens.
        keepalive: true,
      })
      const data = await response.json()
      if (response.ok && Array.isArray(data.packs)) setPacks(data.packs)
    } catch {
      // Saving never blocks the visitor: the proposal still works.
    }
  }, [])

  // Each screen has its own address, so the browser's back button walks through the questions.
  const stepFromHash = useCallback(() => {
    const { hash } = window.location
    const asked = hash === RESULT_HASH ? total : Number(hash.match(/^#paso-(\d+)$/)?.[1] ?? 0) - 1
    const firstPending = screens.findIndex((qs) => !isComplete(qs, answersRef.current))
    return Math.min(asked, firstPending === -1 ? total : firstPending)
  }, [screens, total])

  useEffect(() => {
    const saved = loadSaved(initial)
    quizId.current = saved.id
    answersRef.current = saved.answers
    setAnswers(saved.answers)
    startPixel(initial.content.metaPixelId)
    track("PageView")
    track("ViewContent", "", { content_name: "OPUS CONNECT", content_category: "landing" })

    const start = stepFromHash()
    if (start >= 0) show(start)
    if (start === total) saveLead()

    const onPopState = () => show(stepFromHash())
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
    // Runs once: the configuration is fixed for the life of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const go = (next: number, replace = false) => {
    const hash = next < 0 ? "" : next === total ? RESULT_HASH : `#paso-${next + 1}`
    const url = window.location.pathname + window.location.search + hash
    const depth = window.history.state?.connectDepth ?? 0
    if (replace) window.history.replaceState({ connectDepth: depth }, "", url)
    else window.history.pushState({ connectDepth: depth + 1 }, "", url)
    show(next)
  }
  const back = () => {
    if (window.history.state?.connectDepth > 0) window.history.back()
    else go(step - 1, true)
  }

  const answer = (id: string, value: Answers[string] | null) => {
    const next = { ...answersRef.current }
    if (value) next[id] = value
    else delete next[id]
    answersRef.current = next
    setAnswers(next)
    // The proposal depends on the answers: start again from the recommended pack.
    setPicked(null)
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ id: quizId.current, answers: next }))
    } catch {
      // Answers still live in memory.
    }
  }

  const next = () => {
    track("QuizStepCompleted", screens[step][0].id, { step: step + 1 })
    if (step === total - 1) {
      track("QuizCompleted")
      saveLead()
    }
    go(step + 1)
  }

  const analysis = useMemo(() => analyze(config, answers), [config, answers])
  const { defaultVariant } = config.rules
  const selection: Selection = picked ?? {
    units: recommend(config, analysis.tables, defaultVariant).recommended?.units ?? null,
    variant: defaultVariant,
  }
  const eventData = (s: Selection) => {
    const pack = resolvePack(config.packs, s)
    return {
      detail: pack?.id ?? `cotizacion-${s.variant}`,
      data: pack?.price ? { value: pack.price, currency: "ARS", num_items: pack.units } : {},
    }
  }

  const inQuiz = step >= 0 && step < total

  return (
    <MotionConfig reducedMotion="user">
      <main className="connect-theme relative flex min-h-dvh flex-col overflow-x-clip bg-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
          style={{ background: "linear-gradient(180deg, var(--sky-soft) 0%, #ffffff 100%)" }}
        />

        <header className="relative z-10">
          <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-5">
            <span className="flex items-center gap-2 font-display text-[15px] font-bold tracking-wide text-[var(--ink)]">
              <span className="flex w-8 h-8 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
                <Nfc className="w-4 h-4" aria-hidden />
              </span>
              OPUS CONNECT
            </span>
            {inQuiz ? (
              <p className="text-sm font-semibold text-[var(--ink)]" aria-live="polite">
                Paso {step + 1} <span className="font-normal text-[var(--text-muted)]">de {total}</span>
              </p>
            ) : (
              <Link href="/" className="py-2 text-sm text-[var(--text-muted)] hover:text-[var(--ink)]">
                por <span className="font-semibold">OpusWebs</span>
              </Link>
            )}
          </div>
          {inQuiz && (
            <div className="container mx-auto max-w-3xl px-5">
              <div
                role="progressbar"
                aria-label="Progreso del cuestionario"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={step + 1}
                className="h-1.5 overflow-hidden rounded-full bg-[var(--accent-soft-strong)]"
              >
                <div
                  className="h-full origin-left rounded-full bg-[var(--accent)] transition-transform duration-500"
                  style={{ transform: `scaleX(${(step + 1) / total})` }}
                />
              </div>
            </div>
          )}
        </header>

        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-1 flex-col"
          >
            {step < 0 ? (
              <ConnectHero
                content={config.content}
                onStart={() => {
                  track("QuizStart")
                  go(0)
                }}
              />
            ) : inQuiz ? (
              <ConnectQuiz
                questions={screens[step]}
                answers={answers}
                isLast={step === total - 1}
                content={config.content}
                onAnswer={answer}
                onBack={back}
                onNext={next}
              />
            ) : (
              <ConnectResult
                config={config}
                analysis={analysis}
                selection={selection}
                whatsapp={whatsapp}
                onEdit={() => go(0)}
                onSelect={(s) => {
                  setPicked(s)
                  const { detail, data } = eventData(s)
                  track("PackSelected", detail, data)
                  saveLead({ selection: s })
                }}
                onWhatsapp={() => {
                  const { detail, data } = eventData(selection)
                  track("WhatsAppClick", detail, data)
                  saveLead({ selection, whatsapp: true })
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </MotionConfig>
  )
}
