"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import { ArrowLeft, ImageIcon, LayoutDashboard, Minus, Plus, Star } from "lucide-react"
import { formatPrice } from "@/lib/opus-nfc/pricing"
import { Dish, dishKinds, type DishKind } from "./nfc-dishes"
import { Phone, Reveal, SectionHeading } from "./nfc-visuals"

type DemoDish = {
  id: string
  category: string
  name: string
  text: string
  price: number
  image: DishKind
  featured: boolean
  variants: string[]
  extras: string[]
}

// Sample data for the demonstration only.
const initial: DemoDish[] = [
  { id: "a", category: "Principales", name: "Pizza margherita", text: "Tomate, mozzarella y albahaca.", price: 9800, image: "pizza", featured: true, variants: ["Individual", "Grande"], extras: ["Extra queso", "Aceitunas"] },
  { id: "b", category: "Principales", name: "Hamburguesa clásica", text: "Carne, cheddar, lechuga y salsa.", price: 11200, image: "burger", featured: false, variants: ["Simple", "Doble"], extras: ["Sin cebolla", "Con bacon"] },
  { id: "c", category: "Entradas", name: "Ensalada fresca", text: "Verdes, tomates y queso.", price: 7400, image: "salad", featured: false, variants: ["Chica", "Grande"], extras: ["Con pollo"] },
  { id: "d", category: "Postres", name: "Cheesecake", text: "Con salsa de frutos rojos.", price: 5600, image: "dessert", featured: true, variants: ["Porción"], extras: ["Extra salsa"] },
  { id: "e", category: "Bebidas", name: "Café con leche", text: "Café de especialidad.", price: 3200, image: "coffee", featured: false, variants: ["Chico", "Doble"], extras: ["Leche vegetal"] },
]

const categories = ["Todo", "Entradas", "Principales", "Postres", "Bebidas"]

