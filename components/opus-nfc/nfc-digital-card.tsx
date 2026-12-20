"use client"

import type React from "react"
import { motion } from "framer-motion"
import { BookOpen, CalendarCheck, Instagram, MessageCircle, Star, Wifi } from "lucide-react"
import { Dish, type DishKind } from "./nfc-dishes"

export type CardAction = "carta" | "wifi" | "resenas" | "reservas" | "whatsapp" | "instagram"

export const cardActions: { id: CardAction; label: string; icon: React.ElementType; color: string }[] = [
  { id: "carta", label: "Ver carta", icon: BookOpen, color: "#d97706" },
  { id: "wifi", label: "Wi-Fi", icon: Wifi, color: "#0284c7" },
  { id: "resenas", label: "Reseñas", icon: Star, color: "#ca8a04" },
  { id: "reservas", label: "Reservar", icon: CalendarCheck, color: "#7f3fbf" },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle, color: "#16a34a" },
  { id: "instagram", label: "Instagram", icon: Instagram, color: "#db2777" },
]

/** The restaurant's Digital Card as the diner sees it. Interactive only when `onSelect` is given. */
export function DigitalCard({
  name = "Tu Restaurante",
  tagline = "Cocina · Bar · Café",
  dish = "pizza",
  visible = cardActions.length,
  brand = "Opus NFC",
  cover = null,
  onSelect,
}: {
  name?: string
  tagline?: string
  dish?: DishKind
  /** How many buttons are already revealed (used by animations). */
  visible?: number
  brand?: string
  /** Photo shown instead of the illustrated dish. */
  cover?: string | null
  onSelect?: (action: CardAction) => void
}) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="absolute inset-0 flex flex-col bg-[#0f0d14] text-white">
      <div className="relative h-[34%] shrink-0">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <Dish kind={dish} className="absolute inset-0" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0d14] via-transparent to-black/20" />
      </div>
      <div className="relative -mt-8 flex-1 flex flex-col items-center px-2">
        <div className="w-14 h-14 rounded-full border-2 border-white/80 bg-[#17141f] flex items-center justify-center font-display font-bold text-sm">
          {initials}
        </div>
        <p className="mt-1.5 font-display font-bold text-sm text-center leading-tight">{name}</p>
        <p className="text-[9px] text-white/55">{tagline}</p>

        <div className="mt-3 grid grid-cols-2 gap-1.5 w-full">
          {cardActions.map((action, i) => {
            const shown = i < visible
            const content = (
              <>
                <span className="w-5 h-5 shrink-0 rounded-md flex items-center justify-center" style={{ background: action.color }}>
                  <action.icon className="w-3 h-3 text-white" />
                </span>
                <span className="text-[8.5px] font-semibold whitespace-nowrap">{action.label}</span>
              </>
            )
            const classes =
              "flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.07] px-1.5 py-2 text-left"
            return (
              <motion.div
                key={action.id}
                initial={false}
                animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 10, scale: shown ? 1 : 0.92 }}
                transition={{ duration: 0.35 }}
              >
                {onSelect ? (
                  <button
                    type="button"
                    onClick={() => onSelect(action.id)}
                    className={`${classes} w-full hover:bg-white/[0.14] hover:border-white/25 active:scale-95 transition`}
                  >
                    {content}
                  </button>
                ) : (
                  <div className={classes}>{content}</div>
                )}
              </motion.div>
            )
          })}
        </div>
        <p className="mt-auto mb-2.5 text-[8px] text-white/35">Digital Card por {brand}</p>
      </div>
    </div>
  )
}
