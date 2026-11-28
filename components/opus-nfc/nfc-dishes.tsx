/** Lightweight top-down dish illustrations (inline SVG, no image downloads). */
export type DishKind = "pizza" | "sushi" | "burger" | "coffee" | "salad" | "grill" | "beer" | "cocktail" | "dessert"

const backgrounds: Record<DishKind, [string, string]> = {
  pizza: ["#4a1d14", "#1d0c08"],
  sushi: ["#1c2430", "#0b0e14"],
  burger: ["#4a2c10", "#1c1006"],
  coffee: ["#3d2a1e", "#17100b"],
  salad: ["#1f3a26", "#0c170f"],
  grill: ["#42201a", "#160a08"],
  beer: ["#4a3608", "#1b1303"],
  cocktail: ["#3a1744", "#14081a"],
  dessert: ["#47182c", "#1a0910"],
}

const ring = (count: number, radius: number, offset = 0) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + offset
    return [+(50 + Math.cos(angle) * radius).toFixed(2), +(50 + Math.sin(angle) * radius).toFixed(2)] as const
  })

const plate = (
  <>
    <circle cx="50" cy="52" r="40" fill="#000" opacity="0.28" />
    <circle cx="50" cy="50" r="40" fill="#eeeae4" />
    <circle cx="50" cy="50" r="32" fill="#faf8f4" />
  </>
)

function Food({ kind }: { kind: DishKind }) {
  switch (kind) {
    case "pizza":
      return (
        <>
          {plate}
          <circle cx="50" cy="50" r="35" fill="#d99a4a" />
          <circle cx="50" cy="50" r="29" fill="#b7321f" />
          {ring(6, 17, 0.3).map(([x, y]) => (
            <circle key={`m${x}`} cx={x} cy={y} r="7.5" fill="#f6e7bd" />
          ))}
          <circle cx="50" cy="50" r="7" fill="#f6e7bd" />
          {ring(5, 12, 1).map(([x, y]) => (
            <ellipse key={`b${x}`} cx={x} cy={y} rx="4.5" ry="2.4" fill="#3c7a34" transform={`rotate(35 ${x} ${y})`} />
          ))}
        </>
      )
    case "sushi":
      return (
        <>
          <rect x="10" y="22" width="80" height="58" rx="6" fill="#000" opacity="0.35" />
          <rect x="10" y="19" width="80" height="58" rx="6" fill="#26262b" />
          {[24, 41, 58].map((x) => (
            <g key={x}>
              <circle cx={x + 8} cy="36" r="8" fill="#15251c" />
              <circle cx={x + 8} cy="36" r="6" fill="#f7f4ec" />
              <circle cx={x + 8} cy="36" r="2.8" fill="#f0764a" />
              <rect x={x} y="52" width="14" height="17" rx="6" fill="#f7f4ec" />
              <rect x={x + 1} y="50" width="12" height="15" rx="5" fill="#ee7b52" />
              <path d={`M${x + 3} 54l8-2M${x + 3} 59l8-2`} stroke="#ffc2a6" strokeWidth="1.2" />
            </g>
          ))}
          <circle cx="81" cy="64" r="5" fill="#86ad47" />
        </>
      )
    case "burger":
      return (
        <>
          {plate}
          <ellipse cx="50" cy="68" rx="27" ry="7" fill="#c9852f" />
          <rect x="22" y="56" width="56" height="10" rx="5" fill="#5b2d17" />
          <path d="M22 56h56l-8 8-6-6-9 7-8-6z" fill="#f4b93c" />
          <path d="M21 52q7 7 14 1t15 1 15-1 14-1v-4H21z" fill="#62a23a" />
          <path d="M23 49c0-17 12-25 27-25s27 8 27 25z" fill="#dd9a42" />
          {[
            [40, 33],
            [52, 29],
            [61, 38],
            [47, 41],
            [34, 42],
          ].map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.8" ry="1.1" fill="#fbe5b4" />
          ))}
        </>
      )
    case "coffee":
      return (
        <>
          {plate}
          <circle cx="50" cy="50" r="24" fill="#fff" stroke="#ded8cf" strokeWidth="1.5" />
          <path d="M72 42a9 9 0 0 1 0 16" fill="none" stroke="#fff" strokeWidth="5" />
          <circle cx="50" cy="50" r="19" fill="#9a5b2e" />
          <path d="M50 62c-14-9-13-20-6-21 3 0 5 2 6 4 1-2 3-4 6-4 7 1 8 12-6 21z" fill="#f1dbbd" />
        </>
      )
    case "salad":
      return (
        <>
          {plate}
          {ring(8, 15).map(([x, y], i) => (
            <circle key={`l${i}`} cx={x} cy={y} r="11" fill={i % 2 ? "#5f9e3c" : "#7fbf4d"} />
          ))}
          <circle cx="50" cy="50" r="12" fill="#6cae43" />
          {ring(5, 14, 0.5).map(([x, y]) => (
            <circle key={`t${x}`} cx={x} cy={y} r="4.5" fill="#d8412f" />
          ))}
          {ring(4, 7, 1.2).map(([x, y]) => (
            <rect key={`q${x}`} x={x - 3} y={y - 3} width="6" height="6" rx="1" fill="#f8f3e4" />
          ))}
        </>
      )
    case "grill":
      return (
        <>
          {plate}
          <path d="M27 45c2-15 24-19 36-10s13 24-2 30-37-4-34-20z" fill="#6d2f1c" />
          <path d="M33 44l25 22M41 36l26 22M29 55l15 13" stroke="#2e120a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="68" cy="33" r="7" fill="#7fbf4d" />
          <circle cx="75" cy="42" r="5" fill="#d8412f" />
        </>
      )
    case "beer":
      return (
        <>
          <path d="M66 40h6a10 10 0 0 1 0 28h-6" fill="none" stroke="#f3e2b0" strokeWidth="5" />
          <rect x="30" y="30" width="38" height="54" rx="6" fill="#e8a317" />
          <path d="M38 38v38M49 38v38M59 38v38" stroke="#f9c849" strokeWidth="4" strokeLinecap="round" />
          {ring(5, 14, 0).map(([x], i) => (
            <circle key={`f${x}`} cx={32 + i * 9} cy={i % 2 ? 27 : 31} r="8" fill="#fff8e7" />
          ))}
        </>
      )
    case "cocktail":
      return (
        <>
          <path d="M22 24h56L50 56z" fill="#e8e0f2" opacity="0.35" />
          <path d="M29 32h42L50 55z" fill="#d6468a" />
          <path d="M50 55v26M36 82h28" stroke="#e8e0f2" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M62 14L52 40" stroke="#c4a1ef" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="73" cy="25" r="9" fill="#f5b400" />
          <circle cx="73" cy="25" r="6" fill="#ffd964" />
        </>
      )
    case "dessert":
      return (
        <>
          {plate}
          <path d="M28 66l22-38 24 38z" fill="#f3dca4" />
          <path d="M28 66h46v7H28z" fill="#a8652f" />
          <path d="M39 47l11-19 12 19q-6 6-11 1-6 6-12-1z" fill="#8c1f3f" />
          <circle cx="50" cy="29" r="5" fill="#d8264f" />
        </>
      )
  }
}

export function Dish({ kind, className = "" }: { kind: DishKind; className?: string }) {
  const [from, to] = backgrounds[kind]
  return (
    <div className={`overflow-hidden ${className}`} style={{ background: `radial-gradient(circle at 30% 20%, ${from}, ${to})` }}>
      <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden>
        <Food kind={kind} />
      </svg>
    </div>
  )
}

export const dishKinds = Object.keys(backgrounds) as DishKind[]
