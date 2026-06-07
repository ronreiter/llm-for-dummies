import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

/** A labelled section card used inside chapters. */
export function Panel({
  title,
  hint,
  children,
}: {
  title?: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div className="card">
      {title && (
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-accent2">{title}</h3>
          {hint && <span className="text-xs text-slate-400">{hint}</span>}
        </div>
      )}
      {children}
    </div>
  )
}

/** A coloured token/word chip. */
export function Chip({
  children,
  color = '#7c5cff',
  active,
  onClick,
  title,
}: {
  children: ReactNode
  color?: string
  active?: boolean
  onClick?: () => void
  title?: string
}) {
  return (
    <motion.button
      layout
      type="button"
      title={title}
      onClick={onClick}
      whileHover={onClick ? { y: -2 } : undefined}
      className="chip select-none"
      style={{
        background: active ? color : `${color}22`,
        color: active ? '#0b0f1a' : '#e7ecf6',
        border: `1px solid ${color}66`,
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      {children}
    </motion.button>
  )
}

/** A small key/value callout. */
export function Callout({ emoji, children }: { emoji: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-edge bg-panel2/60 p-4 text-sm leading-relaxed text-slate-200">
      <span className="text-xl leading-none">{emoji}</span>
      <div>{children}</div>
    </div>
  )
}

/** A coloured numeric vector display. */
export function Vector({ values, scale = 1 }: { values: number[]; scale?: number }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {values.map((v, i) => {
        const norm = Math.max(-1, Math.min(1, v / scale))
        const bg =
          norm >= 0
            ? `rgba(52,211,153,${0.15 + norm * 0.6})`
            : `rgba(251,113,133,${0.15 + Math.abs(norm) * 0.6})`
        return (
          <div
            key={i}
            className="flex h-9 w-12 items-center justify-center rounded-md font-mono text-xs"
            style={{ background: bg, border: '1px solid #2a3552' }}
          >
            {v.toFixed(2)}
          </div>
        )
      })}
    </div>
  )
}
