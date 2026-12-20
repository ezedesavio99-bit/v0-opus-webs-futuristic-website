"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowRight, Check, Play } from "lucide-react"
import type { Content } from "@/lib/opus-connect/schema"
import { Dish } from "../opus-nfc/nfc-dishes"
import { DigitalCard, cardActions } from "../opus-nfc/nfc-digital-card"
import { IdleScreen, LoadingScreen, NfcSign, Phone, useOnScreen, usePhaseSequence } from "../opus-nfc/nfc-visuals"
import { primaryCta } from "./styles"

/** The original Opus NFC scene: a phone approaches the sign and the Digital Card opens. */
function NfcScene({ cover }: { cover: string | null }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useOnScreen(ref, "-80px")
  const [reduced, setReduced] = useState(false)
  const [runId, setRunId] = useState(0)
  const [started, setStarted] = useState(false)
  // 0 apart · 1 approach · 2 detect · 3 loading · 4 card · 5..10 options
  const phase = usePhaseSequence([900, 1100, 1300, 800, 500, 260, 260, 260, 260, 260], started, reduced, runId)
  const finished = phase >= 10

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  }, [])

  useEffect(() => {
    if (inView) setStarted(true)
  }, [inView])

  // Replays while the scene is on screen.
  useEffect(() => {
    if (!finished || !inView || reduced) return
    const timer = setTimeout(() => setRunId((r) => r + 1), 5000)
    return () => clearTimeout(timer)
  }, [finished, inView, reduced])

  const screen = phase < 3 ? "idle" : phase === 3 ? "loading" : "card"

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Un celular se acerca a un cartel Opus Connect sobre la mesa y abre la carta, las reservas, el Wi-Fi y las reseñas del restaurante"
      className="relative h-[372px] sm:h-[500px] lg:h-[540px] max-w-[500px] w-full mx-auto"
    >
      <div
        className="absolute left-1/2 top-[45%] -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] rounded-full"
        style={{ background: "radial-gradient(circle, var(--glow) 0%, transparent 68%)" }}
      />
      {/* table top */}
      <div
        className="absolute inset-x-0 sm:-inset-x-6 bottom-0 h-[32%] rounded-[50%]"
        style={{
          background: "radial-gradient(ellipse at 50% 15%, #ffffff 0%, #eef4fa 55%, #d9e5f0 100%)",
          boxShadow: "0 28px 50px -22px rgba(23,80,140,0.35), 0 2px 0 #fff inset",
        }}
      />
      {/* plate and glass */}
      <div
        className="absolute left-[34%] sm:left-[38%] bottom-1 w-[96px] sm:w-[136px]"
        style={{ transform: "perspective(500px) rotateX(58deg)" }}
      >
        <Dish kind="pizza" className="aspect-square rounded-full ring-4 ring-white" />
      </div>
      <div className="absolute left-1 bottom-[4%] w-[34px] h-[52px] sm:w-[46px] sm:h-[72px] rounded-b-2xl rounded-t-md border border-[#b9cfe2] bg-white/60 overflow-hidden">
        <div className="absolute bottom-0 inset-x-0 h-[62%] bg-gradient-to-t from-[#38bdf8]/70 to-[#bae6fd]/70" />
      </div>

      <div className="absolute left-[8%] sm:left-[7%] bottom-[17%] w-[130px] sm:w-[190px]">
        <div style={{ transform: "perspective(1000px) rotateY(14deg)" }}>
          <NfcSign waves={phase === 2 || phase === 3} tint="#1769e0" brand="OPUS CONNECT" />
        </div>
      </div>

      {phase >= 2 && phase < 5 && (
        <p className="animate-fade-in absolute left-2 top-4 z-20 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)] shadow-xl">
          <span className="w-4 h-4 rounded-full bg-[#22c55e] flex items-center justify-center">
            <Check className="w-2.5 h-2.5 text-white" strokeWidth={3.5} />
          </span>
          NFC detectado
        </p>
      )}

      <div
        className="absolute right-0 top-0 z-10 will-change-transform"
        style={{
          transform:
            phase === 0
              ? "translate(24px, -6px) rotate(10deg)"
              : phase < 4
                ? "translate(-34px, 44px) rotate(-12deg)"
                : "translate(-2px, 4px) rotate(-2deg)",
          transition: "transform 1s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <Phone className="scale-[0.82] origin-top-right sm:scale-100">
          {/* The card is laid out from the start, so showing it mid-animation costs only a fade. */}
          <div
            className="absolute inset-0 transition-opacity duration-300 [contain:strict]"
            style={{ opacity: screen === "card" ? 1 : 0 }}
          >
            <DigitalCard brand="OPUS CONNECT" cover={cover} visible={reduced ? cardActions.length : phase - 4} />
          </div>
          {screen !== "card" && (
            <div key={screen} className="animate-fade-in absolute inset-0 [contain:strict]">
              {screen === "idle" ? <IdleScreen /> : <LoadingScreen />}
            </div>
          )}
        </Phone>
      </div>
    </div>
  )
}

