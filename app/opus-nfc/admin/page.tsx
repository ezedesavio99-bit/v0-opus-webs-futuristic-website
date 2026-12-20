import type { Metadata } from "next"
import { ConnectAdmin } from "@/components/opus-connect/admin/connect-admin"
import "@/components/opus-connect/opus-connect.css"

export const metadata: Metadata = {
  title: "Administrar Opus Connect",
  robots: { index: false, follow: false },
}

export default function OpusConnectAdminPage() {
  return (
    <main className="connect-theme min-h-screen bg-[var(--surface)] pb-28">
      <ConnectAdmin />
    </main>
  )
}
