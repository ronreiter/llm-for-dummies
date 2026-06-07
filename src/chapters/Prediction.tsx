import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ChapterHeader, Prose, Stack, Takeaway } from './_shared'
import { Callout, Panel } from '../components/ui'

const BASE = 'The cat sat on the'
const START = '<start>'
const MAX_WORDS = 12
const ENDERS = ['.', '!', '?']

// A branching generation tree: the next-word distribution depends on the word
// you JUST picked (the real autoregressive behaviour). Pick "." and the
// sentence ends. Words not listed fall back to "end the sentence".
const TREE: Record<string, { word: string; logit: number }[]> = {
  [START]: [
    { word: 'mat', logit: 4.3 },
    { word: 'floor', logit: 3.0 },
    { word: 'rug', logit: 2.5 },
    { word: 'couch', logit: 2.0 },
    { word: 'banana', logit: -1.0 },
  ],
  mat: [
    { word: 'and', logit: 3.6 },
    { word: '.', logit: 3.3 },
    { word: 'while', logit: 2.4 },
    { word: 'as', logit: 1.8 },
  ],
  floor: [
    { word: '.', logit: 3.4 },
    { word: 'and', logit: 3.2 },
    { word: 'slowly', logit: 2.0 },
  ],
  rug: [
    { word: '.', logit: 3.4 },
    { word: 'and', logit: 3.0 },
    { word: 'nearby', logit: 1.9 },
  ],
  couch: [
    { word: 'and', logit: 3.3 },
    { word: '.', logit: 3.1 },
    { word: 'instead', logit: 1.9 },
  ],
  banana: [
    { word: '?!', logit: 2.6 },
    { word: '.', logit: 2.2 },
    { word: 'somehow', logit: 1.6 },
  ],
  and: [
    { word: 'fell', logit: 3.5 },
    { word: 'purred', logit: 3.1 },
    { word: 'closed', logit: 2.4 },
    { word: 'looked', logit: 2.0 },
    { word: 'yawned', logit: 1.6 },
  ],
  while: [
    { word: 'purring', logit: 3.2 },
    { word: 'watching', logit: 2.6 },
    { word: 'dozing', logit: 2.2 },
  ],
  as: [
    { word: 'it', logit: 3.0 },
    { word: 'the', logit: 2.7 },
    { word: 'evening', logit: 1.8 },
  ],
  fell: [
    { word: 'asleep', logit: 4.0 },
    { word: 'silent', logit: 2.2 },
    { word: 'over', logit: 2.0 },
  ],
  purred: [
    { word: 'softly', logit: 3.3 },
    { word: 'happily', logit: 2.8 },
    { word: 'loudly', logit: 1.9 },
  ],
  closed: [
    { word: 'its', logit: 3.6 },
    { word: 'both', logit: 2.0 },
  ],
  looked: [
    { word: 'around', logit: 3.0 },
    { word: 'up', logit: 2.6 },
    { word: 'outside', logit: 1.8 },
  ],
  yawned: [
    { word: 'widely', logit: 3.0 },
    { word: 'and', logit: 2.4 },
  ],
  purring: [
    { word: 'softly', logit: 3.2 },
    { word: 'gently', logit: 2.6 },
    { word: '.', logit: 2.0 },
  ],
  watching: [
    { word: 'the', logit: 3.0 },
    { word: 'birds', logit: 2.4 },
  ],
  dozing: [
    { word: 'off', logit: 3.4 },
    { word: '.', logit: 2.0 },
  ],
  asleep: [
    { word: '.', logit: 4.2 },
    { word: 'quickly', logit: 2.0 },
    { word: 'instantly', logit: 1.8 },
  ],
  its: [
    { word: 'eyes', logit: 3.6 },
    { word: 'tail', logit: 2.4 },
  ],
  eyes: [
    { word: '.', logit: 3.6 },
    { word: 'shut', logit: 2.2 },
  ],
  around: [
    { word: '.', logit: 3.0 },
    { word: 'the', logit: 2.6 },
  ],
  the: [
    { word: 'room', logit: 2.8 },
    { word: 'sun', logit: 2.6 },
    { word: 'warm', logit: 2.0 },
  ],
  it: [
    { word: 'was', logit: 3.2 },
    { word: 'felt', logit: 2.6 },
  ],
}

function softmax(logits: number[], temp: number) {
  const t = Math.max(0.05, temp)
  const scaled = logits.map((l) => l / t)
  const max = Math.max(...scaled)
  const exps = scaled.map((s) => Math.exp(s - max))
  const sum = exps.reduce((a, b) => a + b, 0)
  return exps.map((e) => e / sum)
}

const FALLBACK = [{ word: '.', logit: 3 }]
const isEnder = (w: string) => ENDERS.some((e) => w.startsWith(e))

