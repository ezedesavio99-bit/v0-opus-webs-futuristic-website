"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import { activeOptions, isComplete } from "@/lib/opus-connect/engine"
import type { Answers, Content, Question } from "@/lib/opus-connect/schema"
import { ConnectIcon } from "./connect-icons"
import { primaryCta, quietButton } from "./styles"

type Answer = Answers[string]

const MAX_TABLES = 10_000

function QuestionField({
  question,
  answer,
  onChange,
  labelledBy,
}: {
  question: Question
  answer: Answer | undefined
  onChange: (answer: Answer | null) => void
  labelledBy: string
}) {
  const options = activeOptions(question)
  const multi = question.type === "multi"
  const tiles = question.role !== "general"
  const [exactOpen, setExactOpen] = useState(answer?.exact !== undefined)
  const [exactText, setExactText] = useState(answer?.exact !== undefined ? String(answer.exact) : "")
  const exactRef = useRef<HTMLInputElement>(null)

  const pick = (id: string) => {
    if (!multi) {
      setExactOpen(false)
      onChange({ options: [id] })
      return
    }
    const current = answer?.options ?? []
    const option = options.find((o) => o.id === id)
    let next: string[]
    if (current.includes(id)) next = current.filter((o) => o !== id)
    else if (option?.exclusive) next = [id]
    else next = [...current.filter((o) => !options.find((x) => x.id === o)?.exclusive), id]
    onChange(next.length ? { options: next } : null)
  }

  const applyExact = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, 5)
    setExactText(digits)
    const value = Number(digits)
    onChange(value >= 1 && value <= MAX_TABLES ? { options: [], exact: value } : null)
  }

  const card = (selected: boolean) =>
    `group relative flex cursor-pointer select-none rounded-2xl border-2 transition-[border-color,background-color,box-shadow,transform] duration-200 active:scale-[0.985] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[var(--accent)]/25 ${
      tiles ? "flex-col items-start gap-3 p-4 sm:p-5 min-h-[112px] sm:min-h-[128px]" : "items-center gap-3.5 px-4 py-3.5 sm:py-4"
    } ${
      selected
        ? "border-[var(--accent)] bg-gradient-to-b from-[var(--sky-soft)] to-white shadow-[0_14px_32px_-18px_rgba(23,105,224,0.55)]"
        : "border-[var(--border-light)] bg-white hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-[0_14px_30px_-22px_rgba(11,29,58,0.5)]"
    }`

  const mark = (selected: boolean) => (
    <span
      aria-hidden
      className={`flex w-[22px] h-[22px] shrink-0 items-center justify-center border-2 transition-colors ${multi ? "rounded-[6px]" : "rounded-full"} ${
        selected ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--gray-300)] text-transparent"
      } ${tiles ? "absolute right-3 top-3" : "ml-auto"}`}
    >
      <Check className="w-3.5 h-3.5" strokeWidth={3.5} />
    </span>
  )

  const columns = tiles
    ? "grid-cols-2 md:grid-cols-3"
    : options.length <= 2
      ? "grid-cols-2"
      : "grid-cols-1 md:grid-cols-2"

  return (
    <div role={multi ? "group" : "radiogroup"} aria-labelledby={labelledBy} className={`grid ${columns} gap-2.5 sm:gap-3`}>
      {options.map((o) => {
        const selected = !!answer?.options.includes(o.id)
        return (
          <label key={o.id} className={card(selected)}>
            <input
              type={multi ? "checkbox" : "radio"}
              name={question.id}
              checked={selected}
              onChange={() => pick(o.id)}
              className="sr-only"
            />
            {o.icon && (
              <span
                className={`flex shrink-0 items-center justify-center rounded-xl transition-colors ${tiles ? "w-11 h-11" : "w-10 h-10"} ${
                  selected ? "bg-[var(--accent)] text-white" : "bg-[var(--sky-soft)] text-[var(--accent)]"
                }`}
              >
                <ConnectIcon name={o.icon} className="w-5 h-5" />
              </span>
            )}
            <span className={`font-semibold text-[var(--ink)] leading-snug ${tiles ? "pr-5 text-[15px] sm:text-base" : "text-[15px]"}`}>{o.label}</span>
            {mark(selected)}
          </label>
        )
      })}

      {question.allowExact && (
        <div className={`${card(exactOpen)} col-span-full !flex-row !items-center flex-wrap`}>
          <label className="flex flex-1 cursor-pointer items-center font-semibold text-[var(--ink)]">
            <input
              type="radio"
              name={question.id}
              checked={exactOpen}
              onChange={() => {
                setExactOpen(true)
                applyExact(exactText)
                requestAnimationFrame(() => exactRef.current?.focus())
              }}
              className="sr-only"
            />
            Otra cantidad
          </label>
          {exactOpen && (
            <span className="mr-8 flex items-center gap-2 text-sm text-[var(--text-muted)]">
              <input
                ref={exactRef}
                inputMode="numeric"
                value={exactText}
                onChange={(e) => applyExact(e.target.value)}
                aria-label="Cantidad exacta de mesas"
                placeholder="Ej: 28"
                className="w-24 rounded-xl border border-[var(--border-light-strong)] bg-white px-3 py-2 text-center text-lg font-semibold text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
              mesas
            </span>
          )}
          {mark(exactOpen)}
        </div>
      )}
    </div>
  )
}

