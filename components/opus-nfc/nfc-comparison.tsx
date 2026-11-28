"use client"

import { motion } from "framer-motion"
import { Check, X } from "lucide-react"
import { SectionHeading } from "./nfc-visuals"

const traditional = [
  "Carta impresa que hay que reimprimir para cambiar precios",
  "Clientes que tienen que pedir la clave del Wi-Fi",
  "Links difíciles de encontrar",
  "Accesos separados",
  "Más cantidad de pasos",
]

const connected = [
  "Carta digital actualizable",
  "Acceso sencillo al Wi-Fi",
  "Reseñas directas",
  "Reservas y WhatsApp",
  "Una experiencia centralizada",
  "Acceso desde NFC o QR",
]

function List({ items, positive }: { items: string[]; positive: boolean }) {
  return (
    <ul className="mt-4 md:mt-6 space-y-3 md:space-y-4">
      {items.map((t, i) => (
        <motion.li
          key={t}
          initial={{ opacity: 0, x: positive ? 12 : -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: (positive ? 0.4 : 0.1) + i * 0.08 }}
          className="flex items-start gap-3"
        >
          <span
            className={`mt-0.5 w-6 h-6 shrink-0 rounded-full flex items-center justify-center ${
              positive ? "bg-[var(--accent)]" : "bg-red-50 border border-red-100"
            }`}
          >
            {positive ? (
              <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
            ) : (
              <X className="w-3.5 h-3.5 text-red-500" />
            )}
          </span>
          <span className={`text-sm md:text-base leading-snug ${positive ? "text-white/90" : "text-[var(--text-muted)]"}`}>{t}</span>
        </motion.li>
      ))}
    </ul>
  )
}

export function NfcComparison() {
  return (
    <section id="comparacion" className="relative py-16 md:py-28 bg-white">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Comparación"
          title={
            <>
              De una carta tradicional a una <span className="text-[var(--accent)]">experiencia conectada.</span>
            </>
          }
        />

        <div className="mt-10 md:mt-16 grid md:grid-cols-2 gap-4 md:gap-6 max-w-5xl mx-auto items-stretch">
          <div className="rounded-3xl p-6 md:p-8 bg-[var(--surface)] border border-[var(--border-light)]">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--gray-500)]">Experiencia tradicional</h3>
            <List items={traditional} positive={false} />
          </div>
          <div
            className="relative rounded-3xl p-6 md:p-8 overflow-hidden"
            style={{ background: "var(--ink)", boxShadow: "0 30px 60px -25px var(--glow)" }}
          >
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl" style={{ background: "var(--glow)" }} />
            <div className="relative">
              <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--lilac)" }}>
                Con Opus NFC
              </h3>
              <List items={connected} positive />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
