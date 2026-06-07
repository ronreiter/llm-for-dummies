import { motion } from 'framer-motion'
import { ChapterHeader, Prose, Stack, Takeaway } from './_shared'
import { Callout } from '../components/ui'
import type { ChapterProps } from './types'

const stages = [
  { i: 1, emoji: '🔤', label: 'Tokenize', desc: 'text → numbers' },
  { i: 2, emoji: '🧭', label: 'Embed', desc: 'numbers → meaning vectors' },
  { i: 3, emoji: '📍', label: 'Position', desc: 'add word order' },
  { i: 4, emoji: '👀', label: 'Attention', desc: 'words look at words' },
  { i: 5, emoji: '🧠', label: 'Multi-Head', desc: 'many views at once' },
  { i: 6, emoji: '⚙️', label: 'Feed-Forward', desc: 'think per word' },
  { i: 7, emoji: '🔁', label: 'Residual', desc: 'stack & stabilize' },
  { i: 8, emoji: '🎲', label: 'Predict', desc: 'pick next word' },
]

export default function Intro({ goto }: ChapterProps) {
  return (
    <Stack>
      <ChapterHeader
        index={0}
        emoji="🤖"
        title="How LLMs Actually Work"
        tagline="A large language model is a very fancy autocomplete. This course shows you exactly how it turns your words into its next word — one simple step at a time."
      />

      <Prose>
        <p>
          When you type a message to ChatGPT, it doesn't "understand" you like a human. It runs your
          text through a pipeline of math, and at the very end it does one thing:{' '}
          <strong className="text-white">guesses the next word</strong>. Then it does that again, and
          again, until it has written a full answer.
        </p>
        <p>Here's the whole journey. Click any stage to jump straight to that lesson.</p>
      </Prose>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stages.map((s) => (
          <motion.button
            key={s.i}
            onClick={() => goto(s.i)}
            whileHover={{ y: -4, scale: 1.02 }}
            className="card flex flex-col items-start gap-1 text-left hover:border-accent"
          >
            <span className="text-2xl">{s.emoji}</span>
            <span className="font-semibold text-white">{s.label}</span>
            <span className="text-xs text-slate-400">{s.desc}</span>
          </motion.button>
        ))}
      </div>

      <Callout emoji="🍕">
        Think of the model like a kitchen line. Raw text goes in one end, gets chopped, seasoned, and
        cooked at each station, and a finished "next word" comes out the other end. None of the
        stations are magic — they're just predictable steps.
      </Callout>

      <Takeaway>
        An LLM never sees letters or meaning the way you do. It sees numbers, transforms them through a
        fixed set of steps, and outputs a probability for every possible next word. Everything in this
        course is about <strong>what happens between your text and that guess.</strong>
      </Takeaway>
    </Stack>
  )
}
