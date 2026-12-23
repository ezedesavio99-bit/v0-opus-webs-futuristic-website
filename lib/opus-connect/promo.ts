// Promo de diciembre y enero: los precios del pack son los de oferta; el "antes" se muestra tachado.
export const PRICE_BEFORE = 1.4
export const PROMO_END = new Date(2027, 0, 29, 23, 59, 59).getTime()
export const SIGN_SIZE = "10 x 6 cm · Acrílico"
export const priceBefore = (price: number) => Math.round(price * PRICE_BEFORE)
export const promoActive = () => Date.now() <= PROMO_END
