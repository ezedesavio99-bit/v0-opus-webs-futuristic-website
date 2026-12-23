// Pure recommendation logic, shared by the landing and the server (which is the authority on prices).
import { formatPrice } from "../opus-nfc/pricing"
import type { Answers, ConnectConfig, Feature, Pack, Question, Selection, TableRule, Variant } from "./schema"

export type Analysis = {
  business: { id: string; label: string; noun: string }
  /** count null = not answered. text reads well before "mesas" ("30", "21 a 30", "más de 50"). */
  tables: { count: number | null; exact: boolean; text: string }
  summary: { id: string; label: string; value: string }[]
  /** What we suggest adding, most relevant first. */
  highlights: Feature[]
  /** Suggestions backed by an explicit answer. */
  needs: Feature[]
  /** What the business already has. */
  owned: Feature[]
}

export type PackRole = "recommended" | "lower" | "higher"
export type Recommendation = {
  rule: TableRule | null
  /** null = no configured pack matches: custom quote. */
  recommended: Pack | null
  options: { pack: Pack; role: PackRole }[]
  quote: boolean
  reason: string
}

export const activeOptions = (q: Question) => q.options.filter((o) => o.active)

/** Active questions grouped by screen. */
export function toScreens(questions: Question[]) {
  const screens: Question[][] = []
  for (const q of questions) {
    if (!q.active) continue
    if (q.withPrevious && screens.length) screens[screens.length - 1].push(q)
    else screens.push([q])
  }
  return screens
}

export function isAnswered(q: Question, answers: Answers) {
  const answer = answers[q.id]
  return !!answer && (answer.options.length > 0 || answer.exact !== undefined)
}

/** Keeps only what the current questionnaire allows. */
export function keepValid(questions: Question[], raw: Answers): Answers {
  const result: Answers = {}
  for (const q of questions) {
    const given = raw[q.id]
    if (!q.active || !given) continue
    if (given.exact !== undefined && q.allowExact) {
      result[q.id] = { options: [], exact: given.exact }
      continue
    }
    let chosen = activeOptions(q).filter((o) => given.options.includes(o.id))
    const exclusive = chosen.find((o) => o.exclusive)
    if (exclusive) chosen = [exclusive]
    if (q.type === "single") chosen = chosen.slice(0, 1)
    if (chosen.length) result[q.id] = { options: chosen.map((o) => o.id) }
  }
  return result
}

export const isComplete = (questions: Question[], answers: Answers) =>
  questions.every((q) => !q.active || !q.required || isAnswered(q, answers))

export function fill(template: string, values: Record<string, string | number>) {
  return template
    .replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match))
    .replace(/(^|\s)1 (mesa|cartel)(?:es|s)\b/g, (_m, space, word) => `${space}1 ${word}`)
}

export function analyze(config: ConnectConfig, answers: Answers): Analysis {
  const has = new Set<string>()
  const needs = new Set<string>()
  const wants = new Set<string>()
  const summary: Analysis["summary"] = []
  let business = { id: "", label: "", noun: "tu negocio" }
  let tables: Analysis["tables"] = { count: null, exact: false, text: "" }

  for (const q of config.questions) {
    const answer = answers[q.id]
    if (!q.active || !answer) continue
    const chosen = activeOptions(q).filter((o) => answer.options.includes(o.id))
    for (const o of chosen) {
      o.has.forEach((f) => has.add(f))
      o.needs.forEach((f) => needs.add(f))
      o.wants.forEach((f) => wants.add(f))
    }
    const value = answer.exact !== undefined ? String(answer.exact) : chosen.map((o) => o.label).join(", ")
    if (!value) continue
    if (q.role === "business") business = { id: chosen[0].id, label: value, noun: chosen[0].noun || "tu negocio" }
    if (q.role === "tables") {
      tables =
        answer.exact !== undefined
          ? { count: answer.exact, exact: true, text: value }
          : { count: chosen[0].tables, exact: false, text: value.replace(/\s*mesas?$/i, "").toLowerCase() }
    }
    summary.push({ id: q.id, label: q.summary, value })
  }

  const offered = config.features.filter((f) => f.availability !== "hidden")
  // 0 = asked for it · 1 = their current setup suggests it · 2 = general suggestion
  const tier = (f: Feature) => (wants.has(f.id) ? 0 : needs.has(f.id) ? 1 : 2)
  const suggested = offered
    .filter((f) => !has.has(f.id) && (tier(f) < 2 || f.byDefault))
    .sort((a, b) => tier(a) - tier(b))

  return {
    business,
    tables,
    summary,
    highlights: suggested.slice(0, config.rules.maxHighlights),
    needs: suggested.filter((f) => tier(f) < 2),
    owned: offered.filter((f) => has.has(f.id)),
  }
}

