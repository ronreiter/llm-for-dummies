import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChapterHeader, Prose, Stack, Takeaway } from './_shared'
import { Callout, Panel } from '../components/ui'

// Each word's MEANING vector is the same no matter where the word appears.
const MEANING: Record<string, number[]> = {
  dog: [0.9, -0.3, 0.5],
  bites: [-0.2, 0.7, 0.6],
  man: [0.1, 0.4, 0.8],
}

// Each slot gets a distinct "position stamp" built from sine/cosine waves.
const STAMP: number[][] = [
  [0.0, 1.0, 0.0], // slot 0
  [0.8, 0.5, 0.9], // slot 1
  [0.9, -0.4, 0.5], // slot 2
]

const SENTENCES = {
  a: ['Dog', 'bites', 'man'],
  b: ['Man', 'bites', 'dog'],
}

const add = (a: number[], b: number[]) => a.map((v, i) => v + b[i])

/** Compact 4-cell vector, colored by sign. */
function MiniVec({ v, dim = false }: { v: number[]; dim?: boolean }) {
  return (
    <div className="flex gap-1">
      {v.map((x, i) => {
        const t = Math.max(-1, Math.min(1, x))
        const bg = dim
          ? 'rgba(71,85,105,0.25)'
          : t >= 0
            ? `rgba(52,211,153,${0.18 + t * 0.6})`
            : `rgba(251,113,133,${0.18 + Math.abs(t) * 0.6})`
        return (
          <div
            key={i}
            className="flex h-8 w-9 items-center justify-center rounded font-mono text-[10px]"
            style={{ background: bg, border: '1px solid #2a3552', color: dim ? '#64748b' : '#e7ecf6' }}
          >
            {dim ? '—' : x.toFixed(1)}
          </div>
        )
      })}
    </div>
  )
}

export default function Positional() {
  const [order, setOrder] = useState<'a' | 'b'>('a')
  const [posOn, setPosOn] = useState(true)
  const sentence = SENTENCES[order]
  const dogSlot = sentence.findIndex((w) => w.toLowerCase() === 'dog')

  return (
    <Stack>
      <ChapterHeader
        index={3}
        emoji="📍"
        title="Positional Encoding"
        tagline="Embeddings know what each word means, but not where it sits. Yet 'dog bites man' and 'man bites dog' are very different! So each word gets stamped with its place in line."
      />

      <Prose>
        <p>
          Here's the problem: the meaning vector for "dog" is the <strong className="text-white">exact
          same numbers</strong> whether "dog" is the first word or the last word. Attention (next
          chapter) looks at all words at once with no built-in sense of order — so without help, it
          sees a sentence as just an unordered <em>bag</em> of word-vectors.
        </p>
        <p>
          The fix: before the words move on, we <strong className="text-white">add a position stamp</strong>{' '}
          to each one. "Dog" in slot 0 and "dog" in slot 2 end up with different final vectors.
        </p>
      </Prose>

      <Panel title="meaning + position = a vector that knows where it is">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="text-sm text-slate-400">Sentence:</span>
          <button onClick={() => setOrder('a')} className={order === 'a' ? 'btn-primary' : 'btn-ghost'}>
            Dog bites man
          </button>
          <button onClick={() => setOrder('b')} className={order === 'b' ? 'btn-primary' : 'btn-ghost'}>
            Man bites dog
          </button>
          <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm text-slate-200">
            <input type="checkbox" checked={posOn} onChange={(e) => setPosOn(e.target.checked)} className="h-4 w-4 accent-accent" />
            Add position stamp
          </label>
        </div>

        {/* legend */}
        <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
          Each row:
          <span className="rounded bg-good/15 px-1.5 py-0.5 text-good">word's meaning</span>
          <span className="text-slate-500">+</span>
          <span className="rounded bg-accent/15 px-1.5 py-0.5 text-accent">its slot's position stamp</span>
          <span className="text-slate-500">=</span>
          <span className="rounded bg-accent2/15 px-1.5 py-0.5 text-accent2">final stamped vector</span>
        </div>

        <div className="space-y-2 overflow-x-auto">
          {sentence.map((word, slot) => {
            const meaning = MEANING[word.toLowerCase()]
            const stamp = STAMP[slot]
            const result = posOn ? add(meaning, stamp) : meaning
            const isDog = word.toLowerCase() === 'dog'
            return (
              <motion.div
                key={`${word}-${slot}`}
                layout
                className={`flex items-center gap-3 rounded-xl border p-2 ${
                  isDog ? 'border-accent2 bg-accent2/10' : 'border-edge bg-panel2/40'
                }`}
              >
                <div className="flex w-[138px] shrink-0 items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent/20 font-mono text-xs text-accent">
                    {slot}
                  </span>
                  <span className="chip" style={{ background: '#22d3ee22', border: '1px solid #22d3ee66' }}>
                    {word}
                  </span>
                  {isDog && <span className="text-xs text-accent2">👈 watch</span>}
                </div>
                <MiniVec v={meaning} />
                <span className="text-slate-500">{posOn ? '+' : ''}</span>
                <MiniVec v={stamp} dim={!posOn} />
                <span className="text-slate-500">=</span>
                <MiniVec v={result} />
              </motion.div>
            )
          })}
        </div>

        <div
          className={`mt-4 rounded-xl border p-3 text-sm leading-relaxed ${
            posOn ? 'border-good/40 bg-good/10 text-slate-100' : 'border-warn/40 bg-warn/10 text-slate-100'
          }`}
        >
          {posOn ? (
            <>
              ✅ <strong>"dog"</strong> sits in slot <strong>{dogSlot}</strong> here, so it's stamped
              with slot {dogSlot}'s pattern. Flip the sentence and watch <strong>"dog"</strong>'s{' '}
              <em>final vector change</em> — even though its meaning vector never moved. That different
              final vector is the <em>only</em> way the model knows who did the biting.
            </>
          ) : (
            <>
              ⚠️ With no stamp, <strong>"dog"</strong>'s final vector is identical in both sentences.
              The model just sees a bag of three word-vectors, so "dog bites man" and "man bites dog"
              look <em>exactly the same</em> to it. Turn the stamp on to fix this.
            </>
          )}
        </div>
      </Panel>

      <Callout emoji="🌊">
        Where do the stamps come from? Sine and cosine waves of different speeds, so every slot gets a
        unique pattern. Modern models (like Llama) use a slicker version called <strong>RoPE</strong>{' '}
        that captures <em>relative</em> distance ("3 words apart") — but the goal is the same: give
        each word a sense of where it is.
      </Callout>

      <Takeaway>
        Word meaning + word position = a representation that knows both <em>what</em> a word is and{' '}
        <em>where</em> it sits. Same word in a different slot → different vector. Now the model is ready
        to let words look at each other.
      </Takeaway>
    </Stack>
  )
}
