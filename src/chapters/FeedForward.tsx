import { useState } from 'react'
import { ChapterHeader, Prose, Stack, Takeaway } from './_shared'
import { Callout, Panel } from '../components/ui'

// ---- the worked example: "The capital of France is ___" ----
const NEURONS = [
  { emoji: '🏛️', label: '“capital of…”', fires: true },
  { emoji: '🇫🇷', label: '“France”', fires: true },
  { emoji: '🐾', label: '“an animal”', fires: false },
  { emoji: '🎨', label: '“a color”', fires: false },
]

// base = the word's bias before this knowledge is learned;
// assoc = how strongly the firing neurons push this word once trained.
const CANDS = [
  { w: 'Paris', base: 0.4, assoc: 4.2, truth: true },
  { w: 'London', base: 1.3, assoc: 1.0, truth: false },
  { w: 'Lyon', base: 0.3, assoc: 1.7, truth: false },
  { w: 'cat', base: 0.9, assoc: 0.0, truth: false },
  { w: 'blue', base: 0.6, assoc: 0.0, truth: false },
]

function softmax(logits: number[]) {
  const max = Math.max(...logits)
  const exps = logits.map((l) => Math.exp(l - max))
  const sum = exps.reduce((a, b) => a + b, 0)
  return exps.map((e) => e / sum)
}

// ---- geometry ----
const VW = 680
const VH = 312
const CTX = { cx: 78, cy: VH / 2, w: 116, h: 66 }
const NEU = { cx: 320, w: 150, h: 34 }
const CANDX = 470 // left edge of candidate area
const TOP = 64
const BOT = 286
const yPos = (n: number) => Array.from({ length: n }, (_, i) => TOP + (BOT - TOP) * ((i + 0.5) / n))
const yNeu = yPos(NEURONS.length)
const yCand = yPos(CANDS.length)

