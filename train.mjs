// Train the built-in recogniser from training/phrases.txt. Deterministic, no dependencies.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { grams, load } from './recognise.ts'
export function read(path) {
  const rows = []
  let label = ''
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (line.startsWith('[')) label = line.slice(1, -1)
    else if (line && !line.startsWith('#')) rows.push([label, line])
  }
  return rows
}
// Ties the stored model to the phrases it was trained on.
export const digest = () =>
  createHash('sha256').update(readFileSync('training/phrases.txt')).digest('hex').slice(0, 16)
export function train(rows, { rounds = 400, rate = 1, decay = 0.002 } = {}) {
  const classes = [...new Set(rows.map(([c]) => c))]
  const docs = rows.map(([c, text]) => [classes.indexOf(c), grams(text)])
  const vocab = [...new Set(docs.flatMap(([, g]) => g))].sort()
  const at = new Map(vocab.map((g, i) => [g, i]))
  const W = classes.map(() => new Float64Array(vocab.length + 1))
  const data = docs.map(([c, g]) => [
    c,
    [...g.map((x) => at.get(x)), vocab.length],
    g.length ** -0.5,
  ])
  for (let r = 0; r < rounds; r++) {
    const G = classes.map(() => new Float64Array(vocab.length + 1))
    for (const [c, idx, norm] of data) {
      const s = W.map((w) => idx.reduce((n, i) => n + w[i], 0) * norm)
      const top = Math.max(...s)
      const e = s.map((x) => Math.exp(x - top))
      const sum = e.reduce((a, b) => a + b)
      e.forEach((x, k) => {
        const d = (x / sum - (k === c ? 1 : 0)) * norm
        for (const i of idx) G[k][i] += d
      })
    }
    W.forEach((w, k) =>
      w.forEach((x, i) => (w[i] = x - rate * ((G[k][i] / data.length) * 9 + decay * x))),
    )
  }
  // Coarse weights are enough. Terms with no lasting weight are dropped.
  const terms = {}
  ;[...vocab, ''].forEach((g, i) => {
    const row = W.map((w) => Math.max(-40, Math.min(40, Math.round(w[i] * 20))))
    if (row.some(Boolean)) terms[g] = String.fromCharCode(...row.map((n) => n + 80))
  })
  return { classes, terms }
}
if (import.meta.main) {
  const model = { digest: digest(), ...train(read('training/phrases.txt')) }
  writeFileSync('training/model.json', JSON.stringify(model) + '\n')
  const rank = load(model)
  const rows = read('training/check.txt')
  const wrong = rows.filter(([c, t]) => rank(t)[0][0] !== c)
  const third = rows.filter(
    ([c, t]) =>
      !rank(t)
        .slice(0, 3)
        .some(([k]) => k === c),
  )
  console.log({
    terms: Object.keys(model.terms).length,
    checked: rows.length,
    first: rows.length - wrong.length,
    topThree: rows.length - third.length,
  })
  for (const [c, t] of wrong)
    console.log(
      c,
      t,
      rank(t)
        .slice(0, 3)
        .map(([k, p]) => k + ' ' + p.toFixed(2))
        .join(', '),
    )
}
