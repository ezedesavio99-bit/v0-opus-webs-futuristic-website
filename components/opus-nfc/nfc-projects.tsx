"use client"

import Image from "next/image"
import { ExternalLink } from "lucide-react"
import { Reveal, SectionHeading } from "./nfc-visuals"

// Real gastronomy websites from the OpusWebs portfolio (web projects, not NFC installations).
const projects = [
  { name: "Tatín Parrilla", type: "Parrilla", image: "tatin-parrilla", url: "https://v0-tatin-parrilla-website.vercel.app/" },
  { name: "Totore Pizzas", type: "Pizzería", image: "totore-pizzas", url: "https://totorepizzas.vercel.app/" },
  { name: "Namaka", type: "Sushi", image: "namaka", url: "https://namakabolws.vercel.app/" },
  { name: "Crumbs", type: "Café y restaurante", image: "crumbs", url: "https://crumbsres.vercel.app/" },
  { name: "Kosher Winery", type: "Bodega", image: "kosher-winery", url: "https://kosherr-winery.vercel.app/" },
  { name: "Brunis Catering", type: "Catering", image: "brunis-catering", url: "https://brunis-blond.vercel.app/" },
]

export function NfcProjects() {
  return (
    <section id="proyectos" className="relative py-16 md:py-28 bg-[var(--surface)] border-y border-[var(--border-light)]">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Experiencia en gastronomía"
          title="Ya creamos presencia digital para negocios gastronómicos"
          description="Proyectos web reales desarrollados por OpusWebs."
        />
        <ul className="mt-10 md:mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 max-w-6xl mx-auto">
          {projects.map((p, i) => (
            <li key={p.name}>
              <Reveal delay={(i % 3) * 0.07}>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-2xl card-light hover:shadow-premium-hover transition-shadow"
                >
                  <div className="relative aspect-[16/8] overflow-hidden bg-[var(--gray-100)]">
                    <Image
                      src={`/images/opus-nfc/${p.image}.webp`}
                      alt={`Sitio web de ${p.name}`}
                      fill
                      loading="lazy"
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div>
                      <h3 className="font-display font-semibold text-[var(--ink)]">{p.name}</h3>
                      <p className="text-xs text-[var(--text-muted)]">{p.type} · Sitio web</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[var(--gray-400)] group-hover:text-[var(--accent)]" />
                  </div>
                </a>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
