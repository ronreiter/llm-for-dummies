import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ChapterHeader, Prose, Stack, Takeaway } from './_shared'
import { Callout, Panel } from '../components/ui'

const TOKENS = ['The', 'cat', 'sat', 'because', 'it', 'was', 'tired']

// Hand-tuned semantic links: query index -> {key index: boost}
const LINKS: Record<number, Record<number, number>> = {
  0: { 1: 2.5 }, // The -> cat
  1: { 1: 1.5 }, // cat -> cat (self)
  2: { 1: 2.0 }, // sat -> cat
  3: { 2: 1.5 }, // because -> sat
  4: { 1: 3.0 }, // it -> cat (coreference!)
  5: { 4: 1.5 }, // was -> it
  6: { 1: 2.0, 4: 2.2 }, // tired -> cat, it
}

function rawScore(i: number, j: number) {
  let s = 0.4 // base
  const adj = 1 - Math.abs(i - j) / TOKENS.length // nearby words a bit more
  s += adj * 0.6
  s += LINKS[i]?.[j] ?? 0
  return s
}

function softmaxRow(i: number, causal: boolean) {
  const raw = TOKENS.map((_, j) => (causal && j > i ? -Infinity : rawScore(i, j)))
  const max = Math.max(...raw.filter((v) => v !== -Infinity))
  const exps = raw.map((v) => (v === -Infinity ? 0 : Math.exp(v - max)))
  const sum = exps.reduce((a, b) => a + b, 0)
  return exps.map((e) => e / sum)
}

export default function Attention() {
  const [query, setQuery] = useState(4) // "it"
  const [causal, setCausal] = useState(true)
  const weights = useMemo(() => softmaxRow(query, causal), [query, causal])

  return (
    <Stack>
      <ChapterHeader
        index={4}
        emoji="👀"
        title="Attention"
        tagline="This is the big idea. Every word gets to look at the other words and decide which ones matter for understanding it. 'It' figures out it means 'cat' by paying attention to 'cat'."
      />

      <Prose>
        <p>
          Each word asks a question (its <strong className="text-accent2">Query</strong>) and every
          word offers a label (its <strong className="text-accent2">Key</strong>). The model scores how
          well each query matches each key — high score means "this word is relevant to me." Those
          scores become weights, and the word pulls in a blend of the others'{' '}
          <strong className="text-accent2">Values</strong>.
        </p>
        <p>Pick a word below to see what it pays attention to.</p>
      </Prose>

      <Panel title="Who looks at whom?" hint="click a word to make it the 'query'">
        <div className="mb-5 flex flex-wrap gap-2">
          {TOKENS.map((t, i) => (
            <button
              key={i}
              onClick={() => setQuery(i)}
              className={i === query ? 'btn-primary' : 'btn-ghost'}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mb-2 text-sm text-slate-300">
          <span className="font-bold text-white">"{TOKENS[query]}"</span> pays attention to:
        </div>
        <div className="space-y-1.5">
          {TOKENS.map((t, j) => {
            const w = weights[j]
            const masked = causal && j > query
            return (
              <div key={j} className="flex items-center gap-3">
                <span
                  className={`w-20 shrink-0 text-right font-mono text-xs ${
                    masked ? 'text-slate-600 line-through' : 'text-slate-300'
                  }`}
                >
                  {t}
                </span>
                <div className="relative h-6 flex-1 overflow-hidden rounded-md bg-ink">
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-md"
                    style={{ background: 'linear-gradient(90deg,#7c5cff,#22d3ee)' }}
                    animate={{ width: `${w * 100}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  />
                </div>
                <span className="w-12 shrink-0 font-mono text-xs text-slate-400">
                  {(w * 100).toFixed(0)}%
                </span>
              </div>
            )
          })}
        </div>

        <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={causal}
            onChange={(e) => setCausal(e.target.checked)}
            className="h-4 w-4 accent-accent"
          />
          <span>
            <strong className="text-white">Causal mask</strong> — block words from peeking at words
            that come <em>after</em> them
          </span>
        </label>
      </Panel>

      <Callout emoji="🔮">
        The causal mask is why an LLM can write left-to-right. When predicting the next word, each
        position is only allowed to look <em>backward</em> at words already written — never forward at
        the answer it hasn't produced yet. Turn the mask off above and watch later words become
        available.
      </Callout>

      <Takeaway>
        Attention lets every word gather context from the relevant words around it. "It" becomes
        "cat-flavored," "tired" knows who is tired. This is how the model builds <em>understanding</em>{' '}
        instead of treating words in isolation.
      </Takeaway>
    </Stack>
  )
}
