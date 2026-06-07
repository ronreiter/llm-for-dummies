import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ChapterHeader, Prose, Stack, Takeaway } from './_shared'
import { Callout, Panel } from '../components/ui'

const LAYERS = 10

/** Simulate the magnitude of the signal as it passes through layers. */
function simulate(residual: boolean, norm: boolean) {
  const mags: number[] = []
  let m = 1
  for (let i = 0; i < LAYERS; i++) {
    const delta = 0.55 // each layer's own contribution magnitude
    if (residual) {
      // new = old + block(old): contributions accumulate, so magnitude grows
      m = m + delta
      // layer norm rescales that growing sum back to a stable, healthy size
      if (norm) m = 1
    } else {
      // new = block(old): each block overwrites and shrinks the signal.
      // Layer norm can't rescue information that's already been thrown away.
      m = m * 0.6
    }
    mags.push(m)
  }
  return mags
}

export default function Residual() {
  const [residual, setResidual] = useState(true)
  const [norm, setNorm] = useState(true)
  const mags = useMemo(() => simulate(residual, norm), [residual, norm])
  const maxMag = Math.max(1, ...mags)

  const verdict = !residual
    ? 'Signal fades away — early layers are forgotten ("vanishing" problem). Layer norm alone can\'t fix this; you need the residual shortcut.'
    : norm
      ? 'Stable and healthy — the signal keeps a steady size while still growing in richness.'
      : 'Signal keeps growing without limit — training becomes unstable. Turn on layer norm to tame it.'

  return (
    <Stack>
      <ChapterHeader
        index={7}
        emoji="🔁"
        title="Residual Stream & LayerNorm"
        tagline="Models stack dozens of attention + feed-forward blocks. Two simple tricks keep that deep tower from collapsing: residual connections (a shortcut that adds, never replaces) and layer normalization (a volume knob)."
      />

      <Prose>
        <p>
          Instead of each layer <em>replacing</em> the previous result, it <strong className="text-white">adds</strong>{' '}
          a small update to a shared "residual stream" — like passing a note down a line where everyone
          can scribble in the margin without erasing what came before. Meanwhile{' '}
          <strong className="text-white">layer normalization</strong> rescales the numbers each step so
          they never blow up or shrink to nothing.
        </p>
        <p>Toggle the two tricks and watch the signal's strength across 10 layers.</p>
      </Prose>

      <Panel title="Signal strength through the layers">
        <div className="mb-5 flex flex-wrap gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-200">
            <input type="checkbox" checked={residual} onChange={(e) => setResidual(e.target.checked)} className="h-4 w-4 accent-accent" />
            Residual connections
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-200">
            <input type="checkbox" checked={norm} onChange={(e) => setNorm(e.target.checked)} className="h-4 w-4 accent-accent2" />
            Layer normalization
          </label>
        </div>

        <div className="flex items-end gap-2" style={{ height: 196 }}>
          {mags.map((m, i) => (
            <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1" style={{ height: '100%' }}>
              <motion.div
                className="w-full rounded-t-md"
                style={{
                  background:
                    !residual ? '#fb7185' : norm ? 'linear-gradient(180deg,#34d399,#22d3ee)' : '#fbbf24',
                }}
                initial={false}
                animate={{ height: Math.max(4, (m / maxMag) * 168) }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              />
              <span className="font-mono text-[10px] text-slate-500">L{i + 1}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-edge bg-panel2/60 p-3 text-sm text-slate-200">
          {verdict}
        </div>
      </Panel>

      <Callout emoji="🛤️">
        The residual stream is like a highway running through the whole model. Each layer takes an
        exit, does its work, and merges its result back on. Because the original information stays on
        the highway, gradients flow cleanly during training — which is exactly what makes very deep
        networks trainable at all.
      </Callout>

      <Takeaway>
        Residual connections let information (and learning signal) flow straight through dozens of
        layers without being lost; layer normalization keeps the numbers in a comfortable range. These
        unglamorous tricks are what make deep transformers actually work.
      </Takeaway>
    </Stack>
  )
}
