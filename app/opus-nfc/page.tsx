import type { Metadata } from "next"
import { Bricolage_Grotesque } from "next/font/google"
import { ConnectApp } from "@/components/opus-connect/connect-app"
import { getLandingData } from "@/lib/opus-connect/store"
import "@/components/opus-connect/opus-connect.css"

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-connect" })

// Static page, refreshed at most every 5 minutes and immediately after admin changes.
export const revalidate = 300

const url = "https://www.opuswebs.com/opus-nfc"
const title = "Opus Connect | Carteles NFC y carta digital para restaurantes"
const description =
  "Carteles NFC y QR con carta digital, Wi-Fi, reseñas de Google, reservas y redes en un solo lugar. Descubrí qué necesita tu restaurante y recibí tu propuesta en menos de un minuto."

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

export default async function OpusConnectPage() {
  const { config, whatsapp } = await getLandingData()
  return (
    <div className={display.variable}>
      <ConnectApp config={config} whatsapp={whatsapp} />
    </div>
  )
}
