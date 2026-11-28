import type { NfcItem } from "@/lib/opus-nfc/types"
import { NfcHero } from "./opus-nfc/nfc-hero"
import { NfcFeatures } from "./opus-nfc/nfc-features"
import { NfcExperience } from "./opus-nfc/nfc-experience"
import { NfcMenuDemo } from "./opus-nfc/nfc-menu-demo"
import { NfcBenefits } from "./opus-nfc/nfc-benefits"
import { NfcCombos, NfcProducts } from "./opus-nfc/nfc-shop"
import { NfcHow } from "./opus-nfc/nfc-how"
import { NfcBusinesses } from "./opus-nfc/nfc-businesses"
import { NfcComparison } from "./opus-nfc/nfc-comparison"
import { NfcProjects } from "./opus-nfc/nfc-projects"
import { NfcFaq, NfcFinalCta } from "./opus-nfc/nfc-closing"

export function OpusNfcSection({ items }: { items: NfcItem[] }) {
  return (
    <div className="nfc-theme relative">
      <NfcHero />
      <NfcFeatures />
      <NfcExperience />
      <NfcMenuDemo />
      <NfcBenefits />
      <NfcProducts items={items} />
      <NfcCombos items={items} />
      <NfcHow />
      <NfcBusinesses />
      <NfcComparison />
      <NfcProjects />
      <NfcFaq />
      <NfcFinalCta />
    </div>
  )
}
