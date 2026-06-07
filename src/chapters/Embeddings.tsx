import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChapterHeader, Prose, Stack, Takeaway } from './_shared'
import { Callout, Panel, Vector } from '../components/ui'

type Word = { w: string; x: number; y: number; group: string; vec: number[] }

// Hand-placed so related words cluster — this is the *idea*, not real coordinates.
const WORDS: Word[] = [
  { w: 'cat', x: 18, y: 24, group: 'animals', vec: [0.8, 0.2, -0.4, 0.1] },
  { w: 'dog', x: 24, y: 30, group: 'animals', vec: [0.79, 0.25, -0.38, 0.12] },
  { w: 'kitten', x: 14, y: 18, group: 'animals', vec: [0.82, 0.18, -0.42, 0.08] },
  { w: 'king', x: 72, y: 22, group: 'royalty', vec: [-0.3, 0.7, 0.5, 0.2] },
  { w: 'queen', x: 78, y: 28, group: 'royalty', vec: [-0.31, 0.72, 0.48, 0.25] },
  { w: 'throne', x: 84, y: 18, group: 'royalty', vec: [-0.28, 0.68, 0.52, 0.18] },
  { w: 'pizza', x: 22, y: 76, group: 'food', vec: [0.1, -0.6, 0.3, -0.5] },
  { w: 'pasta', x: 28, y: 82, group: 'food', vec: [0.12, -0.58, 0.32, -0.52] },
  { w: 'burger', x: 16, y: 84, group: 'food', vec: [0.09, -0.62, 0.28, -0.48] },
  { w: 'laptop', x: 76, y: 78, group: 'tech', vec: [-0.5, -0.2, -0.6, 0.7] },
  { w: 'phone', x: 82, y: 84, group: 'tech', vec: [-0.52, -0.18, -0.58, 0.72] },
  { w: 'router', x: 70, y: 86, group: 'tech', vec: [-0.48, -0.22, -0.62, 0.68] },
]

const GROUP_COLOR: Record<string, string> = {
  animals: '#34d399',
  royalty: '#7c5cff',
  food: '#fbbf24',
  tech: '#22d3ee',
}

// Cosine similarity on the actual meaning vectors — this is how real
// embeddings are compared, and it's what "closeness" means below.
function cosine(a: number[], b: number[]) {
  const dot = a.reduce((s, v, i) => s + v * b[i], 0)
  const mag = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0))
  return dot / (mag(a) * mag(b))
}

export default function Embeddings() {
  const [sel, setSel] = useState<Word>(WORDS[0])
  const neighbors = [...WORDS]
    .filter((w) => w.w !== sel.w)
    .map((w) => ({ ...w, sim: cosine(sel.vec, w.vec) }))
    .sort((a, b) => b.sim - a.sim)
    .slice(0, 2)
  const neighborSet = new Set(neighbors.map((n) => n.w))

  return (
    <Stack>
      <ChapterHeader
        index={2}
        emoji="🧭"
        title="Embeddings"
        tagline="Each token ID is swapped for a list of numbers — a vector — that captures its meaning. Words with similar meanings end up with similar vectors, so they sit close together in space."
      />

      <Prose>
        <p>
          An embedding is just a <strong className="text-white">lookup table</strong>: token ID →
          vector. During training the model nudges these vectors around so that words used in similar
          ways drift close together. The model learns that "cat" and "kitten" belong near each other,
          while "laptop" lives somewhere else entirely.
        </p>
        <p>Click any word to see its nearest neighbors light up.</p>
      </Prose>

      <Panel title="Meaning space" hint="layout is illustrative · closeness scored from the real vectors">
        <div className="grid gap-5 md:grid-cols-[1fr_280px]">
          <div className="relative aspect-square w-full rounded-xl border border-edge bg-ink">
            <svg viewBox="0 0 100 100" className="h-full w-full">
              {/* connector lines to neighbors */}
              {neighbors.map((n) => (
                <line
                  key={n.w}
                  x1={sel.x}
                  y1={sel.y}
                  x2={n.x}
                  y2={n.y}
                  stroke="#7c5cff"
                  strokeWidth={0.4}
                  strokeDasharray="1.5 1.5"
                  opacity={0.6}
                />
              ))}
              {WORDS.map((wd) => {
                const isSel = wd.w === sel.w
                const isNb = neighborSet.has(wd.w)
                return (
                  <g
                    key={wd.w}
                    onClick={() => setSel(wd)}
                    className="cursor-pointer"
                    style={{ transition: 'all .2s' }}
                  >
                    <circle
                      cx={wd.x}
                      cy={wd.y}
                      r={isSel ? 3.2 : isNb ? 2.4 : 1.8}
                      fill={GROUP_COLOR[wd.group]}
                      opacity={isSel || isNb ? 1 : 0.45}
                    />
                    <text
                      x={wd.x}
                      y={wd.y - 4}
                      fontSize={3.2}
                      textAnchor="middle"
                      fill={isSel || isNb ? '#fff' : '#94a3b8'}
                      fontWeight={isSel ? 700 : 400}
                    >
                      {wd.w}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          <div className="space-y-4">
            <div>
              <div className="mb-1 text-xs uppercase tracking-wider text-slate-400">
                Vector for "{sel.w}"
              </div>
              <Vector values={sel.vec} />
              <div className="mt-1 text-xs text-slate-500">
                (real models use hundreds or thousands of numbers — we show 4)
              </div>
            </div>
            <div>
              <div className="mb-1 text-xs uppercase tracking-wider text-slate-400">
                Closest in meaning
              </div>
              <div className="flex flex-wrap gap-2">
                {neighbors.map((n) => (
                  <motion.span
                    key={n.w}
                    layout
                    className="chip"
                    style={{ background: `${GROUP_COLOR[n.group]}22`, border: `1px solid ${GROUP_COLOR[n.group]}66` }}
                  >
                    {n.w}
                    <span className="ml-1 text-[10px] opacity-70">{n.sim.toFixed(3)}</span>
                  </motion.span>
                ))}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                cosine similarity (1.00 = identical direction)
              </div>
            </div>
          </div>
        </div>
      </Panel>

      <Callout emoji="📐">
        "Closeness" is measured by how similar two vectors are. The famous example:{' '}
        <code className="rounded bg-panel2 px-1 font-mono text-accent2">king − man + woman ≈ queen</code>
        . Meaning becomes arithmetic you can literally do on the numbers.
      </Callout>

      <Takeaway>
        Embeddings turn discrete token IDs into rich vectors of meaning. Similar words → similar
        vectors → nearby points in space. This is how the model gets a sense of <em>what</em> a word
        is about.
      </Takeaway>
    </Stack>
  )
}