export default function FeedForward() {
  const [mode, setMode] = useState<'infer' | 'train'>('infer')
  const [trained, setTrained] = useState(1) // 0..1 strength of learned weights
  const [showRaw, setShowRaw] = useState(false)

  const logits = CANDS.map((c) => c.base + c.assoc * trained)
  const probs = softmax(logits)
  const predIdx = probs.indexOf(Math.max(...probs))
  const pred = CANDS[predIdx].w
  const correct = pred === 'Paris'

  function go(m: 'infer' | 'train') {
    setMode(m)
    setTrained(m === 'train' ? 0.08 : 1)
  }

  return (
    <Stack>
      <ChapterHeader
        index={6}
        emoji="⚙️"
        title="Feed-Forward Network"
        tagline="After words share context, each word gets private 'thinking time' through a small neural network. This is where the model stores most of what it knows — and it's where training writes that knowledge in."
      />

      <Prose>
        <p>
          The feed-forward network is best thought of as the model's <strong className="text-white">memory</strong>.
          Inside it are thousands of little <strong className="text-white">concept detectors</strong> (neurons).
          Each one learns to fire for a particular idea — "this is a capital city", "this is plural",
          "this is about France". When the right detectors fire, they push the prediction toward
          related words.
        </p>
        <p>Let's watch it answer a question — and then watch it <em>learn</em> to answer it.</p>
      </Prose>

      <Panel title='Example: "The capital of France is ___"'>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <button onClick={() => go('infer')} className={mode === 'infer' ? 'btn-primary' : 'btn-ghost'}>
            🔮 Inference (answer)
          </button>
          <button onClick={() => go('train')} className={mode === 'train' ? 'btn-primary' : 'btn-ghost'}>
            🏋️ Training (learn)
          </button>
        </div>

        {/* the sentence */}
        <div className="mb-3 rounded-xl border border-edge bg-ink px-4 py-3 text-center font-mono text-base">
          <span className="text-slate-300">The capital of France is </span>
          <span className={correct ? 'text-good' : 'text-hot'}>{pred}</span>
          {mode === 'train' && (
            <span className="ml-3 rounded-md bg-good/15 px-2 py-0.5 text-sm text-good">truth: Paris ✓</span>
          )}
        </div>

        <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full">
          <defs>
            <marker id="ff-ah" markerWidth="9" markerHeight="9" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#22d3ee" />
            </marker>
          </defs>

          {/* context -> neurons */}
          {yNeu.map((y, i) => (
            <line
              key={`cn-${i}`}
              x1={CTX.cx + CTX.w / 2}
              y1={CTX.cy}
              x2={NEU.cx - NEU.w / 2}
              y2={y}
              stroke="#7c5cff"
              strokeWidth={NEURONS[i].fires ? 2.5 : 1}
              opacity={NEURONS[i].fires ? 0.85 : 0.18}
              style={{ transition: 'all .3s' }}
            />
          ))}

          {/* firing neurons -> candidates (thickness = learned weight) */}
          {yNeu.map((ny, i) =>
            NEURONS[i].fires
              ? yCand.map((cy, k) => {
                  const wgt = (CANDS[k].assoc / 4.2) * trained
                  return (
                    <line
                      key={`nc-${i}-${k}`}
                      x1={NEU.cx + NEU.w / 2}
                      y1={ny}
                      x2={CANDX}
                      y2={cy}
                      stroke={CANDS[k].truth ? '#34d399' : '#22d3ee'}
                      strokeWidth={Math.max(0.4, wgt * 5)}
                      opacity={Math.max(0.06, wgt)}
                      markerEnd={wgt > 0.4 ? 'url(#ff-ah)' : undefined}
                      style={{ transition: 'all .3s' }}
                    />
                  )
                })
              : null,
          )}

          {/* context box */}
          <g>
            <rect
              x={CTX.cx - CTX.w / 2}
              y={CTX.cy - CTX.h / 2}
              width={CTX.w}
              height={CTX.h}
              rx={10}
              fill="#1a2238"
              stroke="#2a3552"
            />
            <text x={CTX.cx} y={CTX.cy - 6} textAnchor="middle" fontSize={11} fill="#94a3b8">
              context
            </text>
            <text x={CTX.cx} y={CTX.cy + 12} textAnchor="middle" fontSize={11} fontWeight={700} fill="#e7ecf6">
              …France is
            </text>
          </g>

          {/* neurons */}
          {yNeu.map((y, i) => {
            const n = NEURONS[i]
            return (
              <g key={`n-${i}`} style={{ transition: 'opacity .3s' }}>
                <rect
                  x={NEU.cx - NEU.w / 2}
                  y={y - NEU.h / 2}
                  width={NEU.w}
                  height={NEU.h}
                  rx={8}
                  fill={n.fires ? 'rgba(124,92,255,0.85)' : 'rgba(71,85,105,0.25)'}
                  stroke="#2a3552"
                  style={{ transition: 'fill .3s' }}
                />
                <text
                  x={NEU.cx}
                  y={y + 4}
                  textAnchor="middle"
                  fontSize={12}
                  fill={n.fires ? '#fff' : '#64748b'}
                  fontWeight={n.fires ? 700 : 400}
                >
                  {n.emoji} {n.label}
                </text>
              </g>
            )
          })}
          <text x={NEU.cx} y={48} textAnchor="middle" fontSize={11} fill="#94a3b8">
            concept neurons (lit = firing)
          </text>

          {/* candidate words + probability bars */}
          {yCand.map((y, k) => {
            const c = CANDS[k]
            const p = probs[k]
            const isPred = k === predIdx
            return (
              <g key={`c-${k}`}>
                <text x={CANDX + 4} y={y - 8} fontSize={12} fill={c.truth ? '#34d399' : '#cbd5e1'} fontWeight={c.truth ? 700 : 500}>
                  {c.w}
                  {c.truth ? ' ✓' : ''}
                </text>
                <rect x={CANDX + 4} y={y - 2} width={180} height={9} rx={4} fill="#0b0f1a" stroke="#2a3552" />
                <rect
                  x={CANDX + 4}
                  y={y - 2}
                  width={Math.max(2, p * 180)}
                  height={9}
                  rx={4}
                  fill={isPred ? (c.truth ? '#34d399' : '#fb7185') : '#475569'}
                  style={{ transition: 'width .3s' }}
                />
                <text x={CANDX + 192} y={y + 6} fontSize={10} fill="#94a3b8" fontFamily="JetBrains Mono, monospace">
                  {(p * 100).toFixed(0)}%
                </text>
              </g>
            )
          })}
          <text x={CANDX + 90} y={48} textAnchor="middle" fontSize={11} fill="#94a3b8">
            next-word probabilities
          </text>
        </svg>

        {/* mode-specific controls + narration */}
        {mode === 'infer' ? (
          <div className="mt-2 rounded-xl border border-edge bg-panel2/50 p-3 text-sm leading-relaxed text-slate-200">
            The trained model reads the context. The <strong className="text-accent">“capital of…”</strong> and{' '}
            <strong className="text-accent">“France”</strong> neurons fire, and the weights they learned during
            training push hard toward <strong className="text-good">“Paris”</strong>. It isn't looking anything
            up — the answer is <em>baked into the weights</em>.
          </div>
        ) : (
          <div className="mt-2 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <button onClick={() => setTrained((t) => Math.min(1, t + 0.2))} className="btn-primary">
                ▶ Train step
              </button>
              <button onClick={() => setTrained(0.08)} className="btn-ghost">
                ↺ Reset to untrained
              </button>
              <div className="ml-auto text-sm text-slate-400">
                weight strength:{' '}
                <span className="font-mono text-slate-200">{Math.round(trained * 100)}%</span>
              </div>
            </div>
            <div
              className={`rounded-xl border p-3 text-sm leading-relaxed ${
                correct ? 'border-good/40 bg-good/10' : 'border-warn/40 bg-warn/10'
              } text-slate-100`}
            >
              {correct ? (
                <>
                  ✅ The model now predicts <strong className="text-good">“Paris”</strong>. Each train step
                  strengthened the connections from the firing neurons to the correct word (watch the green
                  arrows thicken). <strong>That's all training is:</strong> guess a word, compare it to the real
                  next word in the text, and nudge every weight a tiny bit to make the right word more likely —
                  repeated over billions of sentences.
                </>
              ) : (
                <>
                  ❌ Right now the model guesses <strong className="text-hot">“{pred}”</strong>, but the true next
                  word in the training text is <strong className="text-good">“Paris”</strong>. The model measures
                  this <em>error</em> and nudges its weights to push “Paris” up next time. Click{' '}
                  <strong>▶ Train step</strong> a few times and watch it learn.
                </>
              )}
            </div>
          </div>
        )}

        {/* under-the-hood: the raw vector math */}
        <button
          onClick={() => setShowRaw((s) => !s)}
          className="mt-3 text-xs text-slate-400 underline decoration-dotted hover:text-slate-200"
        >
          {showRaw ? 'Hide' : 'Show'} what's really happening to the numbers ↓
        </button>
        {showRaw && (
          <div className="mt-2 rounded-xl border border-edge bg-panel2/40 p-3 text-sm leading-relaxed text-slate-300">
            Under the hood there are no word labels — just a vector. The block{' '}
            <strong className="text-white">expands</strong> it to a much wider hidden layer (room to compute),
            applies <strong className="text-white">ReLU</strong> (throws away negatives), then{' '}
            <strong className="text-white">compresses</strong> it back to the original size:
            <div className="mt-2 flex items-center gap-2 font-mono text-xs text-slate-400">
              <span className="rounded bg-ink px-2 py-1">vector (4)</span>
              <span className="text-accent">→ expand →</span>
              <span className="rounded bg-ink px-2 py-1">hidden (4×wider)</span>
              <span className="text-warn">→ ReLU →</span>
              <span className="rounded bg-ink px-2 py-1">compress</span>
              <span className="text-accent2">→ vector (4)</span>
            </div>
            The "concept neurons" above <em>are</em> those hidden units — we just labeled what each one learned to
            detect.
          </div>
        )}
      </Panel>

      <Callout emoji="💡">
        Stacked across dozens of layers, these feed-forward blocks hold a huge fraction of everything the model
        "knows" — facts, associations, little rules. Training is the long process of setting all those weights so
        the right neurons fire for the right inputs.
      </Callout>

      <Takeaway>
        The feed-forward network is the model's knowledge store: concept-detecting neurons that, when they fire,
        push the prediction toward related words. <strong>Training</strong> writes that knowledge in — guess,
        compare to the true next word, nudge the weights, repeat billions of times. <strong>Inference</strong> is
        just one forward pass through the weights training left behind.
      </Takeaway>
    </Stack>
  )
}
