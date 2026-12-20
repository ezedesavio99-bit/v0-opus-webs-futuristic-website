const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent)]/30"

export const primaryCta = `${base} px-4 sm:px-7 py-4 text-[15px] sm:text-base text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] shadow-[0_14px_30px_-12px_rgba(23,105,224,0.6),inset_0_1px_0_rgba(255,255,255,0.28)] disabled:bg-[var(--gray-200)] disabled:text-[var(--gray-500)] disabled:shadow-none`

export const quietButton = `${base} px-3 sm:px-5 py-4 text-[15px] sm:text-base text-[var(--text-muted)] hover:text-[var(--ink)] hover:bg-[var(--gray-100)]`

/** Dark enough green for white text to stay readable. */
export const whatsappCta = `${base} px-6 py-4 text-base text-white bg-[#128040] hover:bg-[#0e6a34] shadow-[0_14px_30px_-12px_rgba(18,128,64,0.6)]`
