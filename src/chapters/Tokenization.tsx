import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ChapterHeader, Prose, Stack, Takeaway } from './_shared'
import { Callout, Chip, Panel } from '../components/ui'

const COLORS = ['#7c5cff', '#22d3ee', '#34d399', '#fbbf24', '#fb7185', '#a78bfa', '#f472b6']

/** Stable pseudo-id so the same token always gets the same number. */
function tokenId(t: string): number {
  let h = 0
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0
  return 1000 + (h % 49000)
}

/** A deliberately simple "subword" splitter to build intuition (not a real BPE). */
function tokenize(text: string): { piece: string; cont: boolean }[] {
  const out: { piece: string; cont: boolean }[] = []
  const words = text.match(/\s+|[^\s]+/g) ?? []
  for (const w of words) {
    if (/^\s+$/.test(w)) continue
    // split off trailing punctuation
    const m = w.match(/^([A-Za-z0-9']+)?([^A-Za-z0-9']+)?$/)
    const core = m?.[1] ?? ''
    const punct = m?.[2] ?? ''
    if (core) {
      if (core.length <= 6) {
        out.push({ piece: core, cont: false })
      } else {
        // chop long words into ~4-char subword pieces
        for (let i = 0; i < core.length; i += 4) {
          const chunk = core.slice(i, i + 4)
          out.push({ piece: (i === 0 ? '' : '##') + chunk, cont: i !== 0 })
        }
      }
    }
    for (const ch of punct) out.push({ piece: ch, cont: false })
  }
  return out
}

export default function Tokenization() {
  const [text, setText] = useState('Tokenization is surprisingly simple!')
  const tokens = useMemo(() => tokenize(text), [text])

  return (
    <Stack>
      <ChapterHeader
        index={1}
        emoji="🔤"
        title="Tokenization"
        tagline="Computers can't read words — only numbers. The first thing an LLM does is chop your text into little pieces called tokens and look up a number for each one."
      />

      <Prose>
        <p>
          A <strong className="text-white">token</strong> is usually a chunk of a word, not always a
          whole word. Common words ("cat", "the") get their own token. Rare or long words get split
          into <strong className="text-white">subword pieces</strong> (shown with{' '}
          <code className="rounded bg-panel2 px-1 font-mono text-accent2">##</code>). This lets the
          model handle any word — even ones it's never seen — by gluing pieces together.
        </p>
      </Prose>

      <Panel title="Try it yourself" hint="type anything below">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a sentence…"
          className="mb-4 w-full rounded-xl border border-edge bg-ink px-4 py-3 font-mono text-sm text-white outline-none focus:border-accent"
        />
        <div className="mb-2 text-xs uppercase tracking-wider text-slate-400">
          {tokens.length} tokens
        </div>
        <div className="flex flex-wrap gap-2">
          <AnimatePresence mode="popLayout">
            {tokens.map((t, i) => {
              const color = COLORS[i % COLORS.length]
              return (
                <div key={`${t.piece}-${i}`} className="flex flex-col items-center gap-1">
                  <Chip color={color} title={`token id ${tokenId(t.piece)}`}>
                    {t.piece}
                  </Chip>
                  <span className="font-mono text-[10px] text-slate-500">{tokenId(t.piece)}</span>
                </div>
              )
            })}
          </AnimatePresence>
        </div>
      </Panel>

      <Callout emoji="🧩">
        Notice how a long word like <em>"surprisingly"</em> breaks into pieces, while short words stay
        whole. Each piece maps to one integer ID from a fixed dictionary called the{' '}
        <strong>vocabulary</strong> (often ~50,000–100,000 entries). The model only ever sees those
        integers — never the letters.
      </Callout>

      <Takeaway>
        Text in → list of integer token IDs out. That list of numbers is the only thing the rest of
        the model ever works with. Everything downstream is math on these numbers.
      </Takeaway>
    </Stack>
  )
}
