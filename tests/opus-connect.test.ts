// Run with: npm test
import assert from "node:assert/strict"
import { test } from "node:test"
import { defaultConfig as config } from "../lib/opus-connect/defaults"
import { analyze, buildMessage, isComplete, keepValid, recommend, resolvePack, unitPrice } from "../lib/opus-connect/engine"
import { sectionNames, sectionSchemas, type Answers, type ConnectConfig, type Variant } from "../lib/opus-connect/schema"

const answersFor = (o: {
  negocio?: string
  mesas: string | number
  carta: string
  web?: string
  tools?: string[]
  goals?: string[]
}): Answers => ({
  negocio: { options: [o.negocio ?? "restaurante"] },
  mesas: typeof o.mesas === "number" ? { options: [], exact: o.mesas } : { options: [o.mesas] },
  carta: { options: [o.carta] },
  web: { options: [o.web ?? "no"] },
  herramientas: { options: o.tools ?? ["ninguna"] },
  mejoras: { options: o.goals ?? ["experiencia"] },
})
const run = (answers: Answers, c: ConnectConfig = config, variant: Variant = "personalizado") => {
  const analysis = analyze(c, answers)
  return { analysis, rec: recommend(c, analysis.tables, variant) }
}
const units = (r: ReturnType<typeof run>) => r.rec.options.map((o) => o.pack.units)
const ids = (list: { id: string }[]) => list.map((f) => f.id)

test("default config passes its own validation", () => {
  for (const name of sectionNames) assert.ok(sectionSchemas[name].safeParse(config[name]).success, name)
})

test("official prices", () => {
  const price = (v: Variant, u: number) => resolvePack(config.packs, { units: u, variant: v })?.price
  const sizes = [1, 5, 10, 20, 50]
  assert.deepEqual(sizes.map((u) => price("personalizado", u)), [35000, 150000, 250000, 400000, 750000])
  assert.deepEqual(sizes.map((u) => price("generico", u)), [31500, 135000, 225000, 360000, 675000])
  assert.equal(unitPrice(resolvePack(config.packs, { units: 20, variant: "personalizado" })!), 20000)
  assert.equal(resolvePack(config.packs, { units: 30, variant: "personalizado" }), null)
})

test("restaurant with 5 tables", () => {
  const r = run(answersFor({ mesas: 5, carta: "impresa" }))
  assert.equal(r.rec.recommended?.units, 5)
  assert.deepEqual(units(r), [1, 5, 10])
})

test("coffee shop with 10 tables, no digital menu and no website", () => {
  const r = run(answersFor({ negocio: "cafeteria", mesas: "m6-10", carta: "ninguna" }))
  assert.equal(r.rec.recommended?.units, 10)
  assert.deepEqual(units(r), [5, 10, 20])
  assert.equal(r.analysis.business.noun, "tu cafetería")
})

test("restaurant with 30 tables, PDF menu and no online bookings", () => {
  const r = run(answersFor({ mesas: 30, carta: "pdf", goals: ["digitalizar-carta", "automatizar-reservas"] }))
  assert.equal(r.rec.recommended?.units, 20)
  assert.equal(r.rec.quote, true)
  assert.deepEqual(units(r), [10, 20, 50])
  assert.deepEqual(ids(r.analysis.highlights).slice(0, 2), ["carta", "reservas"])

  const lines = buildMessage(config, r.analysis, r.rec, { units: 20, variant: "personalizado" }).split("\n")
  for (const line of [
    "Tipo de negocio: Restaurante.",
    "Cantidad de mesas: 30.",
    "Carta actual: Archivo PDF.",
    "Página web: No.",
    "Sistema de reservas online: No.",
    "Pack recomendado: 20 carteles personalizados.",
    "Precio: $400.000.",
  ]) {
    assert.ok(lines.includes(line), line)
  }
  assert.match(
    buildMessage(config, r.analysis, r.rec, { units: 50, variant: "generico" }),
    /Pack elegido: 50 carteles genéricos\.\nPrecio: \$675\.000\./,
  )
  const quote = buildMessage(config, r.analysis, r.rec, { units: null, variant: "generico" })
  assert.match(quote, /cotización personalizada de carteles genéricos/)
  assert.doesNotMatch(quote, /\$/)
})

