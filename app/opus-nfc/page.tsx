import type { Metadata } from "next"
import { PremiumBackground } from "@/components/premium-background"
import { Header } from "@/components/header"
import { OpusNfcSection } from "@/components/opus-nfc-section"
import { CartFloat, CartHeaderButton, CartProvider } from "@/components/opus-nfc/nfc-cart"
import { Footer } from "@/components/footer"
import { faqs } from "@/lib/opus-nfc/faq"
import { getPublicCatalog } from "@/lib/opus-nfc/store"
import "@/components/opus-nfc/opus-nfc.css"

// Static page, refreshed at most every 5 minutes and immediately after admin changes.
export const revalidate = 300

const url = "https://www.opuswebs.com/opus-nfc"
const title = "NFC para restaurantes: carta digital, QR y Wi-Fi | Opus NFC"
const description =
  "Carteles NFC gastronómicos con carta digital, QR, Wi-Fi, reseñas de Google, reservas y WhatsApp. Digitalización para restaurantes, cafeterías, bares, sushi y pizzerías."

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: [
    "NFC para restaurantes",
    "carteles NFC gastronómicos",
    "carta digital para restaurantes",
    "QR para restaurantes",
    "reseñas Google para restaurantes",
    "Wi-Fi QR para negocios",
    "digitalización gastronómica",
  ],
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "website", locale: "es_AR" },
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
}

export default async function OpusNfcPage() {
  const { items, settings } = await getPublicCatalog()

  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <PremiumBackground />
      <CartProvider items={items} whatsapp={settings.whatsapp}>
        <Header actions={<CartHeaderButton />} />
        <OpusNfcSection items={items} />
        <CartFloat />
      </CartProvider>
      <Footer />
    </main>
  )
}
