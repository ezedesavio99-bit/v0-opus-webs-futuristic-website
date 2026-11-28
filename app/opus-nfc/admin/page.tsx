import type { Metadata } from "next"
import { AdminPanel } from "@/components/opus-nfc/admin/admin-panel"
import "@/components/opus-nfc/opus-nfc.css"

export const metadata: Metadata = {
  title: "Administrar Opus NFC",
  robots: { index: false, follow: false },
}

export default function OpusNfcAdminPage() {
  return (
    <main className="nfc-theme min-h-screen bg-[var(--surface)] pb-28">
      <AdminPanel />
    </main>
  )
}
