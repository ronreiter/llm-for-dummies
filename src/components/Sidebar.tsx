import { chapters } from '../chapters'

export function Sidebar({
  current,
  visited,
  onSelect,
  open,
  onClose,
}: {
  current: number
  visited: Set<number>
  onSelect: (i: number) => void
  open: boolean
  onClose: () => void
}) {
  return (
    <>
      {/* mobile backdrop */}
      {open && <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed z-30 flex h-full w-72 shrink-0 flex-col border-r border-edge bg-panel/95 backdrop-blur transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-2 px-5 py-5">
          <span className="text-2xl">🤖</span>
          <div>
            <div className="text-lg font-extrabold leading-tight text-white">LLM for Dummies</div>
            <div className="text-xs text-slate-400">How LLMs actually work</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-6">
          {chapters.map((c, i) => {
            const active = i === current
            return (
              <button
                key={c.id}
                onClick={() => {
                  onSelect(i)
                  onClose()
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  active ? 'bg-accent text-white shadow-glow' : 'text-slate-300 hover:bg-panel2'
                }`}
              >
                <span className="text-lg">{c.emoji}</span>
                <span className="flex-1 font-medium leading-tight">
                  {i === 0 ? '' : <span className="mr-1 text-xs opacity-60">{i}.</span>}
                  {c.title}
                </span>
                {visited.has(i) && !active && <span className="text-xs text-good">✓</span>}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-edge px-5 py-3 text-[11px] text-slate-500">
          Built for curious humans · numbers are illustrative
        </div>
      </aside>
    </>
  )
}