export function NfcMenuDemo() {
  const [dishes, setDishes] = useState(initial)
  const [category, setCategory] = useState(categories[0])
  const [openId, setOpenId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState(initial[0].id)
  const [ordering, setOrdering] = useState(false)
  const [order, setOrder] = useState<Record<string, number>>({})
  const [orderSent, setOrderSent] = useState(false)

  const editing = dishes.find((d) => d.id === editingId) ?? dishes[0]
  const open = dishes.find((d) => d.id === openId)
  const shown = dishes
    .filter((d) => category === "Todo" || d.category === category)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
  const orderCount = Object.values(order).reduce((a, b) => a + b, 0)
  const orderTotal = dishes.reduce((sum, d) => sum + d.price * (order[d.id] ?? 0), 0)

  const patch = (change: Partial<DemoDish>) =>
    setDishes((all) => all.map((d) => (d.id === editing.id ? { ...d, ...change } : d)))
  const add = (id: string, delta: number) => {
    setOrderSent(false)
    setOrder((o) => ({ ...o, [id]: Math.max(0, (o[id] ?? 0) + delta) }))
  }

  const field =
    "w-full rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-sm text-white focus:outline-none focus:border-[var(--lilac)]"

  return (
    <section id="carta" className="relative py-16 md:py-28 bg-[var(--surface)] overflow-hidden">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Tu carta digital, siempre actualizada"
          title="Actualizá tu carta cuando quieras, sin tener que imprimirla nuevamente."
          description="Editá un plato en el panel y mirá cómo cambia al instante en el celular de tu cliente."
        />

        <div className="mt-10 md:mt-16 grid lg:grid-cols-[1.15fr_auto] gap-8 lg:gap-14 items-center max-w-5xl mx-auto">
          {/* Admin panel */}
          <Reveal className="order-2 lg:order-1 min-w-0">
            <div className="nfc-theme rounded-2xl bg-[var(--ink)] border border-white/10 shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10">
                <p className="flex items-center gap-2 text-sm font-semibold text-white">
                  <LayoutDashboard className="w-4 h-4" style={{ color: "var(--lilac)" }} />
                  Panel administrativo
                </p>
                <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-semibold text-white/60">
                  Demostración
                </span>
              </div>
              <div className="grid sm:grid-cols-[1fr_1.1fr]">
                <ul className="nfc-scroll flex sm:block gap-2 overflow-x-auto p-3 sm:border-r border-white/10">
                  {dishes.map((d) => (
                    <li key={d.id} className="shrink-0 sm:mb-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(d.id)
                          setOpenId(null)
                          setCategory("Todo")
                        }}
                        aria-pressed={d.id === editing.id}
                        className={`w-full flex items-center gap-2.5 rounded-xl border p-2 text-left transition-colors ${
                          d.id === editing.id ? "border-[var(--lilac)]/60 bg-white/[0.08]" : "border-transparent hover:bg-white/[0.04]"
                        }`}
                      >
                        <Dish kind={d.image} className="w-10 h-10 rounded-lg shrink-0" />
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-white truncate max-w-[140px]">{d.name || "Sin nombre"}</span>
                          <span className="block text-[11px] text-white/50">{formatPrice(d.price)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="p-4 space-y-3">
                  <label className="block">
                    <span className="block text-[11px] font-semibold text-white/50 mb-1">Nombre</span>
                    <input className={field} value={editing.name} maxLength={40} onChange={(e) => patch({ name: e.target.value })} />
                  </label>
                  <label className="block">
                    <span className="block text-[11px] font-semibold text-white/50 mb-1">Descripción</span>
                    <input className={field} value={editing.text} maxLength={80} onChange={(e) => patch({ text: e.target.value })} />
                  </label>
                  <label className="block">
                    <span className="block text-[11px] font-semibold text-white/50 mb-1">Precio (ejemplo)</span>
                    <input
                      className={field}
                      inputMode="numeric"
                      value={editing.price || ""}
                      onChange={(e) => patch({ price: Number(e.target.value.replace(/\D/g, "").slice(0, 7)) })}
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => patch({ image: dishKinds[(dishKinds.indexOf(editing.image) + 1) % dishKinds.length] })}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      Cambiar imagen
                    </button>
                    <button
                      type="button"
                      aria-pressed={editing.featured}
                      onClick={() => patch({ featured: !editing.featured })}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold ${
                        editing.featured ? "bg-[var(--accent)] border-[var(--accent)] text-white" : "border-white/15 text-white hover:bg-white/10"
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                      Destacado
                    </button>
                  </div>
                </div>
              </div>
              <label className="flex items-center justify-between gap-4 px-4 py-3 border-t border-white/10 cursor-pointer">
                <span>
                  <span className="block text-sm font-semibold text-white">Pedidos online</span>
                  <span className="block text-[11px] text-white/50">Módulo adicional. Activalo para ver cómo pide el cliente.</span>
                </span>
                <input
                  type="checkbox"
                  className="w-5 h-5 shrink-0 accent-[var(--accent)]"
                  checked={ordering}
                  onChange={(e) => {
                    setOrdering(e.target.checked)
                    setOrder({})
                    setOrderSent(false)
                  }}
                />
              </label>
            </div>
          </Reveal>

          {/* Diner's phone */}
          <Reveal delay={0.15} className="order-1 lg:order-2 flex justify-center">
            <Phone size="lg">
              <div className="absolute inset-0 flex flex-col bg-white">
                <div className="pt-9 pb-2 px-3 bg-[var(--ink)]">
                  <p className="font-display font-bold text-white text-sm">Tu Restaurante · Carta</p>
                  <div className="nfc-scroll mt-2 flex gap-1.5 overflow-x-auto">
                    {categories.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={c === category}
                        onClick={() => {
                          setCategory(c)
                          setOpenId(null)
                        }}
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          c === category ? "bg-white text-[var(--ink)]" : "bg-white/10 text-white/70"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="nfc-scroll flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2">
                  {shown.map((d) => (
                    <motion.div layout key={d.id} className="flex items-center gap-2 rounded-xl border border-[var(--border-light)] p-2">
                      <button type="button" onClick={() => setOpenId(d.id)} className="flex flex-1 min-w-0 items-center gap-2 text-left">
                        <Dish kind={d.image} className="w-14 h-14 rounded-lg shrink-0" />
                        <span className="min-w-0">
                          {d.featured && (
                            <span className="inline-block rounded-full px-1.5 text-[8px] font-bold uppercase text-white bg-[var(--accent)]">
                              Destacado
                            </span>
                          )}
                          <span className="block text-[11px] font-semibold text-[var(--ink)] leading-tight truncate">{d.name}</span>
                          <span className="block text-[9px] text-[var(--text-muted)] leading-tight line-clamp-1">{d.text}</span>
                          <span className="block text-[11px] font-bold text-[var(--accent)]">{formatPrice(d.price)}</span>
                        </span>
                      </button>
                      {ordering && (
                        <button
                          type="button"
                          aria-label={`Agregar ${d.name}`}
                          onClick={() => add(d.id, 1)}
                          className="w-7 h-7 shrink-0 rounded-full bg-[var(--accent)] text-white flex items-center justify-center"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>

                {ordering && (
                  <div className="border-t border-[var(--border-light)] p-2.5">
                    <button
                      type="button"
                      disabled={orderCount === 0}
                      onClick={() => {
                        setOrderSent(true)
                        setOrder({})
                      }}
                      className="w-full flex items-center justify-between rounded-full bg-[var(--ink)] px-4 py-2.5 text-[11px] font-semibold text-white disabled:opacity-40"
                    >
                      <span>{orderSent ? "Pedido de ejemplo enviado ✓" : `Pedir (${orderCount})`}</span>
                      {!orderSent && <span>{formatPrice(orderTotal)}</span>}
                    </button>
                  </div>
                )}

                <AnimatePresence>
                  {open && (
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      exit={{ y: "100%" }}
                      transition={{ type: "spring", stiffness: 320, damping: 34 }}
                      className="absolute inset-0 z-10 flex flex-col bg-white"
                    >
                      <Dish kind={open.image} className="h-44 shrink-0" />
                      <button
                        type="button"
                        aria-label="Volver a la carta"
                        onClick={() => setOpenId(null)}
                        className="absolute left-3 top-8 w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <div className="nfc-scroll flex-1 min-h-0 overflow-y-auto p-3">
                        <p className="font-display font-bold text-base text-[var(--ink)]">{open.name}</p>
                        <p className="text-[11px] text-[var(--text-muted)]">{open.text}</p>
                        <p className="mt-1 font-bold text-[var(--accent)]">{formatPrice(open.price)}</p>
                        <p className="mt-3 text-[10px] font-semibold text-[var(--ink)]">Variantes</p>
                        {open.variants.map((v, i) => (
                          <label key={`${open.id}-${v}`} className="mt-1 flex items-center gap-2 text-[11px] text-[var(--ink)]">
                            <input type="radio" name={`variant-${open.id}`} defaultChecked={i === 0} className="accent-[var(--accent)]" />
                            {v}
                          </label>
                        ))}
                        <p className="mt-3 text-[10px] font-semibold text-[var(--ink)]">Personalizá tu pedido</p>
                        {open.extras.map((x) => (
                          <label key={`${open.id}-${x}`} className="mt-1 flex items-center gap-2 text-[11px] text-[var(--ink)]">
                            <input type="checkbox" className="accent-[var(--accent)]" />
                            {x}
                          </label>
                        ))}
                      </div>
                      {ordering && (
                        <div className="flex items-center gap-2 p-2.5 border-t border-[var(--border-light)]">
                          <button
                            type="button"
                            aria-label="Quitar uno"
                            onClick={() => add(open.id, -1)}
                            className="w-8 h-8 rounded-full border border-[var(--border-light-strong)] flex items-center justify-center"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-5 text-center text-sm font-semibold text-[var(--ink)]">{order[open.id] ?? 0}</span>
                          <button
                            type="button"
                            onClick={() => add(open.id, 1)}
                            className="flex-1 rounded-full bg-[var(--accent)] py-2 text-[11px] font-semibold text-white"
                          >
                            Agregar al pedido
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Phone>
          </Reveal>
        </div>
        <p className="mt-8 text-center text-xs text-[var(--text-muted)]">
          Demostración interactiva con platos y precios de ejemplo. Los cambios no se guardan.
        </p>
      </div>
    </section>
  )
}
