"use client"

import { motion, useInView } from "framer-motion"
import { useRef } from "react"
import { MagneticButton } from "./magnetic-button"
import { Button } from "./ui-premium/button"
import { DarkShaderBackground } from "./dark-shader-background"
import { WhatsAppIcon } from "./whatsapp-icon"
import { whatsappUrl } from "@/lib/whatsapp"

export function CTASection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <section ref={ref} className="relative py-24 md:py-32 overflow-hidden" style={{ background: "var(--ink)" }}>
      <DarkShaderBackground scrimOpacity={0.6} />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto"
        >
          <h2 className="font-display font-bold text-3xl md:text-4xl lg:text-5xl text-white mb-6 leading-tight">
            Si querés una web común, no es acá.
          </h2>
          <p className="text-xl text-[var(--text-on-dark-muted)] mb-10">
            Si querés una web que represente tu nivel, hablemos.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <MagneticButton>
              <Button href="#contacto" size="lg" className="w-full sm:w-auto">
                Quiero mi OpusWeb
              </Button>
            </MagneticButton>
            <MagneticButton>
              <a
                href={whatsappUrl("Hola! Quiero una web para mi negocio.")}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-semibold text-white bg-[#25D366] hover:bg-[#1ebe5b] transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5" />
                Comunicarse por WhatsApp
              </a>
            </MagneticButton>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
