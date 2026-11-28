"use client"

import { motion } from "framer-motion"
import { Layers, MousePointerClick, RefreshCw, Route, Sparkles, Star, Zap, Nfc } from "lucide-react"
import { cardActions } from "./nfc-digital-card"
import { Reveal, SectionHeading } from "./nfc-visuals"

const benefits = [
  { icon: MousePointerClick, title: "Menos fricción", text: "La información de tu local a un toque." },
  { icon: Sparkles, title: "Experiencia moderna", text: "Tu marca presente en cada mesa." },
  { icon: RefreshCw, title: "Carta actualizada", text: "Los cambios se ven sin reimprimir." },
  { icon: Zap, title: "Acceso rápido", text: "Tus canales principales, siempre cerca." },
  { icon: Route, title: "Más orden", text: "Una experiencia clara para cada cliente." },
  { icon: Star, title: "Pedir reseñas", text: "Más fácil de solicitar, en el momento justo." },
  { icon: Layers, title: "Todo centralizado", text: "Los accesos digitales en un solo lugar." },
]

// Node positions on a 400x320 canvas, matching the six card actions.
const nodes = [
  [70, 50],
  [330, 50],
  [40, 160],
  [360, 160],
  [70, 270],
  [330, 270],
] as const

const flows = [
  { title: "Sin Opus NFC", steps: ["Pedir la clave", "Buscar la red", "Escribir la contraseña", "Conectarse"] },
  { title: "Con Opus NFC", steps: ["Acercar o escanear", "Conectarse"] },
]

export function NfcBenefits() {
  return (
    <section id="beneficios" className="relative py-16 md:py-28 bg-white">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Tecnología para tu restaurante"
          title="Más comodidad para tus clientes. Más herramientas para tu negocio."
        />

        <div className="mt-10 md:mt-16 grid lg:grid-cols-2 gap-4 md:gap-6 max-w-5xl mx-auto">
          {/* Centralisation diagram */}
          <Reveal className="rounded-3xl p-5 md:p-8 text-white overflow-hidden" delay={0.05}>
            <div className="-m-5 md:-m-8 p-5 md:p-8 h-[calc(100%+2.5rem)] md:h-[calc(100%+4rem)] bg-[var(--ink)]">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--lilac)" }}>
                Un punto de acceso, todos tus canales
              </p>
              <svg viewBox="0 0 400 320" className="mt-3 w-full" role="img" aria-label="Carta, Wi-Fi, reseñas, reservas, WhatsApp e Instagram conectados en Opus NFC">
                {nodes.map(([x, y], i) => (
                  <g key={cardActions[i].id}>
                    <line x1="200" y1="160" x2={x} y2={y} stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
                    <motion.line
                      x1={x}
                      y1={y}
                      x2="200"
                      y2="160"
                      stroke="#c4a1ef"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray="10 200"
                      initial={{ strokeDashoffset: 10 }}
                      whileInView={{ strokeDashoffset: -200 }}
                      transition={{ duration: 2.4, delay: i * 0.35, repeat: Infinity, ease: "linear" }}
                    />
                  </g>
                ))}
                <circle cx="200" cy="160" r="46" fill="#7f3fbf" opacity="0.25" />
                <circle cx="200" cy="160" r="34" fill="#7f3fbf" />
                <Nfc x="182" y="142" width="36" height="36" color="#fff" />
                {nodes.map(([x, y], i) => {
                  const action = cardActions[i]
                  return (
                    <g key={action.label}>
                      <circle cx={x} cy={y} r="24" fill="#1c1925" stroke="rgba(255,255,255,0.14)" />
                      <action.icon x={x - 11} y={y - 11} width="22" height="22" color="#fff" />
                      <text x={x} y={y + 40} textAnchor="middle" fontSize="12" fill="#c9c6d1">
                        {action.label}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
          </Reveal>

          {/* Illustrative comparison of steps */}
          <Reveal delay={0.15} className="rounded-3xl p-5 md:p-8 bg-[var(--surface)] border border-[var(--border-light)] flex flex-col">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">Conectarse al Wi-Fi</p>
              <span className="rounded-full border border-[var(--border-light-strong)] px-2.5 py-1 text-[10px] font-semibold text-[var(--text-muted)]">
                Gráfico ilustrativo
              </span>
            </div>
            <div className="mt-6 space-y-8 flex-1 flex flex-col justify-center">
              {flows.map((flow, f) => (
                <div key={flow.title}>
                  <p className="font-display font-bold text-[var(--ink)]">{flow.title}</p>
                  <ol className="mt-3 grid grid-cols-4 gap-1.5">
                    {flow.steps.map((step, i) => (
                      <li key={step}>
                        <div className="h-2.5 rounded-full bg-[var(--gray-200)] overflow-hidden">
                          <motion.div
                            className="h-full origin-left rounded-full"
                            style={{ background: f ? "var(--accent)" : "var(--gray-400)" }}
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.3 + i * 0.35 }}
                          />
                        </div>
                        <p className="mt-2 text-[11px] md:text-xs leading-snug text-[var(--text-muted)]">{step}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[11px] text-[var(--text-muted)]">
              Ejemplo de recorrido. Los pasos reales dependen de cada celular.
            </p>
          </Reveal>
        </div>

        <ul className="mt-4 md:mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 max-w-5xl mx-auto">
          {benefits.map((b, i) => (
            <li key={b.title} className={i === benefits.length - 1 ? "col-span-2" : ""}>
              <Reveal delay={(i % 4) * 0.06} className="h-full">
                <div className="h-full rounded-2xl card-light p-4 hover:border-[var(--accent)]/30 transition-colors">
                  <b.icon className="w-5 h-5 text-[var(--accent)]" />
                  <h3 className="mt-3 font-display font-semibold text-sm text-[var(--ink)]">{b.title}</h3>
                  <p className="mt-1 text-xs md:text-sm text-[var(--text-muted)] leading-relaxed">{b.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
