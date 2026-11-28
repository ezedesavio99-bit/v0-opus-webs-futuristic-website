import type { NfcItem } from "./types"

export type CartLine = { item: NfcItem; qty: number }

export function hasPromo(item: NfcItem) {
  return item.promoActive && item.promoPrice !== null && item.price !== null && item.promoPrice < item.price
}

export function unitPrice(item: NfcItem): number | null {
  return hasPromo(item) ? item.promoPrice : item.price
}

export function formatPrice(value: number) {
  const digits = Number.isInteger(value) ? 0 : 2
  return `$${value.toLocaleString("es-AR", { minimumFractionDigits: digits, maximumFractionDigits: 2 })}`
}

/** Sums in cents to avoid floating point drift. */
export function lineSubtotal(price: number, qty: number) {
  return (Math.round(price * 100) * qty) / 100
}

/** `pending` = lines without a published price. */
export function cartTotals(lines: CartLine[]) {
  let cents = 0
  let listCents = 0
  let count = 0
  let pending = 0
  for (const { item, qty } of lines) {
    count += qty
    const price = unitPrice(item)
    if (price === null) {
      pending += 1
      continue
    }
    cents += Math.round(price * 100) * qty
    listCents += Math.round((item.price ?? price) * 100) * qty
  }
  return { count, pending, subtotal: listCents / 100, total: cents / 100, discount: (listCents - cents) / 100 }
}

export function totalLabel(lines: CartLine[]) {
  const { total, pending } = cartTotals(lines)
  if (pending === 0) return formatPrice(total)
  if (pending === lines.length) return "A confirmar"
  return `${formatPrice(total)} + a confirmar`
}

export function orderMessage(lines: CartLine[]) {
  const rows = lines.map(({ item, qty }) => {
    const price = unitPrice(item)
    if (price === null) return `${qty} x ${item.name} — precio a consultar`
    return `${qty} x ${item.name} — ${formatPrice(price)} c/u — Subtotal: ${formatPrice(lineSubtotal(price, qty))}`
  })
  return [
    "Hola, quiero realizar el siguiente pedido de Opus NFC:",
    "",
    ...rows,
    "",
    `Total: ${totalLabel(lines)}`,
    "",
    "Quisiera recibir más información para avanzar con la compra.",
  ].join("\n")
}

export function itemQuestion(item: NfcItem) {
  return `Hola, quiero consultar por "${item.name}" de Opus NFC antes de comprar.`
}

export function waLink(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