/** Player address and thumbnail for YouTube and Vimeo links; null means a direct video file. */
function embedded(url: string) {
  const youtube = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{6,})/)
  if (youtube)
    return {
      player: `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&rel=0&playsinline=1`,
      thumbnail: `https://i.ytimg.com/vi/${youtube[1]}/`,
    }
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return { player: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1`, thumbnail: null }
  return null
}

/**
 * Space for the sales video (VSL). It keeps its place while there is no link yet.
 * YouTube/Vimeo players are heavy, so they are downloaded only when the visitor presses play.
 */
function Video({ url, title }: { url: string; title: string }) {
  const [playing, setPlaying] = useState(false)
  const className = "block w-full aspect-video rounded-2xl bg-[var(--ink)] shadow-premium"
  const playIcon = (
    <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-black/60 text-white">
      <Play className="h-7 w-7 translate-x-0.5 fill-current" aria-hidden />
    </span>
  )
  if (!url) {
    return (
      <div className={`${className} flex flex-col items-center justify-center gap-3`}>
        {playIcon}
        <p className="text-sm text-white/70">Video próximamente</p>
      </div>
    )
  }
  const embed = embedded(url)
  if (!embed) return <video src={url} controls playsInline preload="metadata" className={className} />
  if (playing) {
    return <iframe src={embed.player} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className={className} />
  }
  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Reproducir video: ${title}`}
      className={`${className} group relative flex items-center justify-center overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent)]/40`}
    >
      {embed.thumbnail && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`${embed.thumbnail}maxresdefault.jpg`}
          alt=""
          loading="lazy"
          decoding="async"
          // Not every video has the large thumbnail.
          onError={(e) => {
            if (!e.currentTarget.src.endsWith("hqdefault.jpg")) e.currentTarget.src = `${embed.thumbnail}hqdefault.jpg`
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <span className="relative transition-transform group-hover:scale-110">{playIcon}</span>
    </button>
  )
}

export function ConnectHero({ content, onStart }: { content: Content; onStart: () => void }) {
  return (
    <>
    <section className="container mx-auto px-5 pb-8 pt-2 sm:pt-6 lg:min-h-[calc(100dvh-8rem)] grid lg:grid-cols-[1.05fr_1fr] lg:grid-rows-[1fr_auto_auto_1fr] gap-x-10 items-center">
      <div className="lg:col-start-1 lg:row-start-2 text-center lg:text-left">
        <h1 className="font-display font-bold text-[30px] sm:text-5xl xl:text-[58px] text-[var(--ink)] leading-[1.08] tracking-tight text-balance">
          {content.heroTitle}
        </h1>
        {content.heroSubtitle && (
          <p className="mt-3 lg:mt-6 text-[15px] sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-xl mx-auto lg:mx-0">
            {content.heroSubtitle}
          </p>
        )}
      </div>

      <div className="mt-4 lg:mt-0 lg:col-start-2 lg:row-start-1 lg:row-span-4">
        <NfcScene cover={content.phoneCover} />
      </div>

      <div className="mt-5 lg:mt-9 lg:col-start-1 lg:row-start-3 flex flex-col items-center lg:items-start gap-3">
        <button type="button" onClick={onStart} className={`${primaryCta} w-full sm:w-auto`}>
          {content.heroCta}
          <ArrowRight className="w-5 h-5 shrink-0" aria-hidden />
        </button>
        <p className="text-sm text-[var(--text-muted)]">{content.heroNote}</p>
      </div>
    </section>

    <section aria-labelledby="vsl-title" className="container mx-auto max-w-4xl px-5 py-12 sm:py-20 text-center">
      <h2
        id="vsl-title"
        className="font-display font-bold text-2xl sm:text-4xl text-[var(--ink)] leading-tight tracking-tight text-balance"
      >
        {content.videoTitle}
      </h2>
      <div className="mt-6 sm:mt-8">
        <Video key={content.videoUrl} url={content.videoUrl} title={content.videoTitle} />
      </div>
      <button type="button" onClick={onStart} className={`${primaryCta} mt-8 w-full sm:w-auto`}>
        {content.heroCta}
        <ArrowRight className="w-5 h-5 shrink-0" aria-hidden />
      </button>
    </section>
    </>
  )
}
