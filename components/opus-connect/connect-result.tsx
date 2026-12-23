"use client"

import { useEffect, useRef, useState } from "react"
import { Check, ChevronDown, Pencil, Plus } from "lucide-react"
import {
  buildMessage,
  fill,
  packsOf,
  recommend,
  resolvePack,
  unitPrice,
  type Analysis,
  type PackRole,
} from "@/lib/opus-connect/engine"
import type { ConnectConfig, Feature, Pack, Selection, Variant } from "@/lib/opus-connect/schema"
import { formatPrice, waLink } from "@/lib/opus-nfc/pricing"
import { WhatsAppIcon } from "../whatsapp-icon"
import { ConnectIcon } from "./connect-icons"
import { PROMO_END, SIGN_SIZE, priceBefore, promoActive as isPromoOn } from "@/lib/opus-connect/promo"
import { ConnectPerks } from "./connect-perks"
import { track } from "./tracking"
import { whatsappCta } from "./styles"

const roleLabels: Record<PackRole, string> = {
  recommended: "Recomendado para tu negocio",
  lower: "Opción más económica",
  higher: "Mayor cobertura",
}
const variants: { id: Variant; label: string }[] = [
  { id: "personalizado", label: "Personalizado" },
  { id: "generico", label: "Genérico" },
]

const unitsLabel = (units: number) => (units === 1 ? "1 cartel" : `${units} carteles`)

function coverage(units: number, tables: Analysis["tables"]) {
  if (!tables.exact || !tables.count) return units === 1 ? "Para 1 mesa" : `Para hasta ${units} mesas`
  return units >= tables.count ? "Cubre todas tus mesas" : `Cubre ${units} de tus ${tables.count} mesas`
}

const isIncluded = (feature: Feature, pack: Pack | null) =>
  feature.availability === "included" && !pack?.excludes.includes(feature.id)

// Foto real del cartel, guardada en /public.
const RECOMMENDED_IMAGE = "/opus-connect/cartel-recomendado.webp"

