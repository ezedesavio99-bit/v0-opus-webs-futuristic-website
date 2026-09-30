import { NfcHero } from "./opus-nfc/nfc-hero"
import { NfcWhat, NfcReviews } from "./opus-nfc/nfc-what"
import { NfcComparison, NfcSteps } from "./opus-nfc/nfc-compare-steps"
import { NfcDestinations, NfcBenefits, NfcBusinesses } from "./opus-nfc/nfc-features"
import { NfcDemo, NfcTrust, NfcFinalCta } from "./opus-nfc/nfc-closing"

export function OpusNfcSection() {
  return (
    <div className="relative">
      <NfcHero />
      <NfcWhat />
      <NfcReviews />
      <NfcComparison />
      <NfcSteps />
      <NfcDestinations />
      <NfcBenefits />
      <NfcBusinesses />
      <NfcDemo />
      <NfcTrust />
      <NfcFinalCta />
    </div>
  )
}
