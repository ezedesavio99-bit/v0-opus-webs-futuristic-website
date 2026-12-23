"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { ArrowDown, ArrowRight, Check, Play } from "lucide-react"
import type { Content, Feature } from "@/lib/opus-connect/schema"
import { Dish } from "../opus-nfc/nfc-dishes"
import { DigitalCard, cardActions } from "../opus-nfc/nfc-digital-card"
import { IdleScreen, LoadingScreen, NfcSign, Phone, useOnScreen, usePhaseSequence } from "../opus-nfc/nfc-visuals"
import { ConnectIcon } from "./connect-icons"
import { ConnectPerks } from "./connect-perks"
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
 * The player (heavy on YouTube/Vimeo) is downloaded only when the visitor asks for the video.
 */
function Video({ url, title, playing, onPlay }: { url: string; title: string; playing: boolean; onPlay: () => void }) {
  const className = "block w-full aspect-video rounded-[18px] sm:rounded-3xl bg-black"
  if (!url) {
    return (
      <div className={`${className} flex flex-col items-center justify-center gap-3 text-white`}>
        <Play className="h-9 w-9 fill-current" aria-hidden />
        <p className="text-sm text-white/70">Video próximamente</p>
      </div>
    )
  }
  const embed = embedded(url)
  if (playing) {
    return embed ? (
      <iframe src={embed.player} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className={className} />
    ) : (
      <video src={url} controls autoPlay playsInline className={className} />
    )
  }
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`Reproducir video: ${title}`}
      className={`${className} group relative flex items-center justify-center overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--brass)]`}
    >
      {!embed && <video src={url} muted playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />}
      {embed?.thumbnail && (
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
      <span className="absolute inset-0 bg-[var(--navy)]/10 transition-colors group-hover:bg-transparent" />
      <span
        className="connect-pulse flex h-[72px] w-[72px] sm:h-24 sm:w-24 items-center justify-center rounded-full bg-[var(--brass)] text-[var(--navy)] shadow-[0_16px_40px_-10px_rgba(0,0,0,0.6)]"
        style={{ "--halo": "var(--brass)", "--halo-x": 1.7, "--halo-y": 1.7 } as React.CSSProperties}
      >
        <Play className="h-8 w-8 sm:h-10 sm:w-10 translate-x-0.5 fill-current" aria-hidden />
      </span>
    </button>
  )
}

/** Hand-drawn arrow from the cue down to the video. */
function CueArrow() {
  return (
    <svg viewBox="0 0 48 60" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="connect-nudge h-12 w-10 sm:h-14" aria-hidden>
      <path d="M10 4c22 4 28 22 17 48" />
      <path d="M15 42l11 12 13-9" />
    </svg>
  )
}

const nextSteps = ["Respondés unas preguntas sobre tu negocio", "Ves el pack recomendado y su precio", "Nos enviás la propuesta por WhatsApp"]

