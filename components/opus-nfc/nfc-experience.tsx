"use client"

import type React from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import { ArrowLeft, Check, Copy, Home, Instagram, Send, Users } from "lucide-react"
import { Dish, type DishKind } from "./nfc-dishes"
import { DigitalCard, cardActions, type CardAction } from "./nfc-digital-card"
import { Phone, QrArt, Reveal, ReviewScreen, SectionHeading } from "./nfc-visuals"

type Screen = CardAction | "home"

const descriptions: Record<Screen, { title: string; text: string }> = {
  home: {
    title: "La Digital Card de tu restaurante",
    text: "Es lo primero que ve tu cliente al acercar el celular o escanear el QR. Tocá cualquier botón del teléfono para probarlo.",
  },
  carta: { title: "Carta digital", text: "Platos con foto, categoría y precio, siempre en su versión vigente." },
  wifi: { title: "Wi-Fi sin preguntar la clave", text: "Red y contraseña a la vista, con QR de conexión." },
  resenas: { title: "Reseñas de Google", text: "El cliente llega directo al lugar donde puede dejar su opinión." },
  reservas: { title: "Reservas", text: "Acceso al sistema de reservas de tu restaurante, desde la misma mesa." },
  whatsapp: { title: "WhatsApp", text: "Una conversación con tu local ya iniciada, con mensaje predeterminado." },
  instagram: { title: "Instagram", text: "Tu perfil a un toque, mientras la experiencia todavía está fresca." },
}

function Shell({ title, color, onBack, children }: { title: string; color: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      <div className="pt-9 pb-3 px-3 flex items-center gap-2" style={{ background: color }}>
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver a la Digital Card"
          className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className="text-white text-sm font-semibold">{title}</span>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto nfc-scroll p-3">{children}</div>
    </div>
  )
}

const sampleDishes: { dish: DishKind; name: string; price: string }[] = [
  { dish: "pizza", name: "Pizza margherita", price: "$9.800" },
  { dish: "burger", name: "Hamburguesa clásica", price: "$11.200" },
  { dish: "salad", name: "Ensalada fresca", price: "$7.400" },
  { dish: "dessert", name: "Cheesecake", price: "$5.600" },
]

function MenuScreen() {
  return (
    <div className="space-y-2">
      {sampleDishes.map((d) => (
        <div key={d.name} className="flex items-center gap-2.5 rounded-xl border border-[var(--border-light)] p-2">
          <Dish kind={d.dish} className="w-14 h-14 rounded-lg shrink-0" />
          <div>
            <p className="text-[11px] font-semibold text-[var(--ink)] leading-tight">{d.name}</p>
            <p className="text-[11px] font-bold" style={{ color: "var(--accent)" }}>
              {d.price}
            </p>
          </div>
        </div>
      ))}
      <p className="text-center text-[9px] text-[var(--text-muted)]">Precios de ejemplo</p>
    </div>
  )
}

function WifiScreen() {
  const [copied, setCopied] = useState(false)
  return (
    <div className="text-center">
      <QrArt className="mx-auto w-32 mt-2" />
      <p className="mt-2 text-[10px] text-[var(--text-muted)]">Escaneá para conectarte</p>
      <dl className="mt-3 text-left rounded-xl bg-[var(--gray-100)] p-3 space-y-2">
        <div>
          <dt className="text-[9px] uppercase text-[var(--text-muted)]">Red</dt>
          <dd className="text-xs font-semibold text-[var(--ink)]">TuRestaurante_Clientes</dd>
        </div>
        <div>
          <dt className="text-[9px] uppercase text-[var(--text-muted)]">Contraseña</dt>
          <dd className="text-xs font-semibold text-[var(--ink)]">••••••••••</dd>
        </div>
      </dl>
      <button
        type="button"
        onClick={() => setCopied(true)}
        className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-[11px] font-semibold text-white bg-[#0284c7]"
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? "Contraseña copiada (demo)" : "Copiar contraseña"}
      </button>
    </div>
  )
}

