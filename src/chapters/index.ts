import type { ComponentType } from 'react'
import type { ChapterProps } from './types'
import Intro from './Intro'
import Tokenization from './Tokenization'
import Embeddings from './Embeddings'
import Positional from './Positional'
import Attention from './Attention'
import MultiHead from './MultiHead'
import FeedForward from './FeedForward'
import Residual from './Residual'
import Prediction from './Prediction'
import Architecture from './Architecture'

export interface ChapterMeta {
  id: string
  title: string
  emoji: string
  Component: ComponentType<ChapterProps>
}

export const chapters: ChapterMeta[] = [
  { id: 'intro', title: 'Overview', emoji: '🤖', Component: Intro },
  { id: 'tokenization', title: 'Tokenization', emoji: '🔤', Component: Tokenization },
  { id: 'embeddings', title: 'Embeddings', emoji: '🧭', Component: Embeddings },
  { id: 'positional', title: 'Positional Encoding', emoji: '📍', Component: Positional },
  { id: 'attention', title: 'Attention', emoji: '👀', Component: Attention },
  { id: 'multihead', title: 'Multi-Head Attention', emoji: '🧠', Component: MultiHead },
  { id: 'feedforward', title: 'Feed-Forward Network', emoji: '⚙️', Component: FeedForward },
  { id: 'residual', title: 'Residual & LayerNorm', emoji: '🔁', Component: Residual },
  { id: 'prediction', title: 'Next-Token Prediction', emoji: '🎲', Component: Prediction },
  { id: 'architecture', title: 'Architecture vs. Weights', emoji: '🏗️', Component: Architecture },
]
