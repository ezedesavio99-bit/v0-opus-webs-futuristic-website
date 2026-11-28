"use client"

import type React from "react"
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import {
  cartTotals,
  formatPrice,
  lineSubtotal,
  orderMessage,
  totalLabel,
  unitPrice,
  waLink,
  type CartLine,
} from "@/lib/opus-nfc/pricing"
import type { NfcItem } from "@/lib/opus-nfc/types"
import { WhatsAppIcon } from "../whatsapp-icon"
import { ItemImage } from "./nfc-item-image"

const STORAGE_KEY = "opus-nfc-cart-v1"
const MAX_QTY = 99

/** Only ids and quantities are persisted; names and prices always come from the current catalog. */
type Stored = { id: string; qty: number }[]

type CartApi = {
  lines: CartLine[]
  whatsapp: string
  add: (id: string) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
  open: () => void
}

const CartContext = createContext<CartApi | null>(null)

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error("useCart requiere CartProvider")
  return context
}

function readStorage(): Stored {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")
    if (!Array.isArray(value)) return []
    return value.filter((e) => typeof e?.id === "string" && Number.isInteger(e?.qty) && e.qty > 0 && e.qty <= MAX_QTY)
  } catch {
    return []
  }
}

export function CartProvider({
  items,
  whatsapp,
  children,
}: {
  items: NfcItem[]
  whatsapp: string
  children: React.ReactNode
}) {
  const [entries, setEntries] = useState<Stored>([])
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    setEntries(readStorage())
    const sync = (event: StorageEvent) => event.key === STORAGE_KEY && setEntries(readStorage())
    window.addEventListener("storage", sync)
    return () => window.removeEventListener("storage", sync)
  }, [])

  // Every change goes through here so storage and state never diverge.
  const update = useCallback((change: (current: Stored) => Stored) => {
    setEntries((current) => {
      const next = change(current)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Private mode or full storage: the cart still works for this visit.
      }
      return next
    })
  }, [])

  const api = useMemo<CartApi>(() => {
    const lines = entries.flatMap(({ id, qty }) => {
      const item = items.find((i) => i.id === id)
      return item ? [{ item, qty }] : []
    })
    return {
      lines,
      whatsapp,
      add: (id) =>
        update((current) =>
          current.some((e) => e.id === id)
            ? current.map((e) => (e.id === id ? { id, qty: Math.min(MAX_QTY, e.qty + 1) } : e))
            : [...current, { id, qty: 1 }],
        ),
      setQty: (id, qty) =>
        update((current) =>
          current.map((e) => (e.id === id ? { id, qty: Math.max(1, Math.min(MAX_QTY, qty)) } : e)),
        ),
      remove: (id) => update((current) => current.filter((e) => e.id !== id)),
      clear: () => update(() => []),
      open: () => setIsOpen(true),
    }
  }, [entries, items, whatsapp, update])

  return (
    <CartContext.Provider value={api}>
      {children}
      <CartDrawer isOpen={isOpen} onOpenChange={setIsOpen} />
    </CartContext.Provider>
  )
}

