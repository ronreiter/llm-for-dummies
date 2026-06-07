import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChapterHeader, Prose, Stack, Takeaway } from './_shared'
import { Callout, Panel } from '../components/ui'
import type { ChapterProps } from './types'

const BLOCKS = ['Tokenize', 'Embed', '+ Position', 'Attention', 'Feed-Forward', '× N layers', 'Predict']

type Model = {
  name: string
  emoji: string
  color: string
  blurb: string
  prompt: string
  preds: { word: string; p: number }[]
}

const MODELS: Model[] = [
  {
    name: 'PoetBot',
    emoji: '🪶',
    color: '#7c5cff',
    blurb: 'Trained mostly on poetry and prose.',
    prompt: 'The night was',
    preds: [
      { word: 'silent', p: 0.34 },
      { word: 'cold', p: 0.27 },
      { word: 'endless', p: 0.21 },
      { word: 'young', p: 0.12 },
      { word: 'dark', p: 0.06 },
    ],
  },
  {
    name: 'CodeBot',
    emoji: '💻',
    color: '#22d3ee',
    blurb: 'Trained mostly on source code.',
    prompt: 'def add(a, b):',
    preds: [
      { word: 'return', p: 0.62 },
      { word: 'result', p: 0.16 },
      { word: 'pass', p: 0.1 },
      { word: 'sum', p: 0.08 },
      { word: 'print', p: 0.04 },
    ],
  },
  {
    name: 'ChatBot',
    emoji: '💬',
    color: '#34d399',
    blurb: 'Fine-tuned to be a helpful assistant.',
    prompt: 'How can I',
    preds: [
      { word: 'help', p: 0.48 },
      { word: 'assist', p: 0.24 },
      { word: 'make', p: 0.14 },
      { word: 'improve', p: 0.09 },
      { word: 'support', p: 0.05 },
    ],
  },
]

export default function Architecture({ goto }: ChapterProps) {
  const [m, setM] = useState(0)
  const model = MODELS[m]

  return (
    <Stack>
      <ChapterHeader
        index={9}
        emoji="🏗️"
        title="Architecture vs. Trained Weights"
        tagline="Here's the surprise: nearly every modern LLM uses the same blueprint you just learned. What makes them different isn't the structure — it's the billions of numbers (weights) learned during training."
      />

      <Prose>
        <p>
          The <strong className="text-white">architecture</strong> is the recipe: tokenize, embed, add
          position, attention, feed-forward, repeat, predict. The{' '}
          <strong className="text-white">weights</strong> are the specific values inside every one of
          those steps — and those are set by what data the model trained on.
        </p>
        <p>Same recipe, different ingredients. Swap the model and watch behavior change:</p>
      </Prose>

      <Panel title="One architecture, many minds">
        <div className="mb-5 flex flex-wrap gap-2">
          {MODELS.map((md, i) => (
            <button key={i} onClick={() => setM(i)} className={i === m ? 'btn-primary' : 'btn-ghost'} style={i === m ? { background: md.color } : undefined}>
              {md.emoji} {md.name}
            </button>
          ))}
        </div>

        {/* Shared architecture — stays identical across models */}
        <div className="mb-2 text-xs uppercase tracking-wider text-slate-400">
          The blueprint (identical for every model)
        </div>
        <div className="mb-5 flex flex-wrap items-center gap-1.5">
          {BLOCKS.map((b, i) => (
            <div key={b} className="flex items-center gap-1.5">
              <span className="rounded-lg border border-edge bg-panel2 px-2.5 py-1 font-mono text-xs text-slate-200">
                {b}
              </span>
              {i < BLOCKS.length - 1 && <span className="text-slate-600">→</span>}
            </div>
          ))}
        </div>

        {/* The weights differ -> behavior differs */}
        <div
          className="rounded-xl border p-4"
          style={{ borderColor: `${model.color}55`, background: `${model.color}11` }}
        >
          <div className="mb-3 text-sm text-slate-300">
            <span className="font-semibold" style={{ color: model.color }}>
              {model.emoji} {model.name}
            </span>{' '}
            — {model.blurb}
          </div>
          <div className="mb-3 rounded-lg border border-edge bg-ink px-3 py-2 font-mono text-sm">
            <span className="text-slate-300">{model.prompt} </span>
            <span className="text-slate-600">___</span>
          </div>
          <div className="space-y-1.5">
            {model.preds.map((c) => (
              <div key={c.word} className="flex items-center gap-3">
                <span className="w-16 shrink-0 text-right font-mono text-xs text-slate-300">{c.word}</span>
                <div className="relative h-5 flex-1 overflow-hidden rounded-md bg-ink">
                  <motion.div
                    key={`${m}-${c.word}`}
                    className="absolute inset-y-0 left-0 rounded-md"
                    style={{ background: model.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${c.p * 100}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  />
                </div>
                <span className="w-12 shrink-0 font-mono text-xs text-slate-400">{(c.p * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <Callout emoji="🧬">
        It's like DNA: the same biological machinery runs in every animal, but different genetic code
        produces a cat, a whale, or a hawk. The transformer is the machinery; the weights are the
        code. Training is how those weights get written.
      </Callout>

      <Takeaway>
        You now understand the entire blueprint that powers ChatGPT, Claude, Llama, and the rest. They
        differ in size, data, and tuning — but the steps are the ones you just walked through. 🎉
      </Takeaway>

      <div className="flex flex-wrap gap-3">
        <button onClick={() => goto(0)} className="btn-ghost">
          ↩ Back to the overview
        </button>
        <button onClick={() => goto(1)} className="btn-primary">
          🔁 Revisit from Chapter 1
        </button>
      </div>
    </Stack>
  )
}