test("50 tables with everything in place: nothing they own is suggested", () => {
  const r = run(
    answersFor({
      mesas: 50,
      carta: "sistema",
      web: "si",
      tools: ["reservas-online", "resenas-google", "admin-carta", "wifi-clientes", "redes-activas"],
      goals: ["digitalizar-carta", "experiencia"],
    }),
  )
  assert.equal(r.rec.recommended?.units, 50)
  assert.deepEqual(units(r), [20, 50])
  for (const id of ["carta", "reservas", "resenas", "panel"]) {
    assert.ok(ids(r.analysis.owned).includes(id), id)
    assert.ok(!ids(r.analysis.highlights).includes(id), id)
    assert.ok(!ids(r.analysis.needs).includes(id), id)
  }
  assert.equal(r.analysis.highlights[0].id, "centralizar")
})

test("more than 50 tables: pack of 50 plus quote", () => {
  for (const mesas of ["m51", 120]) {
    const r = run(answersFor({ mesas, carta: "pdf" }))
    assert.equal(r.rec.recommended?.units, 50)
    assert.equal(r.rec.quote, true)
  }
  assert.match(run(answersFor({ mesas: "m51", carta: "pdf" })).rec.reason, /^Para más de 50 mesas/)
  assert.match(run(answersFor({ mesas: 1, carta: "pdf" })).rec.reason, /^Con 1 mesa, 5 carteles/)
})

test("every table count gets the configured pack, in both variants", () => {
  for (let n = 1; n <= 200; n++) {
    const expected = n <= 5 ? 5 : n <= 10 ? 10 : n <= 30 ? 20 : 50
    for (const v of ["personalizado", "generico"] as const) {
      const { recommended } = run(answersFor({ mesas: n, carta: "pdf" }), config, v).rec
      assert.equal(recommended?.units, expected)
      assert.equal(recommended?.variant, v)
    }
  }
})

test("each option on its own produces a valid result", () => {
  const base = answersFor({ mesas: "m6-10", carta: "pdf" })
  for (const q of config.questions) {
    for (const o of q.options) {
      const answers = { ...base, [q.id]: { options: [o.id] } }
      const r = run(answers)
      assert.ok(r.rec.recommended, `${q.id}/${o.id}`)
      assert.ok(r.analysis.highlights.length > 0)
      for (const f of o.has) assert.ok(!ids(r.analysis.highlights).includes(f))
    }
  }
})

test("a disabled recommended pack is never replaced silently", () => {
  for (const change of [{ active: false }, { available: false }]) {
    const c = { ...config, packs: config.packs.map((p) => (p.id === "personalizado-20" ? { ...p, ...change } : p)) }
    const r = run(answersFor({ mesas: 20, carta: "pdf" }), c)
    assert.equal(r.rec.recommended, null)
    assert.equal(r.rec.quote, true)
    assert.ok(r.rec.options.every((o) => o.role !== "recommended"))
    assert.deepEqual(units(r), [10, 50])
  }
})

test("answers are cleaned: unknown data, exclusivity and required questions", () => {
  const ok = answersFor({ mesas: "m6-10", carta: "pdf", tools: ["wifi-clientes", "ninguna", "inventada"] })
  const clean = keepValid(config.questions, { ...ok, hack: { options: ["x"] } })
  assert.deepEqual(clean.herramientas.options, ["ninguna"])
  assert.ok(!("hack" in clean))
  assert.ok(isComplete(config.questions, clean))
  assert.ok(!isComplete(config.questions, keepValid(config.questions, { ...ok, carta: { options: ["inventada"] } })))
  // A number is only accepted where the question allows it.
  assert.ok(!("carta" in keepValid(config.questions, { ...ok, carta: { options: [], exact: 4 } })))
})

test("validation rejects broken configuration", () => {
  const [first, ...rest] = config.packs
  assert.ok(!sectionSchemas.packs.safeParse([{ ...first, price: -1 }, ...rest]).success)
  assert.ok(!sectionSchemas.packs.safeParse([...config.packs, { ...first, id: "dup" }]).success)
  assert.ok(!sectionSchemas.content.safeParse({ ...config.content, videoUrl: "javascript:alert(1)" }).success)
})

test("promo message shows the promo price, the previous price and the size", () => {
  const r = run(answersFor({ mesas: 30, carta: "pdf", goals: ["digitalizar-carta"] }))
  const msg = buildMessage(config, r.analysis, r.rec, { units: 20, variant: "personalizado" }, { before: 560000, size: "10 x 6 cm · Acrílico" })
  assert.match(msg, /Precio promo diciembre y enero: \$400\.000 \(antes \$560\.000\)\./)
  assert.match(msg, /Medida: 10 x 6 cm · Acrílico\./)
})
