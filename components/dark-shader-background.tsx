"use client"

import { useEffect, useRef, useState } from "react"
// Imported directly (a few KB) so the background does not wait for a second download.
import { ShaderBackground } from "@/components/ui/shader-67130b9a"

/** True once the element is near the viewport, so sections far down do not start their canvas yet. */
function useNearViewport(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const [near, setNear] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!enabled || !element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        setNear(true)
      },
      { rootMargin: "200px" },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, enabled])

  return near
}

/**
 * Animated background for OpusWebs' dark ("ink") sections — Hero, FoodSystem,
 * the closing CTA, Footer. Light sections stay plain; this never renders there.
 * A dark scrim sits between the shader and the content so text keeps reading
 * against the shader's brighter (cyan/near-white) passes.
 */
export function DarkShaderBackground({
  className = "",
  scrimOpacity = 0.6,
}: {
  className?: string
  scrimOpacity?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [reducedMotion, setReducedMotion] = useState(false)
  const start = useNearViewport(ref, !reducedMotion)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReducedMotion(mq.matches)
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener("change", handler)
    return () => mq.removeEventListener("change", handler)
  }, [])

  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} aria-hidden>
      {/* First frame of the animation: it shows with the page, before any JavaScript runs. */}
      <div className="absolute inset-0 bg-cover bg-center bg-[url(/images/fondo-mobile.webp)] md:bg-[url(/images/fondo-desktop.webp)]" />
      {!reducedMotion && start && (
        <div className="absolute inset-0 animate-in fade-in duration-300">
          <ShaderBackground className="absolute inset-0 h-full w-full" />
        </div>
      )}
      <div className="absolute inset-0 bg-[var(--ink)]" style={{ opacity: reducedMotion ? 1 : scrimOpacity }} />
    </div>
  )
}
