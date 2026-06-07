import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { chapters } from './chapters'
import { Sidebar } from './components/Sidebar'

const STORAGE_KEY = 'lfd:progress'

export default function App() {
  const [current, setCurrent] = useState(0)
  const [visited, setVisited] = useState<Set<number>>(new Set([0]))
  const [navOpen, setNavOpen] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // restore progress
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const p = JSON.parse(raw) as { current: number; visited: number[] }
        if (typeof p.current === 'number') setCurrent(p.current)
        if (Array.isArray(p.visited)) setVisited(new Set(p.visited))
      }
    } catch {
      /* ignore */
    }
  }, [])

  // persist + mark visited
  useEffect(() => {
    setVisited((prev) => {
      const next = new Set(prev).add(current)
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ current, visited: [...next] }))
      return next
    })
    scrollRef.current?.scrollTo({ top: 0 })
  }, [current])

  function goto(i: number) {
    setCurrent(Math.max(0, Math.min(chapters.length - 1, i)))
  }

  const Active = chapters[current].Component
  const pct = Math.round((current / (chapters.length - 1)) * 100)

  return (
    <div className="flex h-full">
      <Sidebar
        current={current}
        visited={visited}
        onSelect={goto}
        open={navOpen}
        onClose={() => setNavOpen(false)}
      />

      <main className="flex h-full flex-1 flex-col overflow-hidden">
        {/* top bar */}
        <div className="flex items-center gap-3 border-b border-edge px-4 py-3 lg:px-8">
          <button
            onClick={() => setNavOpen(true)}
            className="rounded-lg border border-edge p-2 text-slate-300 lg:hidden"
            aria-label="Open chapters"
          >
            ☰
          </button>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-panel2">
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg,#7c5cff,#22d3ee)' }}
              animate={{ width: `${pct}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            />
          </div>
          <span className="shrink-0 font-mono text-xs text-slate-400">
            {current + 1} / {chapters.length}
          </span>
        </div>

        {/* content */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-5 py-8 lg:px-10 lg:py-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <Active goto={goto} />
              </motion.div>
            </AnimatePresence>

            {/* nav buttons */}
            <div className="mt-10 flex items-center justify-between border-t border-edge pt-6">
              <button onClick={() => goto(current - 1)} disabled={current === 0} className="btn-ghost">
                ← Back
              </button>
              <span className="hidden text-sm text-slate-500 sm:block">
                {chapters[current].emoji} {chapters[current].title}
              </span>
              {current < chapters.length - 1 ? (
                <button onClick={() => goto(current + 1)} className="btn-primary">
                  Next: {chapters[current + 1].title} →
                </button>
              ) : (
                <button onClick={() => goto(0)} className="btn-primary">
                  Finish 🎉
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