function Choice({ label, options }: { label: React.ReactNode; options: string[] }) {
  const [selected, setSelected] = useState(options[1] ?? options[0])
  return (
    <fieldset>
      <legend className="text-[10px] font-semibold text-[var(--ink)] mb-1 flex items-center gap-1">{label}</legend>
      <div className="flex gap-1.5">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={selected === o}
            onClick={() => setSelected(o)}
            className={`flex-1 rounded-lg border py-1.5 text-[10px] font-semibold ${
              selected === o
                ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                : "border-[var(--border-light-strong)] text-[var(--ink)]"
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function BookingScreen() {
  const [done, setDone] = useState(false)
  return (
    <div className="space-y-3 pt-1">
      <Choice label="Día" options={["Hoy", "Mañana", "Sábado"]} />
      <Choice label="Horario" options={["20:00", "21:00", "22:00"]} />
      <Choice
        label={
          <>
            <Users className="w-3 h-3" /> Personas
          </>
        }
        options={["2", "4", "6"]}
      />
      <button
        type="button"
        onClick={() => setDone(true)}
        className="w-full rounded-full py-2 text-[11px] font-semibold text-white bg-[var(--accent)]"
      >
        Solicitar reserva
      </button>
      {done && <p className="text-center text-[10px] font-semibold text-[#15803d]">Solicitud de ejemplo registrada ✓</p>}
    </div>
  )
}

function ChatScreen() {
  const [sent, setSent] = useState(false)
  return (
    <div className="h-full flex flex-col">
      <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[var(--gray-100)] px-3 py-2 text-[11px] text-[var(--ink)]">
        ¡Hola! ¿En qué te podemos ayudar?
      </div>
      {sent && (
        <div className="mt-2 ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#dcf8c6] px-3 py-2 text-[11px] text-[var(--ink)]">
          Hola, quería hacer una consulta
        </div>
      )}
      <div className="mt-auto flex items-center gap-2">
        <div className="flex-1 rounded-full bg-[var(--gray-100)] px-3 py-2 text-[10px] text-[var(--text-muted)] truncate">
          {sent ? "Escribí un mensaje" : "Hola, quería hacer una consulta"}
        </div>
        <button
          type="button"
          aria-label="Enviar mensaje de ejemplo"
          onClick={() => setSent(true)}
          className="w-9 h-9 rounded-full bg-[#16a34a] flex items-center justify-center"
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  )
}

function InstagramScreen() {
  const [following, setFollowing] = useState(false)
  const grid: DishKind[] = ["pizza", "cocktail", "dessert", "coffee", "grill", "salad", "burger", "beer", "sushi"]
  return (
    <>
      <div className="flex items-center gap-2 mb-3">
        <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af] flex items-center justify-center">
          <Instagram className="w-5 h-5 text-white" />
        </span>
        <p className="text-xs font-semibold text-[var(--ink)]">@turestaurante</p>
      </div>
      <div className="grid grid-cols-3 gap-1">
        {grid.map((d) => (
          <Dish key={d} kind={d} className="aspect-square rounded" />
        ))}
      </div>
      <button
        type="button"
        onClick={() => setFollowing((f) => !f)}
        className="mt-3 w-full rounded-lg py-1.5 text-[11px] font-semibold text-white bg-[#3897f0]"
      >
        {following ? "Siguiendo" : "Seguir"}
      </button>
    </>
  )
}

export function NfcExperience() {
  const [screen, setScreen] = useState<Screen>("home")
  const current = descriptions[screen]
  const back = () => setScreen("home")
  const tabs = [{ id: "home" as Screen, label: "Inicio", icon: Home }, ...cardActions]

  const shells: Record<CardAction, { color: string; title: string; body: React.ReactNode }> = {
    carta: { color: "#b45309", title: "Carta", body: <MenuScreen /> },
    wifi: { color: "#0369a1", title: "Wi-Fi", body: <WifiScreen /> },
    resenas: { color: "", title: "", body: null },
    reservas: { color: "#6b32a6", title: "Reservar mesa", body: <BookingScreen /> },
    whatsapp: { color: "#15803d", title: "Tu Restaurante", body: <ChatScreen /> },
    instagram: { color: "#be185d", title: "Instagram", body: <InstagramScreen /> },
  }

  return (
    <section id="experiencia" className="relative py-16 md:py-28 overflow-hidden" style={{ background: "var(--ink)" }}>
      <div
        className="absolute left-1/2 top-1/3 -translate-x-1/2 w-[800px] h-[500px] rounded-full blur-[150px] opacity-60"
        style={{ background: "var(--glow)" }}
      />
      <div className="container mx-auto px-4 relative z-10">
        <SectionHeading
          dark
          eyebrow="Probalo ahora"
          title="Una experiencia digital completa"
          description="Explorá lo que ve tu cliente desde la mesa, sin salir de esta página."
        />

        <div role="tablist" aria-label="Funciones de la Digital Card" className="nfc-scroll mt-8 md:mt-10 -mx-4 px-4 overflow-x-auto">
          <div className="flex gap-2 w-max mx-auto">
            {tabs.map((t) => {
              const selected = t.id === screen
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setScreen(t.id)}
                  className={`relative shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-colors ${
                    selected ? "text-[var(--ink)]" : "text-white/70 hover:text-white border border-white/10"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="nfc-tab-pill"
                      className="absolute inset-0 rounded-full bg-white"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <t.icon className="relative w-4 h-4" />
                  <span className="relative">{t.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-8 md:mt-12 grid md:grid-cols-[1fr_auto_1fr] gap-6 md:gap-10 items-center max-w-5xl mx-auto">
          <div className="text-center md:text-right md:min-h-[180px] flex flex-col justify-center" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={screen}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <h3 className="font-display font-bold text-xl md:text-3xl text-white text-balance">{current.title}</h3>
                <p className="mt-2 md:mt-3 text-sm md:text-lg text-[var(--text-on-dark-muted)] leading-relaxed">{current.text}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <Reveal className="flex justify-center">
            <Phone size="lg">
              <AnimatePresence mode="wait">
                <motion.div
                  key={screen}
                  initial={{ opacity: 0, x: screen === "home" ? -24 : 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-0"
                >
                  {screen === "home" ? (
                    <DigitalCard onSelect={setScreen} />
                  ) : screen === "resenas" ? (
                    <>
                      <ReviewScreen />
                      <button
                        type="button"
                        onClick={back}
                        aria-label="Volver a la Digital Card"
                        className="absolute left-3 top-8 w-8 h-8 rounded-full bg-white/25 text-white flex items-center justify-center"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <Shell title={shells[screen].title} color={shells[screen].color} onBack={back}>
                      {shells[screen].body}
                    </Shell>
                  )}
                </motion.div>
              </AnimatePresence>
            </Phone>
          </Reveal>

          <ul className="hidden md:block space-y-3 text-sm text-[var(--text-on-dark-muted)]">
            {["Sin descargar aplicaciones", "Acceso por NFC o QR", "Todo con la identidad de tu local"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <Check className="w-4 h-4 shrink-0" style={{ color: "var(--lilac)" }} />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-6 md:mt-10 text-center text-xs text-white/40">
          Interfaz ilustrativa. La Digital Card real depende de tu combo y de los accesos configurados.
        </p>
      </div>
    </section>
  )
}
