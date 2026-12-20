"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"

// Computers only: phones never download it.
const ShaderBackground = dynamic(() => import("@/components/ui/shader-67130b9a").then((m) => m.ShaderBackground), { ssr: false })

/**
 * The shader repaints every pixel on each frame, which freezes phones and weak graphics chips.
 * It runs only on computers, and is dropped if the page cannot keep up with it.
 */
function useCanRunShader() {
  const [can, setCan] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)")
    const update = () => setCan(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  return can
}

/** Turns true if, once running, the page stays under ~30 frames per second. */
function useTooSlow(running: boolean) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!running) return
    let raf = 0
    let frames = 0
    let from = 0
    const tick = (now: number) => {
      from ||= now
      frames++
      if (now - from < 1500) raf = requestAnimationFrame(tick)
      else if (frames < 45) setSlow(true)
    }
    // Leaves out the page's own start-up work.
    const timer = window.setTimeout(() => (raf = requestAnimationFrame(tick)), 1500)
    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
  }, [running])
  return slow
}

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
  const canRun = useCanRunShader()
  const near = useNearViewport(ref, canRun)
  const slow = useTooSlow(canRun && near)
  const still = "absolute -inset-[12%] bg-cover bg-center bg-[url(/images/fondo-mobile.webp)] md:bg-[url(/images/fondo-desktop.webp)]"

  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} aria-hidden>
      {/* The shader's first frame, drifting over its mirror image. Shows with the page and costs almost nothing to move. */}
      <div className={`${still} animate-drift`} />
      <div className={`${still} animate-drift-mirror`} />
      {canRun && near && !slow && (
        <div className="absolute inset-0 animate-in fade-in duration-700">
          <ShaderBackground className="absolute inset-0 h-full w-full" />
        </div>
      )}
      <div className="absolute inset-0 bg-[var(--ink)]" style={{ opacity: scrimOpacity }} />
    </div>
  )
}
