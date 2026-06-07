# 🤖 LLM for Dummies

**▶ Live site: https://ronreiter.github.io/llm-for-dummies/**

An interactive, single-page React app that teaches how large language models actually work — one simple, visual step at a time. Inspired by [how-llms-actually-work](https://www.0xkato.xyz/how-llms-actually-work/).

Pick a chapter from the sidebar, read the plain-language explanation, play with the interactive widget, and click **Next**. Progress is saved in your browser.

## Chapters

0. **Overview** — the whole pipeline, clickable
1. **Tokenization** — type text, watch it split into tokens + IDs
2. **Embeddings** — words as vectors in a 2D meaning-space
3. **Positional Encoding** — why word order matters, sinusoidal fingerprints
4. **Attention** — pick a word, see what it attends to (with causal mask)
5. **Multi-Head Attention** — switch heads, see different specializations
6. **Feed-Forward Network** — expand → ReLU → compress, step by step
7. **Residual & LayerNorm** — toggle the tricks that keep deep models stable
8. **Next-Token Prediction** — softmax, temperature, and sampling
9. **Architecture vs. Weights** — same blueprint, different brains

> All numbers and visuals are illustrative — built for intuition, not numerical accuracy.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build to dist/
```

## Stack

Vite · React + TypeScript · Tailwind CSS · Framer Motion. No backend — fully static.