export function ConnectQuiz({
  questions,
  answers,
  isLast,
  content,
  onAnswer,
  onBack,
  onNext,
}: {
  /** Questions of the current screen. */
  questions: Question[]
  answers: Answers
  isLast: boolean
  content: Content
  onAnswer: (id: string, answer: Answer | null) => void
  onBack: () => void
  onNext: () => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const complete = isComplete(questions, answers)
  const [first] = questions
  // A question without a title of its own becomes the heading of the screen.
  const heading = first.title || first.text

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <form
      className="flex flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        if (complete) onNext()
      }}
    >
      <div className="container mx-auto max-w-3xl flex-1 px-5 pt-6 pb-8 sm:pt-10">
        <div className="sm:rounded-[32px] sm:border sm:border-[var(--border-light)] sm:bg-white/90 sm:p-10 sm:shadow-premium-hover sm:backdrop-blur">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-[var(--sky-soft)] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent-hover)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden />
          Armá tu propuesta
        </p>
        <h1
          ref={headingRef}
          tabIndex={-1}
          id={`titulo-${first.id}`}
          className="font-display font-bold text-[26px] sm:text-4xl text-[var(--ink)] leading-[1.12] tracking-tight text-balance focus:outline-none"
        >
          {heading}
        </h1>
        {questions.map((q, i) => (
          <div key={q.id} className={i ? "mt-8" : "mt-2"}>
            {(i > 0 || first.title) && (
              <h2 id={`pregunta-${q.id}`} className={i ? "font-display text-lg font-bold text-[var(--ink)]" : "text-base sm:text-lg text-[var(--text-muted)]"}>
                {q.text}
              </h2>
            )}
            {q.hint && <p className="mt-1 text-sm text-[var(--text-muted)]">{q.hint}</p>}
            <div className={i ? "mt-3" : "mt-5 sm:mt-7"}>
              <QuestionField
                question={q}
                answer={answers[q.id]}
                onChange={(answer) => onAnswer(q.id, answer)}
                labelledBy={i > 0 || first.title ? `pregunta-${q.id}` : `titulo-${first.id}`}
              />
            </div>
          </div>
        ))}
        </div>
      </div>

      <div className="sticky bottom-0 z-20 border-t border-[var(--border-light)] bg-white/85 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
        <div className="container mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-3">
          <button type="button" onClick={onBack} className={quietButton}>
            <ArrowLeft className="w-5 h-5" aria-hidden />
            {content.backLabel}
          </button>
          <p className="hidden md:block text-xs font-semibold text-emerald-700">Envío gratis · Abonás en la puerta</p>
          <button type="submit" disabled={!complete} className={`${primaryCta} flex-1 sm:flex-none sm:min-w-[220px]`}>
            {isLast ? content.finishLabel : content.continueLabel}
            <ArrowRight className="w-5 h-5 shrink-0" aria-hidden />
          </button>
        </div>
      </div>
    </form>
  )
}