function PromoCountdown() {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, PROMO_END - Date.now()))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  if (left === null || left <= 0) return null
  const d = Math.floor(left / 86400000)
  const h = Math.floor((left % 86400000) / 3600000)
  const m = Math.floor((left % 3600000) / 60000)
  const sec = Math.floor((left % 60000) / 1000)
  const units = [
    [d, "días"],
    [h, "hs"],
    [m, "min"],
    [sec, "seg"],
  ] as const
  return (
    <div role="timer" className="mt-4 rounded-2xl bg-[var(--sky-soft)] p-3">
      <p className="text-sm font-semibold text-[var(--ink)]">Precios promo de diciembre y enero · terminan el 29 de enero</p>
      <div className="mt-2 flex gap-2">
        {units.map(([v, label]) => (
          <div key={label} className="min-w-[56px] rounded-xl bg-white px-2 py-1.5 text-center">
            <div className="font-display text-xl font-bold tabular-nums text-[var(--accent)]">{String(v).padStart(2, "0")}</div>
            <div className="text-[11px] text-[var(--text-muted)]">{label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Mark({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex w-6 h-6 shrink-0 items-center justify-center rounded-full border-2 ${
        selected ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--gray-300)] text-transparent"
      }`}
    >
      <Check className="w-3.5 h-3.5" strokeWidth={3.5} />
    </span>
  )
}

function Tag({ children, tone }: { children: React.ReactNode; tone: "blue" | "gray" | "green" | "red" }) {
  const tones = {
    blue: "bg-[var(--accent)] text-white",
    gray: "bg-[var(--gray-100)] text-[var(--gray-600)]",
    green: "bg-emerald-50 text-emerald-800",
    red: "bg-red-600 text-white",
  }
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>
}

export function ConnectResult({
  config,
  analysis,
  selection,
  whatsapp,
  onSelect,
  onEdit,
  onWhatsapp,
}: {
  config: ConnectConfig
  analysis: Analysis
  selection: Selection
  whatsapp: string
  onSelect: (selection: Selection) => void
  onEdit: () => void
  onWhatsapp: () => void
}) {
  const { content, packs } = config
  const { tables, business } = analysis
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [showAnswers, setShowAnswers] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
    headingRef.current?.focus({ preventScroll: true })
    track("RecommendationViewed")
  }, [])

  const recommendation = recommend(config, tables, selection.variant)
  const { recommended, options } = recommendation
  const pack = resolvePack(packs, selection)
  const isRecommended = !!pack && pack.id === recommended?.id
  const eachBase = pack && unitPrice(pack)
  const offeredVariants = variants.filter((v) => packsOf(packs, v.id).length > 0)
  const names = { negocio: business.noun }
  const needIds = new Set(analysis.needs.map((f) => f.id))
  const ownedIds = new Set(analysis.owned.map((f) => f.id))
  const onPromo = !!pack && pack.price !== null && isPromoOn()
  const href = waLink(
    whatsapp,
    buildMessage(config, analysis, recommendation, selection, onPromo && pack?.price != null ? { before: priceBefore(pack.price), size: SIGN_SIZE } : undefined),
  )
  const rank = (f: Feature) => (needIds.has(f.id) ? 0 : ownedIds.has(f.id) ? 2 : 1)
  const modules = config.features.filter((f) => f.availability !== "hidden").sort((a, b) => rank(a) - rank(b))

  const whatsappButton = (className: string) => (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={onWhatsapp} className={`${whatsappCta} ${className}`}>
      <WhatsAppIcon className="w-5 h-5 shrink-0" />
      {content.whatsappCta}
    </a>
  )
  const promoActive = onPromo
  const priceText = pack
    ? pack.price === null
      ? "A cotizar"
      : formatPrice(pack.price)
    : "Cotización a medida"

  const each = eachBase

  const optionCard = (selected: boolean, highlighted: boolean) =>
    `relative flex cursor-pointer flex-col rounded-2xl border-2 p-5 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[var(--accent)]/25 ${
      selected
        ? "border-[var(--accent)] bg-[var(--sky-soft)]"
        : highlighted
          ? "border-[var(--accent)]/40 bg-white hover:border-[var(--accent)]"
          : "border-[var(--border-light)] bg-white hover:border-[var(--accent)]/40"
    }`
  const quoteSelected = !pack

  return (
    <div className="pb-40 lg:pb-16">
      <section className="container mx-auto max-w-6xl px-5 pt-6 sm:pt-12">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="max-w-3xl font-display font-bold text-[28px] sm:text-5xl text-[var(--ink)] leading-[1.1] tracking-tight text-balance focus:outline-none"
        >
          {fill(content.resultTitle, names)}
        </h1>
        {content.resultSubtitle && (
          <p className="mt-3 max-w-2xl text-base sm:text-lg text-[var(--text-muted)]">{fill(content.resultSubtitle, names)}</p>
        )}

        <div className="mt-6 sm:mt-10 grid lg:grid-cols-[1fr_1.45fr] gap-4 lg:gap-6 items-start">
          {/* Answers */}
          <div className="rounded-3xl bg-[var(--sky-soft)] p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[var(--ink)]">Tu negocio hoy</h2>
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden />
                Modificar
              </button>
            </div>
            <button
              type="button"
              aria-expanded={showAnswers}
              onClick={() => setShowAnswers((s) => !s)}
              className="mt-2 flex w-full items-center justify-between gap-3 text-left text-sm text-[var(--text-muted)] lg:hidden"
            >
              {showAnswers
                ? "Ocultar mis respuestas"
                : analysis.summary
                    .slice(0, 3)
                    .map((s) => (tables.exact && s.value === tables.text ? `${s.value} mesas` : s.value))
                    .join(" · ")}
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${showAnswers ? "rotate-180" : ""}`} aria-hidden />
            </button>
            <dl className={`mt-4 space-y-3 ${showAnswers ? "" : "hidden lg:block"}`}>
              {analysis.summary.map((s) => (
                <div key={s.id}>
                  <dt className="text-xs text-[var(--text-muted)]">{s.label}</dt>
                  <dd className="text-[15px] font-semibold text-[var(--ink)] leading-snug">{s.value}</dd>
                </div>
              ))}
            </dl>
            {analysis.needs.length > 0 && (
              <div className="mt-4 border-t border-[var(--accent)]/15 pt-4">
                <h3 className="text-xs text-[var(--text-muted)]">Necesidades detectadas</h3>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {analysis.needs.map((f) => (
                    <li key={f.id} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-[var(--accent-hover)]">
                      <ConnectIcon name={f.icon} className="w-3.5 h-3.5" />
                      {f.label}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Proposal */}
          <div data-testid="propuesta" className="relative rounded-[28px] border border-[var(--border-light)] bg-white p-5 sm:p-8 shadow-premium-hover ring-1 ring-[var(--accent)]/5">
            <div className="flex flex-wrap items-center gap-2">
              <Tag tone={isRecommended ? "blue" : "gray"}>{isRecommended ? "Recomendado para tu negocio" : "Tu selección"}</Tag>
              {!isRecommended && recommended && (
                <button
                  type="button"
                  onClick={() => onSelect({ ...selection, units: recommended.units })}
                  className="text-sm font-semibold text-[var(--accent)] hover:underline"
                >
                  Volver a la recomendada
                </button>
              )}
            </div>
            <h2 className="mt-3 font-display text-xl sm:text-2xl font-bold text-[var(--ink)]">{pack ? pack.name : content.quoteTitle}</h2>

            {isRecommended &&
              (RECOMMENDED_IMAGE ? (
                <div className="relative mt-4 overflow-hidden rounded-2xl bg-[var(--gray-100)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={RECOMMENDED_IMAGE}
                    alt={`Carteles Opus Connect de acrílico de ${SIGN_SIZE} sobre la mesa de un restaurante`}
                    className="w-full aspect-[4/3] object-cover object-[center_65%]"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 bg-gradient-to-t from-black/60 to-transparent p-3 pt-10">
                    <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[var(--ink)]">{SIGN_SIZE}</span>
                    {promoActive && <Tag tone="red">OFERTA · diciembre y enero</Tag>}
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex aspect-[4/3] w-full items-center justify-center rounded-2xl border-2 border-dashed border-[var(--accent)]/30 bg-[var(--sky-soft)] text-sm text-[var(--text-muted)]">
                  Espacio para la imagen del cartel
                </div>
              ))}

            <div aria-live="polite" className="mt-3">
                <div key={pack?.id ?? "cotizacion"} className="animate-fade-in">
                  {pack ? (
                    <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
                      {promoActive && pack.price !== null && (
                        <p className="font-display text-xl font-semibold text-red-600 line-through decoration-red-600 decoration-2 tabular-nums" aria-label={`Precio anterior ${formatPrice(priceBefore(pack.price))}`}>
                          {formatPrice(priceBefore(pack.price))}
                        </p>
                      )}
                      <p data-testid="precio" className="font-display text-[40px] sm:text-5xl font-bold tracking-tight text-[var(--ink)] leading-none tabular-nums">
                        {priceText}
                      </p>
                      <p className="text-sm text-[var(--text-muted)]">
                        {unitsLabel(pack.units)}
                        {each !== null && (
                          <>
                            {" · "}
                            <span data-testid="precio-unidad" className="font-semibold text-[var(--ink)]">
                              {formatPrice(each)}
                            </span>{" "}
                            por unidad
                          </>
                        )}
                      </p>
                    </div>
                  ) : (
                    <p className="text-base text-[var(--text-muted)]">{content.quoteText}</p>
                  )}
                </div>
              {promoActive && !isRecommended && <div className="mt-2"><Tag tone="red">OFERTA · diciembre y enero</Tag></div>}
              {pack && <ConnectPerks className="mt-4" />}
              {pack && <p className="mt-3 text-sm font-semibold text-[var(--ink)]">Medida: {SIGN_SIZE}</p>}
              {promoActive && <PromoCountdown />}
              {isRecommended && recommendation.reason && (
                <p className="mt-4 text-[15px] leading-relaxed text-[var(--text-muted)]">{recommendation.reason}</p>
              )}
            </div>

            {offeredVariants.length > 1 && (
              <fieldset className="mt-6">
                <legend className="text-sm font-semibold text-[var(--ink)]">Diseño de los carteles</legend>
                <div className="mt-2 grid grid-cols-2 gap-1 rounded-2xl bg-[var(--gray-100)] p-1">
                  {offeredVariants.map((v) => (
                    <label
                      key={v.id}
                      className={`cursor-pointer rounded-xl px-3 py-2.5 text-center text-[15px] font-semibold transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[var(--accent)]/25 ${
                        selection.variant === v.id ? "bg-white text-[var(--accent-hover)] shadow-sm" : "text-[var(--text-muted)]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="diseno"
                        className="sr-only"
                        checked={selection.variant === v.id}
                        onChange={() => onSelect({ ...selection, variant: v.id })}
                      />
                      {v.label}
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  {selection.variant === "personalizado" ? content.customText : content.genericText}
                </p>
              </fieldset>
            )}

            {analysis.highlights.length > 0 && (
              <ul className="mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-3">
                {analysis.highlights.map((f) => {
                  const included = isIncluded(f, pack)
                  return (
                    <li key={f.id} className="flex items-center gap-2.5 text-[15px] text-[var(--ink)]">
                      <span
                        className={`flex w-6 h-6 shrink-0 items-center justify-center rounded-full ${
                          included ? "bg-[var(--accent-soft-strong)] text-[var(--accent)]" : "bg-[var(--gray-100)] text-[var(--gray-600)]"
                        }`}
                      >
                        {included ? <Check className="w-3.5 h-3.5" strokeWidth={3} aria-hidden /> : <Plus className="w-3.5 h-3.5" aria-hidden />}
                      </span>
                      <span>
                        {f.label}
                        {!included && <span className="block text-xs text-[var(--text-muted)]">Se cotiza aparte</span>}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}

            {whatsappButton("mt-7 w-full !hidden lg:!inline-flex")}
          </div>
        </div>
      </section>

      {/* Alternatives */}
      <section className="container mx-auto max-w-6xl px-5 mt-12 sm:mt-20">
        <h2 id="otros-packs" className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
          {fill(content.packsTitle, names)}
        </h2>
        <div role="radiogroup" aria-labelledby="otros-packs" className="mt-5 grid sm:grid-cols-3 gap-3 sm:gap-4">
          {options.map(({ pack: p, role }) => {
            const selected = p.id === pack?.id
            const price = unitPrice(p)
            const promo = p.price !== null && isPromoOn()
            return (
              <label key={p.id} data-testid={`pack-${p.units}`} className={optionCard(selected, role === "recommended")}>
                <input
                  type="radio"
                  name="pack"
                  className="sr-only"
                  checked={selected}
                  onChange={() => onSelect({ ...selection, units: p.units })}
                />
                <span className="flex items-start justify-between gap-2">
                  {recommended ? <Tag tone={role === "recommended" ? "blue" : "gray"}>{roleLabels[role]}</Tag> : <span />}
                  <Mark selected={selected} />
                </span>
                <span className="mt-4 text-[15px] font-semibold text-[var(--ink)]">{unitsLabel(p.units)}</span>
                {promo && p.price !== null && (
                  <span className="text-sm font-semibold text-red-600 line-through decoration-red-600 decoration-2 tabular-nums">{formatPrice(priceBefore(p.price))}</span>
                )}
                <span className="font-display text-[28px] font-bold text-[var(--ink)] tabular-nums">
                  {p.price === null ? "A cotizar" : formatPrice(p.price)}
                </span>
                {promo && <span className="self-start"><Tag tone="red">OFERTA · diciembre y enero</Tag></span>}
                {price !== null && <span className="text-sm text-[var(--text-muted)]">{formatPrice(price)} por unidad</span>}
                <span className="text-xs text-[var(--text-muted)]">{SIGN_SIZE}</span>
                <span className="mt-3 text-sm text-[var(--text-muted)]">{coverage(p.units, tables)}</span>
              </label>
            )
          })}
          <label
            data-testid="pack-cotizacion"
            className={`${optionCard(quoteSelected, recommendation.quote)} ${options.length >= 3 ? "sm:col-span-3" : ""}`}
          >
            <input
              type="radio"
              name="pack"
              className="sr-only"
              checked={quoteSelected}
              onChange={() => onSelect({ ...selection, units: null })}
            />
            <span className="flex items-start justify-between gap-2 text-[15px] font-semibold text-[var(--ink)]">
              {content.quoteTitle}
              <Mark selected={quoteSelected} />
            </span>
            <span className="mt-1 text-sm text-[var(--text-muted)]">{content.quoteText}</span>
          </label>
        </div>
      </section>

      {/* Benefits */}
      <section className="container mx-auto max-w-6xl px-5 mt-12 sm:mt-20">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">{fill(content.benefitsTitle, names)}</h2>
        {content.resultImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={content.resultImage} alt="" loading="lazy" className="mt-5 w-full max-h-[380px] rounded-3xl object-cover" />
        )}
        <ul className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7 sm:gap-y-9">
          {modules.map((f) => {
            const need = needIds.has(f.id)
            const owned = ownedIds.has(f.id)
            return (
              <li key={f.id} className="flex gap-4">
                <span
                  className={`flex w-12 h-12 shrink-0 items-center justify-center rounded-2xl ${
                    need ? "bg-[var(--accent)] text-white" : "bg-[var(--sky-soft)] text-[var(--accent)]"
                  }`}
                >
                  <ConnectIcon name={f.icon} className="w-6 h-6" />
                </span>
                <div>
                  <h3 className="font-semibold text-[var(--ink)]">{f.label}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-[var(--text-muted)]">{owned ? f.ownedText : f.description}</p>
                  {need && f.reason && <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--ink)]">{f.reason}</p>}
                  <p className="mt-2 flex flex-wrap gap-1.5 empty:hidden">
                    {owned && <Tag tone="green">Ya lo tenés</Tag>}
                    {!owned && !isIncluded(f, pack) && <Tag tone="gray">Se cotiza aparte</Tag>}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
        <div className="mt-12 hidden lg:flex justify-center">{whatsappButton("px-10")}</div>
      </section>

      {/* Mobile: the proposal is always one tap away. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-light)] bg-white px-4 pt-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
        <p className="mb-2 flex items-baseline justify-between gap-3 text-sm text-[var(--text-muted)]">
          <span>{pack ? `${unitsLabel(pack.units)} · ${selection.variant === "personalizado" ? "Personalizado" : "Genérico"}` : "Tu propuesta"}</span>
          <strong className="text-base text-[var(--ink)] tabular-nums">{priceText}</strong>
        </p>
        {pack && <p className="-mt-1 mb-2 text-xs font-semibold text-emerald-700">Envío gratis · Abonás en la puerta</p>}
        {whatsappButton("w-full !py-3.5 !px-4")}
      </div>
    </div>
  )
}
