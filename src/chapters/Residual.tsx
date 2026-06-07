import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChapterHeader, Prose, Stack, Takeaway } from './_shared'
import { Callout, Panel } from '../components/ui'

// The model slowly builds up its understanding of the word "it"
// in: "The cat sat because it was tired."
const STREAM = [
  { stage: 'Start', note: '“it” = ???', emoji: '❓' },
  { stage: 'after Layer 1', note: '“it” → refers to the cat', emoji: '👀' },
  { stage: 'after Layer 2', note: 'the cat → is an animal', emoji: '⚙️' },
  { stage: 'after Layer 3', note: 'it’s the one → that is tired', emoji: '🔁' },
]

export default function Residual() {
  const [residual, setResidual] = useState(true)

  return (
    <Stack>
      <ChapterHeader
        index={7}
        emoji="🔁"
        title="Residual Stream & LayerNorm"
        tagline="Models stack dozens of layers. The residual stream is the simple trick that lets them go deep: every layer ADDS its insight to a running notepad instead of erasing what came before."
      />

      <Prose>
        <p>
          Picture a notepad passed down a line of people. Each person reads it, jots one new thing in
          the margin, and passes it on — <strong className="text-white">nobody erases</strong>. By the
          end the notepad holds everyone's contributions. That shared notepad is the{' '}
          <strong className="text-white">residual stream</strong>.
        </p>
        <p>
          Watch the model build up its understanding of the word <strong className="text-accent2">“it”</strong>{' '}
          in <em>“The cat sat because it was tired.”</em> Toggle the residual shortcut off to see what
          breaks.
        </p>
      </Prose>

      <Panel title="Each layer adds to the notepad">
        <label className="mb-5 flex cursor-pointer items-center gap-2 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={residual}
            onChange={(e) => setResidual(e.target.checked)}
            className="h-4 w-4 accent-accent"
          />
          <span>
            <strong className="text-white">Residual shortcut</strong> — keep earlier insights (add
            instead of erase)
          </span>
        </label>

        <div className="flex items-stretch gap-1.5 overflow-x-auto">
          {STREAM.map((s, i) => {
            // residual ON: each column keeps everything up to here.
            // residual OFF: each column has only this layer's note.
            const notes = residual ? STREAM.slice(0, i + 1) : [STREAM[i]]
            return (
              <div key={i} className="flex flex-1 items-stretch gap-1.5">
                <div className="flex flex-1 flex-col rounded-xl border border-edge bg-panel2/40 p-2">
                  <div className="mb-2 text-center text-[10px] uppercase tracking-wider text-slate-400">
                    {s.stage}
                  </div>
                  <div className="flex flex-1 flex-col justify-end gap-1.5">
                    {!residual && i > 0 && (
                      <div className="rounded-md border border-dashed border-hot/40 px-2 py-1 text-center text-[10px] text-hot/70">
                        earlier notes erased
                      </div>
                    )}
                    {notes.map((n) => {
                      const isNewest = n.stage === s.stage
                      return (
                        <motion.div
                          key={n.stage}
                          layout
                          className="rounded-md px-2 py-1.5 text-[11px] leading-snug"
                          style={{
                            background: isNewest ? 'rgba(124,92,255,0.22)' : 'rgba(52,211,153,0.1)',
                            border: `1px solid ${isNewest ? '#7c5cff66' : '#34d39944'}`,
                            color: isNewest ? '#e7ecf6' : '#94a3b8',
                          }}
                        >
                          <span className="mr-1">{n.emoji}</span>
                          {n.note}
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
                {i < STREAM.length - 1 && (
                  <div className="flex w-5 shrink-0 items-center justify-center">
                    <span className={residual ? 'text-good' : 'text-hot'}>{residual ? '+' : '↻'}</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div
          className={`mt-4 rounded-xl border p-3 text-sm leading-relaxed ${
            residual ? 'border-good/40 bg-good/10' : 'border-hot/40 bg-hot/10'
          } text-slate-100`}
        >
          {residual ? (
            <>
              ✅ The understanding <strong>accumulates</strong>. By the end the model knows “it” = the
              cat = an animal = the tired one. Every layer's work is preserved and built upon — and
              during training, the learning signal can flow straight back through this shortcut, which
              is what makes <strong>very deep</strong> models trainable.
            </>
          ) : (
            <>
              ❌ Each layer <strong>overwrites</strong> the last. By the end only “it’s the one that is
              tired” survives — the model has <strong>forgotten that “it” meant the cat</strong>. This
              is the "vanishing" problem that stops deep networks from learning.
            </>
          )}
        </div>
      </Panel>

      <Callout emoji="🔊">
        <strong>Where does LayerNorm fit in?</strong> Adding to the notepad over and over makes the
        numbers grow bigger and bigger. <strong className="text-white">Layer normalization</strong> is
        a volume knob applied at each step: it rescales the numbers back to a steady range (not too big,
        not too small) so the math stays stable. It doesn't change the <em>meaning</em> — just keeps the
        volume comfortable.
        <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded bg-hot/15 px-2 py-1 text-hot">[8.2, −5.1, 12.0]</span>
          <span className="text-slate-400">— normalize →</span>
          <span className="rounded bg-good/15 px-2 py-1 text-good">[0.6, −0.9, 1.2]</span>
          <span className="text-slate-500">same shape, tidy size</span>
        </div>
      </Callout>

      <Takeaway>
        The <strong>residual stream</strong> is a running notepad every layer adds to (never erases), so
        deep models keep early information and stay trainable. <strong>Layer normalization</strong> is
        the volume knob that keeps the numbers in a comfortable range along the way.
      </Takeaway>
    </Stack>
  )
}
