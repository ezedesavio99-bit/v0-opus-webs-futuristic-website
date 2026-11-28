"use client"

import { ShoppingBag } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { faqs } from "@/lib/opus-nfc/faq"
import { waLink } from "@/lib/opus-nfc/pricing"
import { DarkShaderBackground } from "../dark-shader-background"
import { WhatsAppIcon } from "../whatsapp-icon"
import { useCart } from "./nfc-cart"
import { NfcSign, Reveal, SectionHeading } from "./nfc-visuals"

export function NfcFaq() {
  return (
    <section id="faq" className="relative py-16 md:py-28 bg-white">
      <div className="container mx-auto px-4">
        <SectionHeading eyebrow="Preguntas frecuentes" title="Resolvé tus dudas" />
        <Reveal className="mt-8 md:mt-12 max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="rounded-3xl card-light px-5 md:px-8">
            {faqs.map((f) => (
              <AccordionItem key={f.question} value={f.question}>
                <AccordionTrigger className="py-5 text-base font-semibold text-[var(--ink)] hover:no-underline hover:text-[var(--accent)]">
                  {f.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm md:text-base leading-relaxed text-[var(--text-muted)]">
                  {f.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  )
}

export function NfcFinalCta() {
  const { whatsapp } = useCart()
  return (
    <section id="nfc-contacto" className="relative py-12 md:py-28 overflow-hidden" style={{ background: "var(--ink)" }}>
      <DarkShaderBackground className="nfc-shader" scrimOpacity={0.7} />
      <div className="container mx-auto px-4 relative z-10">
        <Reveal className="relative max-w-4xl mx-auto text-center rounded-[28px] md:rounded-[32px] border border-white/10 bg-white/[0.03] backdrop-blur-sm px-5 py-9 md:px-14 md:py-16">
          <div
            className="absolute inset-x-0 top-0 h-px"
            style={{ background: "linear-gradient(90deg, transparent, var(--lilac), transparent)" }}
          />
          <div className="mx-auto w-[100px] md:w-[120px] mb-6 md:mb-8 animate-float">
            <NfcSign compact />
          </div>

          <SectionHeading
            dark
            title="Tu próximo paso hacia una experiencia gastronómica más conectada."
            description="Sumá tecnología a tu restaurante y ofrecé una experiencia más simple, moderna y completa."
          />

          <div className="mt-7 md:mt-10 flex flex-col sm:flex-row justify-center gap-3 md:gap-4">
            <a
              href="#combos"
              className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-semibold uppercase tracking-wide text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              Elegir mi combo
            </a>
            <a
              href={waLink(whatsapp, "Hola! Quiero hablar con un asesor sobre Opus NFC para mi restaurante.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-base font-semibold uppercase tracking-wide text-white bg-[#25D366] hover:bg-[#1ebe5b] transition-colors"
            >
              <WhatsAppIcon className="w-5 h-5" />
              Hablar con un asesor
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
