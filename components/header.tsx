"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { Button } from "./ui-premium/button"

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/#foodsystem", label: "FoodSystem" },
  { href: "/opus-nfc", label: "Opus Connect" },
  { href: "/rubros", label: "Rubros" },
  { href: "/proceso", label: "Proceso" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/planes", label: "Planes" },
  { href: "/faq", label: "FAQ" },
]

/** `actions`: page-specific controls (the Opus NFC cart). Without it the header is unchanged. */
export function Header({ actions }: { actions?: React.ReactNode } = {}) {
  const pathname = usePathname()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Pages that open on a dark full-bleed hero get a transparent header until scroll;
  // the rest start on a light section, so the header is light from the first frame.
  const darkTop = pathname === "/" || pathname === "/opus-nfc"
  const light = isScrolled || !darkTop

  useEffect(() => {
    if (!darkTop) return
    const handleScroll = () => setIsScrolled(window.scrollY > 40)
    handleScroll()
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [darkTop])

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className="container mx-auto px-4 pt-4">
        <div
          className={`pointer-events-auto flex items-center justify-between transition-all duration-300 rounded-2xl ${
            light ? "glass px-5 py-3 shadow-premium" : "px-2 py-3"
          }`}
        >
          <Link href="/" className="flex items-center group">
            <Image
              src="/logo.webp"
              alt="OpusWebs"
              width={505}
              height={168}
              priority
              className={`h-14 w-auto transition-[filter] duration-300 ${
                light ? "drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)] drop-shadow-[0_2px_6px_rgba(0,0,0,0.25)]" : ""
              }`}
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-2.5 xl:px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  light
                    ? "text-[var(--text-muted)] hover:text-[var(--ink)] hover:bg-[var(--gray-100)]"
                    : "text-white/75 hover:text-white hover:bg-white/10"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {actions && (
            <div className={`ml-auto lg:ml-0 ${light ? "text-[var(--ink)]" : "text-white"}`}>{actions}</div>
          )}

          <div className={actions ? "hidden xl:block" : "hidden lg:block"}>
            <Button href="/faq" variant={light ? "primary" : "dark"} size="md" className="whitespace-nowrap">
              Quiero mi web
            </Button>
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`lg:hidden p-2 rounded-full ${light ? "text-[var(--ink)]" : "text-white"}`}
            aria-label={isMobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="pointer-events-auto lg:hidden mt-2 max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain rounded-2xl p-6 bg-white shadow-2xl border border-[var(--border-light)]">
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors py-2.5 text-base font-medium"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4">
              <Button href="/faq" variant="primary" className="w-full" onClick={() => setIsMobileMenuOpen(false)}>
                Quiero mi web
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