export default function Prediction() {
  const [temp, setTemp] = useState(0.8)
  const [committed, setCommitted] = useState<string[]>([])
  const [guess, setGuess] = useState<string | null>(null)

  const lastWord = committed.length ? committed[committed.length - 1] : START
  const finished = committed.length > 0 && isEnder(committed[committed.length - 1])
  const capped = committed.length >= MAX_WORDS
  const done = finished

  // candidates depend on the word we just picked — real autoregression
  const candidates = done ? [] : capped ? [{ word: '.', logit: 5 }] : TREE[lastWord] ?? FALLBACK

  const ranked = useMemo(() => {
    if (!candidates.length) return []
    const probs = softmax(candidates.map((c) => c.logit), temp)
    return candidates.map((c, i) => ({ ...c, p: probs[i] })).sort((a, b) => b.p - a.p)
  }, [candidates, temp])

  const current = guess ?? ranked[0]?.word ?? null

  function guessAgain() {
    const r = Math.random()
    let acc = 0
    for (const c of ranked) {
      acc += c.p
      if (r <= acc) {
        setGuess(c.word)
        return
      }
    }
    setGuess(ranked[0]?.word ?? null)
  }

  function nextWord() {
    if (done || !current) return
    setCommitted((c) => [...c, current])
    setGuess(null)
  }

  function reset() {
    setCommitted([])
    setGuess(null)
  }

  const sentenceSoFar = committed.reduce((s, w) => (isEnder(w) ? s + w : s + ' ' + w), BASE)

  return (
    <Stack>
      <ChapterHeader
        index={8}
        emoji="🎲"
        title="Next-Token Prediction"
        tagline="The model does only one thing: turn the final vector into a probability for every possible next word, pick one, append it — then do it all again. That loop is how it writes whole sentences."
      />

      <Prose>
        <p>
          The last word's vector becomes a raw score (a <strong className="text-white">logit</strong>)
          for every word in the vocabulary. <strong className="text-white">Softmax</strong> turns those
          scores into percentages that sum to 100%. The model picks a word, sticks it on the end, and
          feeds the whole thing back in — so the <em>next</em> guess depends on the word it just chose.
        </p>
        <p>
          You be the model. Press <strong className="text-accent2">Next Word</strong> to write the
          sentence one token at a time. (Pick a “.” to end it.)
        </p>
      </Prose>

      <Panel title="Write the sentence, one word at a time">
        <div className="mb-4 rounded-xl border border-edge bg-ink px-4 py-3 font-mono text-base leading-relaxed">
          <span className="text-slate-200">{sentenceSoFar}</span>{' '}
          {!done && (
            <motion.span
              key={current ?? 'blank'}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded bg-accent/20 px-1.5 text-accent"
            >
              {current ?? '___'}
            </motion.span>
          )}
          {done && <span className="text-good"> ✓</span>}
        </div>

        {done ? (
          <div className="rounded-xl border border-good/40 bg-good/10 p-4 text-sm leading-relaxed text-slate-100">
            🎉 You just generated a sentence the same way every LLM does — one word at a time, each one
            predicted from <strong>everything written so far</strong>. Notice the choices changed based
            on the previous word: that's autoregression. ChatGPT writing a whole essay is just this
            loop, repeated hundreds of times. Hit <strong>Reset</strong> to try a different path.
          </div>
        ) : (
          <>
            <div className="mb-1 text-xs uppercase tracking-wider text-slate-400">
              next-word probabilities — given “{lastWord === START ? 'the' : lastWord}”
            </div>
            <div className="space-y-1.5">
              {ranked.map((c) => {
                const isCurrent = c.word === current
                return (
                  <div key={c.word} className="flex items-center gap-3">
                    <span className="w-16 shrink-0 text-right font-mono text-xs text-slate-300">{c.word}</span>
                    <div className="relative h-6 flex-1 overflow-hidden rounded-md bg-ink">
                      <motion.div
                        className="absolute inset-y-0 left-0 rounded-md"
                        style={{
                          background: isCurrent
                            ? 'linear-gradient(90deg,#fbbf24,#fb7185)'
                            : 'linear-gradient(90deg,#7c5cff,#22d3ee)',
                        }}
                        animate={{ width: `${c.p * 100}%` }}
                        transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                      />
                    </div>
                    <span className="w-12 shrink-0 font-mono text-xs text-slate-400">
                      {(c.p * 100).toFixed(0)}%
                    </span>
                  </div>
                )
              })}
            </div>
          </>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button onClick={nextWord} disabled={done} className="btn-primary">
            Next Word ▶
          </button>
          <button onClick={guessAgain} disabled={done} className="btn-ghost">
            🎲 Guess again
          </button>
          <button onClick={reset} className="btn-ghost">
            ↺ Reset
          </button>
        </div>

        <label className="mt-4 flex items-center gap-3 text-sm text-slate-300">
          <span className="whitespace-nowrap">Temperature {temp.toFixed(2)}</span>
          <input
            type="range"
            min={0.1}
            max={2}
            step={0.05}
            value={temp}
            onChange={(e) => setTemp(parseFloat(e.target.value))}
            className="w-full max-w-xs accent-accent"
          />
        </label>
        <p className="mt-2 text-xs text-slate-400">
          The candidate words <strong>change based on the word you just picked</strong> — choose “and”
          and you'll get verbs next; choose “.” and the sentence ends. <strong>Guess again</strong>{' '}
          re-rolls this step; crank the temperature up and it gets adventurous (you might land on
          “banana”).
        </p>
      </Panel>

      <Callout emoji="♻️">
        This loop — predict, append, repeat — is the <em>entire</em> trick behind text generation. Every
        answer, story, or block of code a model produces is just this single next-word guess, run over
        and over, each step conditioned on everything written so far.
      </Callout>

      <Takeaway>
        Everything in the model funnels down to a probability distribution over the next word — and that
        distribution depends on every word chosen before it. "Temperature" controls how boldly it picks.
        Choose a word, append it, run the whole pipeline again — that autoregressive loop is how an LLM
        writes.
      </Takeaway>
    </Stack>
  )
}
