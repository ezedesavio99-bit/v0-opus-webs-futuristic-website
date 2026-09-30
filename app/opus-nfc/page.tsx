import { PremiumBackground } from "@/components/premium-background"
import { Header } from "@/components/header"
import { OpusNfcSection } from "@/components/opus-nfc-section"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"

export const metadata = {
  title: "Opus NFC",
  description:
    "Tarjetas y carteles NFC para que tus clientes dejen una reseña en Google, te escriban por WhatsApp o visiten tus redes con solo acercar el celular.",
}

export default function OpusNfcPage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <PremiumBackground />
      <Header />
      <OpusNfcSection />
      <ContactSection />
      <Footer />
    </main>
  )
}