function CartDrawer({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const { lines, whatsapp, setQty, remove, clear } = useCart()
  const totals = cartTotals(lines)

  const continueShopping = () => {
    onOpenChange(false)
    // Wait for the dialog to release the scroll lock before moving.
    setTimeout(() => document.getElementById("combos")?.scrollIntoView({ behavior: "smooth" }), 320)
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="nfc-theme w-full sm:max-w-md gap-0 bg-white p-0">
        <div className="border-b border-[var(--border-light)] px-5 py-4 pr-12">
          <SheetTitle className="font-display text-lg font-bold text-[var(--ink)]">Tu pedido</SheetTitle>
          <SheetDescription className="text-sm text-[var(--text-muted)]">
            {totals.count === 0 ? "Todavía no agregaste productos." : `${totals.count} ${totals.count === 1 ? "producto" : "productos"}`}
          </SheetDescription>
        </div>

        {lines.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 px-8 text-center">
            <ShoppingBag className="w-10 h-10 text-[var(--gray-300)]" />
            <p className="text-sm text-[var(--text-muted)]">Sumá un combo para armar tu pedido y enviarlo por WhatsApp.</p>
            <button
              type="button"
              onClick={continueShopping}
              className="rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Ver combos
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 min-h-0 overflow-y-auto divide-y divide-[var(--border-light)] px-5">
              {lines.map(({ item, qty }) => {
                const price = unitPrice(item)
                return (
                  <li key={item.id} className="flex gap-3 py-4">
                    <ItemImage item={item} thumbnail className="w-16 h-16 rounded-xl shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink)] leading-snug">{item.name}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {price === null ? "Precio a consultar" : `${formatPrice(price)} c/u`}
                      </p>
                      <div className="mt-2 flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Restar uno de ${item.name}`}
                          disabled={qty <= 1}
                          onClick={() => setQty(item.id, qty - 1)}
                          className="w-8 h-8 rounded-full border border-[var(--border-light-strong)] flex items-center justify-center disabled:opacity-30"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span data-testid="qty" className="w-8 text-center text-sm font-semibold text-[var(--ink)]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Sumar uno de ${item.name}`}
                          disabled={qty >= MAX_QTY}
                          onClick={() => setQty(item.id, qty + 1)}
                          className="w-8 h-8 rounded-full border border-[var(--border-light-strong)] flex items-center justify-center disabled:opacity-30"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Eliminar ${item.name}`}
                          onClick={() => remove(item.id)}
                          className="ml-2 w-8 h-8 rounded-full text-[var(--gray-500)] hover:bg-red-50 hover:text-red-600 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-[var(--ink)] whitespace-nowrap">
                      {price === null ? "—" : formatPrice(lineSubtotal(price, qty))}
                    </p>
                  </li>
                )
              })}
            </ul>

            <div className="border-t border-[var(--border-light)] bg-[var(--surface)] px-5 py-4">
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between text-[var(--text-muted)]">
                  <dt>Subtotal</dt>
                  <dd>{totals.pending === lines.length ? "A confirmar" : formatPrice(totals.subtotal)}</dd>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <dt>Promoción</dt>
                    <dd>-{formatPrice(totals.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between font-display text-lg font-bold text-[var(--ink)]">
                  <dt>Total</dt>
                  <dd data-testid="cart-total">{totalLabel(lines)}</dd>
                </div>
              </dl>
              <a
                href={waLink(whatsapp, orderMessage(lines))}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="cart-whatsapp"
                className="mt-3 flex items-center justify-center gap-2.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] py-3.5 text-sm font-semibold text-white"
              >
                <WhatsAppIcon className="w-5 h-5" />
                Continuar por WhatsApp
              </a>
              <a
                href={waLink(
                  whatsapp,
                  `Hola, antes de comprar quiero consultar sobre: ${lines.map((l) => l.item.name).join(", ")}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 block rounded-full border border-[var(--border-light-strong)] bg-white py-3 text-center text-sm font-semibold text-[var(--ink)]"
              >
                Consultar antes de comprar
              </a>
              <div className="mt-3 flex justify-between text-sm font-medium">
                <button type="button" onClick={continueShopping} className="text-[var(--accent)] hover:underline">
                  Continuar comprando
                </button>
                <button type="button" onClick={clear} className="text-[var(--text-muted)] hover:text-red-600">
                  Vaciar carrito
                </button>
              </div>
              <p className="mt-3 text-[11px] text-center text-[var(--text-muted)]">
                No se cobra en línea: coordinamos la compra por WhatsApp.
              </p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

/** Cart icon with counter for the site header. */
export function CartHeaderButton() {
  const { lines, open } = useCart()
  const { count } = cartTotals(lines)
  return (
    <button
      type="button"
      onClick={open}
      aria-label={`Abrir carrito, ${count} productos`}
      className="nfc-theme relative p-2 rounded-full hover:bg-[var(--gray-400)]/15"
    >
      <ShoppingBag size={22} />
      {count > 0 && (
        <span
          data-testid="cart-count"
          className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-[var(--accent)] text-[11px] font-bold text-white flex items-center justify-center"
        >
          {count}
        </span>
      )}
    </button>
  )
}

/** Persistent order summary, stacked above the WhatsApp button. */
export function CartFloat() {
  const { lines, open } = useCart()
  const { count } = cartTotals(lines)
  if (count === 0) return null
  return (
    <button
      type="button"
      onClick={open}
      className="nfc-theme fixed bottom-[5.75rem] right-6 z-40 flex items-center gap-3 rounded-full bg-[var(--ink)] border border-white/15 py-2.5 pl-3 pr-5 text-white shadow-2xl hover:-translate-y-0.5 transition-transform"
    >
      <span className="relative w-9 h-9 rounded-full bg-[var(--accent)] flex items-center justify-center">
        <ShoppingBag className="w-4 h-4" />
        <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-white text-[10px] font-bold text-[var(--ink)] flex items-center justify-center">
          {count}
        </span>
      </span>
      <span className="text-left leading-tight">
        <span className="block text-[11px] text-white/60">Ver pedido</span>
        <span className="block text-sm font-bold">{totalLabel(lines)}</span>
      </span>
    </button>
  )
}
