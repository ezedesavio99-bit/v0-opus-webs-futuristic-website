import { Banknote, LayoutDashboard, Truck } from "lucide-react"

const perks = [
  { icon: Truck, title: "Envío gratis", text: "Te lo llevamos sin costo." },
  { icon: Banknote, title: "Abonás en la puerta", text: "Pagás cuando lo recibís." },
  { icon: LayoutDashboard, title: "Sistema administrativo incluido", text: "Sin costo extra ni mantenimiento." },
]

/** Free shipping, cash on delivery and the included admin panel, so nobody has to ask before writing. */
export function ConnectPerks({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  const dark = tone === "dark"
  return (
    <ul
      className={`grid grid-cols-2 gap-2 rounded-2xl p-2 ${
        dark ? "border border-white/15 bg-white/[0.06]" : "border border-emerald-200 bg-emerald-50/70"
      } ${className}`}
    >
      {perks.map(({ icon: Icon, title, text }) => (
        <li key={title} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 last:col-span-2 ${dark ? "bg-white/[0.06]" : "bg-white"}`}>
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
              dark ? "bg-emerald-400/15 text-emerald-300" : "bg-emerald-100 text-emerald-700"
            }`}
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden />
          </span>
          <span className="min-w-0 text-left leading-tight">
            <span className={`block text-sm font-bold ${dark ? "text-white" : "text-[var(--ink)]"}`}>{title}</span>
            <span className={`block text-xs ${dark ? "text-[var(--text-on-navy)]" : "text-[var(--text-muted)]"}`}>{text}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
