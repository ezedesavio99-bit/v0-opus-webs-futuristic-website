"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { Check, Plus, QrCode, ShoppingBag, Sparkles } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { formatPrice, hasPromo, itemQuestion, unitPrice, waLink } from "@/lib/opus-nfc/pricing"
import type { NfcItem } from "@/lib/opus-nfc/types"
import { WhatsAppIcon } from "../whatsapp-icon"
import { useCart } from "./nfc-cart"
import { ItemImage } from "./nfc-item-image"
import { NfcSign, QrArt, Reveal, SectionHeading } from "./nfc-visuals"

function Price({ item, large = false }: { item: NfcItem; large?: boolean }) {
  const price = unitPrice(item)
  if (price === null) {
    return <p className="font-display text-lg font-bold text-[var(--ink)]">Precio a consultar</p>
  }
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className={`font-display font-bold text-[var(--ink)] ${large ? "text-3xl" : "text-2xl"}`}>{formatPrice(price)}</span>
      {hasPromo(item) && (
        <>
          <s className="text-sm text-[var(--gray-500)]">{formatPrice(item.price!)}</s>
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">Promo</span>
        </>
      )}
    </p>
  )
}

function AddButton({ item, className = "" }: { item: NfcItem; className?: string }) {
  const { add } = useCart()
  const [added, setAdded] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <button
      type="button"
      onClick={() => {
        add(item.id)
        setAdded(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setAdded(false), 1600)
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition-colors ${
        added ? "bg-emerald-600" : "bg-[var(--accent)] hover:bg-[var(--accent-hover)]"
      } ${className}`}
    >
      {added ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
      <span aria-live="polite">{added ? "Agregado" : "Agregar al carrito"}</span>
    </button>
  )
}

function Bullets({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--gray-500)]">{title}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((text, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-[var(--ink)]">
            <Check className="w-4 h-4 mt-0.5 shrink-0 text-[var(--accent)]" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ItemCard({ item, onDetails }: { item: NfcItem; onDetails: () => void }) {
  const { whatsapp } = useCart()
  return (
    <article
      data-testid="item-card"
      className={`relative flex h-full flex-col overflow-hidden rounded-3xl bg-white border transition-all duration-300 hover:-translate-y-1 hover:shadow-premium-hover ${
        item.featured ? "border-[var(--accent)] shadow-[0_24px_60px_-28px_var(--glow)]" : "border-[var(--border-light)]"
      }`}
    >
      {item.featured && (
        <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 text-[11px] font-semibold text-white">
          <Sparkles className="w-3 h-3" />
          Destacado
        </span>
      )}
      <ItemImage item={item} className="w-full aspect-[4/3]" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-xl font-bold text-[var(--ink)]">{item.name}</h3>
          {item.signsCount !== null && item.signsCount > 0 && (
            <p className="text-xs font-semibold text-[var(--accent)]">
              {item.signsCount} {item.signsCount === 1 ? "cartel incluido" : "carteles incluidos"}
            </p>
          )}
          {item.description && <p className="mt-1.5 text-sm text-[var(--text-muted)] line-clamp-3">{item.description}</p>}
        </div>
        <Bullets title="Incluye" items={item.includes.slice(0, 4)} />
        {item.includes.length === 0 && <Bullets title="Características" items={item.features.slice(0, 4)} />}
        <div className="mt-auto pt-2">
          <Price item={item} />
          <AddButton item={item} className="mt-3 w-full" />
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={onDetails}
              className="flex-1 rounded-full border border-[var(--border-light-strong)] py-2.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)]/50"
            >
              Ver detalles
            </button>
            <a
              href={waLink(whatsapp, itemQuestion(item))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Consultar por WhatsApp sobre ${item.name}`}
              className="w-11 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] flex items-center justify-center text-white"
            >
              <WhatsAppIcon className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

function ItemDetails({ item, onClose }: { item: NfcItem | null; onClose: () => void }) {
  const { whatsapp } = useCart()
  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      {item && (
        <DialogContent className="nfc-theme max-h-[88vh] overflow-y-auto bg-white p-0 gap-0 sm:max-w-xl rounded-3xl">
          <ItemImage item={item} className="w-full aspect-[16/10]" />
          <div className="space-y-4 p-6">
            <div>
              <DialogTitle className="font-display text-2xl font-bold leading-tight text-[var(--ink)]">{item.name}</DialogTitle>
              <DialogDescription className="mt-2 text-sm text-[var(--text-muted)] whitespace-pre-line">
                {item.description || "Detalle del producto Opus NFC."}
              </DialogDescription>
            </div>
            {item.signsCount !== null && item.signsCount > 0 && (
              <p className="text-sm font-semibold text-[var(--ink)]">Cantidad de carteles: {item.signsCount}</p>
            )}
            <Bullets title="Qué incluye" items={item.includes} />
            <Bullets title="Características" items={item.features} />
            {item.customization && <Bullets title="Personalización" items={[item.customization]} />}
            <Price item={item} large />
            <div className="flex flex-col sm:flex-row gap-2">
              <AddButton item={item} className="flex-1" />
              <a
                href={waLink(whatsapp, itemQuestion(item))}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-light-strong)] py-3 text-sm font-semibold text-[var(--ink)]"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#16a34a]" />
                Consultar antes de comprar
              </a>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  )
}

function ItemGrid({ items }: { items: NfcItem[] }) {
  const [details, setDetails] = useState<NfcItem | null>(null)
  return (
    <>
      <div className="mt-10 md:mt-14 flex flex-wrap justify-center gap-5 max-w-6xl mx-auto">
        {items.map((item, i) => (
          <Reveal key={item.id} delay={(i % 3) * 0.08} className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[360px]">
            <ItemCard item={item} onDetails={() => setDetails(item)} />
          </Reveal>
        ))}
      </div>
      <ItemDetails item={details} onClose={() => setDetails(null)} />
    </>
  )
}

/* Formats shown while no individual products are loaded in the admin panel. */
const formats: { title: string; text: string; render: React.ReactNode }[] = [
  {
    title: "Cartel NFC personalizado",
    text: "Con el nombre y la identidad de tu restaurante.",
    render: <NfcSign compact className="w-20" />,
  },
  {
    title: "Cartel con QR",
    text: "El mismo acceso para quienes prefieren escanear.",
    render: <QrArt className="w-24 rounded-xl bg-white p-2 shadow-xl" />,
  },
  {
    title: "Cartel acrílico",
    text: "Una pieza para mostrador, barra o recepción.",
    render: (
      <div className="relative">
        <div className="absolute -inset-2 rounded-2xl border border-white/70 bg-white/30 shadow-xl" />
        <NfcSign compact className="relative w-[72px]" />
      </div>
    ),
  },
  {
    title: "Soporte de mesa",
    text: "Visible y a mano en cada mesa.",
    render: (
      <div className="flex items-end gap-1" style={{ transform: "perspective(500px) rotateY(-22deg)" }}>
        <NfcSign compact className="w-[76px]" />
      </div>
    ),
  },
  {
    title: "Packs por cantidad de mesas",
    text: "La cantidad de carteles según el tamaño de tu local.",
    render: (
      <div className="flex items-end -space-x-6">
        <NfcSign compact className="w-14 opacity-80" />
        <NfcSign compact className="relative z-10 w-[68px]" />
        <NfcSign compact className="w-14 opacity-80" />
      </div>
    ),
  },
]

export function NfcProducts({ items }: { items: NfcItem[] }) {
  const { whatsapp } = useCart()
  const products = items.filter((i) => i.kind === "producto")

  return (
    <section id="productos" className="relative py-16 md:py-28 bg-[var(--surface)] border-y border-[var(--border-light)]">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Productos físicos Opus NFC"
          title="El acceso a tu experiencia, sobre la mesa."
          description="Piezas personalizadas con la identidad de tu restaurante, con NFC y QR."
        />
        {products.length > 0 ? (
          <ItemGrid items={products} />
        ) : (
          <>
            <div className="mt-10 md:mt-14 flex flex-wrap justify-center gap-3 md:gap-5 max-w-6xl mx-auto">
              {formats.map((f, i) => (
                <Reveal key={f.title} delay={(i % 3) * 0.07} className="w-[calc(50%-0.375rem)] lg:w-[360px]">
                  <article className="group flex h-full flex-col overflow-hidden rounded-3xl card-light">
                    <div
                      className="h-40 md:h-52 flex items-center justify-center overflow-hidden"
                      style={{ background: "radial-gradient(circle at 50% 25%, #ffffff, #e6e1ee)" }}
                      aria-hidden
                    >
                      <div className="transition-transform duration-500 group-hover:scale-110">{f.render}</div>
                    </div>
                    <div className="flex flex-1 flex-col p-4 md:p-5">
                      <h3 className="font-display font-bold text-sm md:text-lg text-[var(--ink)] leading-snug">{f.title}</h3>
                      <p className="mt-1 text-xs md:text-sm text-[var(--text-muted)]">{f.text}</p>
                      <a
                        href={waLink(whatsapp, `Hola, quiero consultar por: ${f.title} de Opus NFC.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto pt-3 text-sm font-semibold text-[var(--accent)] hover:underline"
                      >
                        Consultar →
                      </a>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
              Imágenes ilustrativas. Materiales, medidas y precios se confirman al hacer tu consulta.
            </p>
          </>
        )}
      </div>
    </section>
  )
}

export function NfcCombos({ items }: { items: NfcItem[] }) {
  const { whatsapp, open, lines } = useCart()
  const combos = items.filter((i) => i.kind === "combo")

  return (
    <section id="combos" className="relative py-16 md:py-28 bg-white">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Combos y packs"
          title="Encontrá la solución ideal para tu restaurante."
          description="Elegí, armá tu pedido y envialo por WhatsApp. Coordinamos con vos la personalización y el pago."
        />

        {combos.length > 0 ? (
          <ItemGrid items={combos} />
        ) : (
          <Reveal className="mt-10 max-w-2xl mx-auto rounded-3xl border border-dashed border-[var(--accent)]/40 bg-[var(--accent-soft)] p-8 text-center">
            <QrCode className="mx-auto w-9 h-9 text-[var(--accent)]" />
            <h3 className="mt-3 font-display text-xl font-bold text-[var(--ink)]">Armamos el combo para tu local</h3>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Contanos cuántas mesas tenés y qué funciones necesitás, y te pasamos la propuesta.
            </p>
          </Reveal>
        )}

        <div className="mt-8 md:mt-12 flex flex-col sm:flex-row justify-center gap-3">
          {lines.length > 0 && (
            <button
              type="button"
              onClick={open}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3.5 text-sm font-semibold text-white"
            >
              <ShoppingBag className="w-4 h-4" />
              Ver mi pedido
            </button>
          )}
          <a
            href={waLink(whatsapp, "Hola, quiero consultar antes de comprar: ¿qué combo de Opus NFC me conviene?")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-light-strong)] px-6 py-3.5 text-sm font-semibold text-[var(--ink)] hover:border-[#25D366]"
          >
            <WhatsAppIcon className="w-4 h-4 text-[#16a34a]" />
            Consultar antes de comprar
          </a>
        </div>
      </div>
    </section>
  )
}