export function ConnectHero({ content, features, onStart }: { content: Content; features: Feature[]; onStart: () => void }) {
  const videoRef = useRef<HTMLElement>(null)
  const [playing, setPlaying] = useState(false)
  // The words after the first comma carry the promise: they get the brand colour.
  const comma = content.heroTitle.indexOf(",") + 1
  const offered = features.filter((f) => f.availability !== "hidden")

  const watch = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    videoRef.current?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" })
    setPlaying(true)
  }

  return (
    <>
      <section className="container mx-auto px-5 pb-10 pt-2 sm:pt-6 lg:min-h-[calc(100dvh-9rem)] grid lg:grid-cols-[1.05fr_1fr] lg:grid-rows-[1fr_auto_auto_1fr] gap-x-10 items-center">
        <div className="lg:col-start-1 lg:row-start-2 text-center lg:text-left">
          <h1 className="font-display font-bold text-[33px] sm:text-[54px] xl:text-[66px] text-[var(--ink)] leading-[1.03] tracking-[-0.03em] text-balance">
            {content.heroTitle.slice(0, comma)}
            <span className={comma ? "text-[var(--accent)]" : ""}>{content.heroTitle.slice(comma)}</span>
          </h1>
          {content.heroSubtitle && (
            <p className="mt-3 lg:mt-6 text-[15px] sm:text-xl text-[var(--text-muted)] leading-relaxed max-w-xl mx-auto lg:mx-0 text-pretty">
              {content.heroSubtitle}
            </p>
          )}
        </div>

        <div className="relative mt-4 lg:mt-0 lg:col-start-2 lg:row-start-1 lg:row-span-4">
          <div
            aria-hidden
            className="connect-rings pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] sm:h-[860px] sm:w-[860px] -translate-x-1/2 -translate-y-1/2"
            style={{ "--ring-line": "rgba(23,105,224,0.16)" } as React.CSSProperties}
          />
          <NfcScene cover={content.phoneCover} />
        </div>

        {content.videoUrl && (
          <div className="mt-5 lg:mt-9 lg:col-start-1 lg:row-start-3 flex justify-center lg:justify-start">
            <button
              type="button"
              onClick={watch}
              className="group inline-flex items-center gap-4 rounded-full border border-[var(--border-light-strong)] bg-white py-2 pl-2 pr-6 text-base sm:text-lg font-semibold text-[var(--ink)] shadow-[0_18px_40px_-20px_rgba(11,29,58,0.45)] transition-colors hover:border-[var(--ink)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent)]/30"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--brass)]">
                <Play className="h-5 w-5 translate-x-px fill-current" aria-hidden />
              </span>
              {content.heroVideoLabel}
              <ArrowDown className="connect-nudge h-5 w-5 text-[var(--accent)]" aria-hidden />
            </button>
          </div>
        )}
      </section>

      <section
        ref={videoRef}
        aria-labelledby="vsl-title"
        className="relative overflow-hidden rounded-t-[32px] sm:rounded-t-[56px] bg-[var(--navy)] text-white"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(ellipse 70% 55% at 50% 42%, rgba(23,105,224,0.5) 0%, transparent 100%)" }}
        />
        <div
          aria-hidden
          className="connect-rings pointer-events-none absolute left-1/2 top-[42%] h-[1400px] w-[1400px] -translate-x-1/2 -translate-y-1/2"
          style={{ "--ring-line": "rgba(150,195,255,0.13)" } as React.CSSProperties}
        />
        <div className="container relative mx-auto max-w-4xl px-5 pb-16 pt-12 sm:pb-24 sm:pt-16 text-center">
          <h2 id="vsl-title" className="font-display font-bold text-[28px] sm:text-5xl leading-[1.06] tracking-[-0.025em] text-balance">
            {content.videoTitle}
          </h2>
          {content.videoUrl && content.videoCue && (
            <div className={`mt-4 flex items-start justify-center gap-2 text-[var(--brass)] transition-opacity ${playing ? "opacity-0" : ""}`}>
              <p className="text-base sm:text-lg font-semibold">{content.videoCue}</p>
              <CueArrow />
            </div>
          )}
          <div className="mt-3 rounded-[24px] sm:rounded-[32px] border border-white/15 bg-white/[0.07] p-1.5 sm:p-2 shadow-[0_50px_100px_-30px_rgba(0,0,0,0.75)]">
            <Video url={content.videoUrl} title={content.videoTitle} playing={playing} onPlay={() => setPlaying(true)} />
          </div>
          <ConnectPerks tone="dark" className="mx-auto mt-5 max-w-xl" />

          <button type="button" onClick={onStart} className={`${primaryCta} connect-pulse mt-10 sm:mt-12 w-full sm:w-auto sm:!px-10 sm:!py-5 sm:!text-lg`}>
            {content.heroCta}
            <ArrowRight className="w-5 h-5 shrink-0" aria-hidden />
          </button>
          {content.heroNote && <p className="mt-5 text-[15px] text-[var(--text-on-navy)]">{content.heroNote}</p>}

          <ol className="mt-12 grid gap-4 border-t border-white/15 pt-8 text-left sm:grid-cols-3 sm:gap-8">
            {nextSteps.map((text, i) => (
              <li key={text} className="flex items-baseline gap-3 text-[15px] leading-snug text-[var(--text-on-navy)]">
                <span className="font-display text-2xl font-bold text-white">{i + 1}</span>
                {text}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {offered.length > 0 && (
        <section aria-labelledby="features-title" className="bg-white">
          <div className="container mx-auto grid max-w-6xl gap-x-16 gap-y-6 px-5 py-14 sm:py-24 lg:grid-cols-[0.8fr_1.2fr]">
            <h2
              id="features-title"
              className="font-display font-bold text-[28px] sm:text-5xl text-[var(--ink)] leading-[1.06] tracking-[-0.025em] text-balance lg:sticky lg:top-12 lg:self-start"
            >
              {content.featuresTitle}
            </h2>
            <ul className="divide-y divide-[var(--border-light)]">
              {offered.map((f) => (
                <li key={f.id} className="flex gap-4 py-5 first:pt-1 sm:gap-6">
                  <ConnectIcon name={f.icon} className="mt-0.5 h-6 w-6 shrink-0 text-[var(--accent)]" />
                  <div>
                    <h3 className="text-lg font-semibold leading-snug text-[var(--ink)]">
                      {f.label}
                      {f.availability === "addon" && <span className="ml-2 text-sm font-normal text-[var(--text-muted)]">Se cotiza aparte</span>}
                    </h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-[var(--text-muted)]">{f.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}
