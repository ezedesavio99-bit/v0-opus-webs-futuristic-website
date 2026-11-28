"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"

// The shader is decorative: its code is downloaded and started only once the page has loaded.
const ShaderBackground = dynamic(
  () => import("@/components/ui/shader-67130b9a").then((m) => m.ShaderBackground),
  { ssr: false },
)

/** True once the page finished loading, the browser is idle and the element is near the viewport. */
function useDeferredStart(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const [start, setStart] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!enabled || !element) return
    let timer: number | undefined
    let observer: IntersectionObserver | undefined

    const watch = () => {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return
          observer?.disconnect()
          setStart(true)
        },
        { rootMargin: "200px" },
      )
      observer.observe(element)
    }
    const schedule = () => {
      timer = window.setTimeout(watch, 1200)
    }

    if (document.readyState === "complete") schedule()
    else window.addEventListener("load", schedule, { once: true })

    return () => {
      window.removeEventListener("load", schedule)
      window.clearTimeout(timer)
      observer?.disconnect()
    }
  }, [ref, enabled])

  return start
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
  const start = useDeferredStart(ref, !reducedMotion)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReducedMotion(mq.matches)
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener("change", handler)
    return () => mq.removeEventListener("change", handler)
  }, [])

  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} aria-hidden>
      {!reducedMotion && start && (
        <div className="absolute inset-0 animate-in fade-in duration-1000">
          <ShaderBackground className="absolute inset-0 h-full w-full" />
        </div>
      )}
      <div className="absolute inset-0 bg-[var(--ink)]" style={{ opacity: reducedMotion ? 1 : scrimOpacity }} />
    </div>
  )
}
