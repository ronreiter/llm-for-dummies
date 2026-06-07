import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ChapterHeader, Prose, Stack, Takeaway } from './_shared'
import { Callout, Panel } from '../components/ui'

const CONTEXT = 'The cat sat on the'
const CANDIDATES: { word: string; logit: number }[] = [
  { word: 'mat', logit: 4.2 },
  { word: 'floor', logit: 3.1 },
  { word: 'couch', logit: 2.6 },
  { word: 'rug', logit: 2.3 },
  { word: 'sofa', logit: 1.9 },
  { word: 'table', logit: 1.4 },
  { word: 'roof', logit: 0.6 },
  { word: 'banana', logit: -1.8 },
]

function softmax(logits: number[], temp: number) {
  const t = Math.max(0.05, temp)
  const scaled = logits.map((l) => l / t)
  const max = Math.max(...scaled)
  const exps = scaled.map((s) => Math.exp(s - max))
  const sum = exps.reduce((a, b) => a + b, 0)
  return exps.map((e) => e / sum)
}

export default function Prediction() {
  const [temp, setTemp] = useState(1)
  const [picked, setPicked] = useState<string | null>(null)
  const probs = useMemo(() => softmax(CANDIDATES.map((c) => c.logit), temp), [temp])
  const ranked = CANDIDATES.map((c, i) => ({ ...c, p: probs[i] })).sort((a, b) => b.p - a.p)

  function sample() {
    const r = Math.random()
    let acc = 0
    for (const c of ranked) {
      acc += c.p
      if (r <= acc) {
        setPicked(c.word)
        return
      }
    }
    setPicked(ranked[0].word)
  }

  return (
    <Stack>
      <ChapterHeader
        index={8}
        emoji="🎲"
        title="Next-Token Prediction"
        tagline="After all that work, the model does the only thing it was ever trained to do: turn the final vector into a probability for every possible next word — then pick one."
      />

      <Prose>
        <p>
          The last word's vector is multiplied out into one raw score (a{' '}
          <strong className="text-white">logit</strong>) for every token in the vocabulary.{' '}
          <strong className="text-white">Softmax</strong> turns those scores into probabilities that
          add up to 100%. The model then samples a word from that distribution, adds it to the text,
          and runs the whole pipeline again for the next word.
        </p>
      </Prose>

      <Panel title="What comes next?" hint="prompt: a fixed example">
        <div className="mb-4 rounded-xl border border-edge bg-ink px-4 py-3 font-mono text-sm">
          <span className="text-slate-300">{CONTEXT} </span>
          <span className="text-accent">
            {picked ? (
              <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
                {picked}
              </motion.span>
            ) : (
              <span className="text-slate-600">___</span>
            )}
          </span>
        </div>

        <div className="space-y-1.5">
          {ranked.map((c) => (
            <div key={c.word} className="flex items-center gap-3">
              <span className="w-16 shrink-0 text-right font-mono text-xs text-slate-300">{c.word}</span>
              <div className="relative h-6 flex-1 overflow-hidden rounded-md bg-ink">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-md"
                  style={{
                    background: picked === c.word ? 'linear-gradient(90deg,#fbbf24,#fb7185)' : 'linear-gradient(90deg,#7c5cff,#22d3ee)',
                  }}
                  animate={{ width: `${c.p * 100}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                />
              </div>
              <span className="w-12 shrink-0 font-mono text-xs text-slate-400">{(c.p * 100).toFixed(1)}%</span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex flex-1 items-center gap-3 text-sm text-slate-300">
            <span className="whitespace-nowrap">Temperature {temp.toFixed(2)}</span>
            <input
              type="range"
              min={0.1}
              max={2}
              step={0.05}
              value={temp}
              onChange={(e) => setTemp(parseFloat(e.target.value))}
              className="w-full accent-accent"
            />
          </label>
          <button onClick={sample} className="btn-primary">
            🎲 Sample a word
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Low temperature → confident & repetitive (always "mat"). High temperature → creative &
          risky (sometimes "banana"). Drag the slider and sample a few times.
        </p>
      </Panel>

      <Callout emoji="♻️">
        This is the whole trick behind text generation: predict one word, append it, and feed
        everything back in to predict the next. The essay, the poem, the code — all of it is this
        single guess, repeated hundreds of times.
      </Callout>

      <Takeaway>
        Everything in the model funnels down to a probability distribution over the next token.
        "Temperature" controls how boldly it picks. Generate, append, repeat — that's how an LLM
        writes.
      </Takeaway>
    </Stack>
  )
}
