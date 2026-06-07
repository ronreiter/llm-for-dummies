import type { ReactNode } from 'react'

/** Standard chapter heading: big number, emoji, title, one-line tagline. */
export function ChapterHeader({
  index,
  emoji,
  title,
  tagline,
}: {
  index: number
  emoji: string
  title: string
  tagline: string
}) {
  return (
    <header className="mb-6">
      <div className="mb-1 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-accent">
        <span className="rounded-md bg-accent/15 px-2 py-0.5">
          {index === 0 ? 'Start here' : `Chapter ${index}`}
        </span>
      </div>
      <h1 className="flex items-center gap-3 text-3xl font-extrabold text-white sm:text-4xl">
        <span className="text-4xl">{emoji}</span>
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-lg text-slate-300">{tagline}</p>
    </header>
  )
}

/** Plain-language paragraph block. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className="max-w-2xl space-y-3 text-[15px] leading-relaxed text-slate-300">{children}</div>
}

/** Green "key takeaway" box that closes each chapter. */
export function Takeaway({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-good/40 bg-good/10 p-5">
      <div className="mb-1 text-sm font-bold uppercase tracking-wider text-good">🧠 Key takeaway</div>
      <div className="text-[15px] leading-relaxed text-slate-100">{children}</div>
    </div>
  )
}

/** Vertical rhythm wrapper for chapter sections. */
export function Stack({ children }: { children: ReactNode }) {
  return <div className="space-y-6">{children}</div>
}
