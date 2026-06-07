import { useState } from 'react'
import { ChapterHeader, Prose, Stack, Takeaway } from './_shared'
import { Callout, Panel } from '../components/ui'

const TOKENS = ['The', 'cat', 'chased', 'the', 'mouse', 'that', 'squeaked']

type Head = {
  name: string
  color: string
  desc: string
  links: [number, number][] // [from, to]
}

const HEADS: Head[] = [
  {
    name: 'Subject ↔ Verb',
    color: '#7c5cff',
    desc: 'Tracks who is doing the action. Links the verb back to its subject.',
    links: [[2, 1], [6, 4]],
  },
  {
    name: 'Article ↔ Noun',
    color: '#22d3ee',
    desc: 'Connects each "the" to the noun it introduces.',
    links: [[0, 1], [3, 4]],
  },
  {
    name: 'Verb ↔ Object',
    color: '#34d399',
    desc: 'Finds what the action is done to — the verb and its target.',
    links: [[2, 4]],
  },
  {
    name: 'Next word',
    color: '#fbbf24',
    desc: 'A simple head that mostly looks at the immediately following word.',
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
  },
]

export default function MultiHead() {
  const [h, setH] = useState(0)
  const head = HEADS[h]
  const W = 700
  const H = 130
  const pad = 50
  const step = (W - pad * 2) / (TOKENS.length - 1)
  const x = (i: number) => pad + i * step
  const baseY = H - 24

  return (
    <Stack>
      <ChapterHeader
        index={5}
        emoji="🧠"
        title="Multi-Head Attention"
        tagline="One attention pass only catches one kind of relationship. So models run many in parallel — 'heads' — and each head learns to track something different: grammar, pronouns, objects, patterns."
      />

      <Prose>
        <p>
          Think of heads as a panel of specialists all reading the same sentence at once. One watches
          subjects and verbs, another links articles to nouns, another follows the action to its
          object. Their findings get combined, giving the model a rich, multi-angle view of the text.
        </p>
        <p>Switch heads below to see what each one focuses on.</p>
      </Prose>

      <Panel title="The same sentence, different specialists">
        <div className="mb-5 flex flex-wrap gap-2">
          {HEADS.map((hd, i) => (
            <button
              key={i}
              onClick={() => setH(i)}
              className={i === h ? 'btn-primary' : 'btn-ghost'}
              style={i === h ? { background: hd.color } : undefined}
            >
              Head {i + 1}: {hd.name}
            </button>
          ))}
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
          {head.links.map(([a, b], i) => {
            const x1 = x(a)
            const x2 = x(b)
            const mx = (x1 + x2) / 2
            const arcH = 20 + Math.abs(a - b) * 18
            return (
              <path
                key={i}
                d={`M ${x1} ${baseY} Q ${mx} ${baseY - arcH} ${x2} ${baseY}`}
                fill="none"
                stroke={head.color}
                strokeWidth={2.5}
                opacity={0.85}
              />
            )
          })}
          {TOKENS.map((t, i) => {
            const active = head.links.some(([a, b]) => a === i || b === i)
            return (
              <g key={i}>
                <circle cx={x(i)} cy={baseY} r={4} fill={active ? head.color : '#475569'} />
                <text
                  x={x(i)}
                  y={baseY + 18}
                  textAnchor="middle"
                  fontSize={13}
                  fill={active ? '#fff' : '#94a3b8'}
                  fontWeight={active ? 700 : 400}
                >
                  {t}
                </text>
              </g>
            )
          })}
        </svg>

        <div
          className="mt-3 rounded-xl border p-3 text-sm"
          style={{ borderColor: `${head.color}55`, background: `${head.color}11` }}
        >
          <span className="font-semibold" style={{ color: head.color }}>
            {head.name}:
          </span>{' '}
          <span className="text-slate-200">{head.desc}</span>
        </div>
      </Panel>

      <Callout emoji="🎛️">
        Real models have dozens of heads per layer, and dozens of layers — hundreds of specialists
        stacked up. Nobody programs what each head does; they each discover a useful job during
        training. Researchers later peek inside and find heads that track quotes, plurals, even code
        brackets.
      </Callout>

      <Takeaway>
        Multi-head attention = many attention passes in parallel, each capturing a different
        relationship, then merged. More heads → more kinds of patterns the model can notice at once.
      </Takeaway>
    </Stack>
  )
}