/** Packs that can be ordered now, smallest first. */
export const packsOf = (packs: Pack[], variant: Variant) =>
  packs.filter((p) => p.active && p.available && p.variant === variant).sort((a, b) => a.units - b.units)

export function recommend(config: ConnectConfig, tables: Analysis["tables"], variant: Variant): Recommendation {
  const { count } = tables
  const rule =
    count === null ? null : (config.rules.tables.find((r) => count >= r.min && (r.max === null || count <= r.max)) ?? null)
  const packs = packsOf(config.packs, variant)
  if (!rule) {
    return { rule, recommended: null, options: packs.slice(0, 3).map((pack) => ({ pack, role: "higher" })), quote: true, reason: "" }
  }

  // Only the pack set by the rule can be called "recommended": no silent substitutes.
  const recommended = packs.find((p) => p.units === rule.units) ?? null
  const lower = rule.lowerUnits
    ? packs.find((p) => p.units === rule.lowerUnits)
    : packs.filter((p) => p.units < rule.units).at(-1)
  const higher = rule.higherUnits
    ? packs.find((p) => p.units === rule.higherUnits)
    : packs.find((p) => p.units > rule.units)

  const options: Recommendation["options"] = []
  for (const pack of new Set([lower, recommended, higher])) {
    if (!pack) continue
    options.push({ pack, role: pack === recommended ? "recommended" : pack.units < rule.units ? "lower" : "higher" })
  }
  return {
    rule,
    recommended,
    options: options.sort((a, b) => a.pack.units - b.pack.units),
    quote: !recommended || rule.quote,
    reason: recommended ? fill(rule.reason, { mesas: tables.text, unidades: rule.units }) : "",
  }
}

/** Pack for a selection, or null when it must be quoted. */
export const resolvePack = (packs: Pack[], s: Selection) =>
  s.units === null ? null : (packsOf(packs, s.variant).find((p) => p.units === s.units) ?? null)

export const unitPrice = (pack: Pack) => (pack.price === null ? null : Math.round(pack.price / pack.units))

const signs = (units: number, variant: Variant) => {
  const kind = variant === "personalizado" ? "personalizado" : "genérico"
  return units === 1 ? `1 cartel ${kind}` : `${units} carteles ${kind}s`
}

export function buildMessage(
  config: ConnectConfig,
  analysis: Analysis,
  recommendation: Recommendation,
  selection: Selection,
  promo?: { before: number; size: string },
) {
  const pack = resolvePack(config.packs, selection)
  const asksBookings = config.questions.some((q) => q.active && activeOptions(q).some((o) => o.has.includes("reservas")))
  const offersBookings = config.features.some((f) => f.id === "reservas" && f.availability !== "hidden")
  const needs = analysis.needs.length ? analysis.needs : analysis.highlights.slice(0, 1)

  const rows = analysis.summary.map((s) => `${s.label}: ${s.value}.`)
  if (asksBookings && offersBookings) {
    rows.push(`Sistema de reservas online: ${analysis.owned.some((f) => f.id === "reservas") ? "Sí" : "No"}.`)
  }
  if (needs.length) rows.push(`Necesidades: ${needs.map((f) => f.label).join(", ")}.`)

  const proposal: string[] = []
  if (pack) {
    const isRecommended = pack.units === recommendation.recommended?.units
    proposal.push(`${isRecommended ? "Pack recomendado" : "Pack elegido"}: ${signs(pack.units, pack.variant)}.`)
    if (pack.price === null) proposal.push("Precio: a cotizar.")
    else if (promo) {
      proposal.push(`Precio promo diciembre y enero: ${formatPrice(pack.price)} (antes ${formatPrice(promo.before)}).`)
      proposal.push(`Medida: ${promo.size}.`)
    } else proposal.push(`Precio: ${formatPrice(pack.price)}.`)
  } else {
    const kind = selection.variant === "personalizado" ? "personalizados" : "genéricos"
    proposal.push(`Quiero una cotización personalizada de carteles ${kind}.`)
  }

  const { whatsappIntro, whatsappClosing } = config.content
  return [whatsappIntro, "", "Estos son los datos de mi negocio:", "", ...rows, "", ...proposal, "", whatsappClosing]
    .join("\n")
    .trim()
}
