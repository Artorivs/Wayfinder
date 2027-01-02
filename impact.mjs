// Pin reviewed source metadata, direct citations and executable paths. No network access.
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { topics, questions, findings, sources, common, reviewed } from './rules.ts'
import { scenarios } from './simulation.ts'
const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const record = {}
function walk(id, path, refs) {
  const q = questions[id]
  if (q) {
    q.options.forEach(([_, next], i) => walk(next, [...path, id + '-' + i], [...refs, q]))
    return
  }
  const nodes = [...refs, findings[id]]
  const ids = [...new Set([...nodes.flatMap((n) => n.basis), ...common].map(([source]) => source))]
  record[[...path, id].join('/')] = hash([nodes, common, ids.map((k) => sources[k])])
}
for (const [id, t] of Object.entries(topics)) walk(t.start, [id], [])
for (const [name, scenario] of Object.entries(scenarios))
  record['simulation/' + name] = hash([scenario, sources.review, sources.time, sources.suit])
for (const path of ['model.ts', 'simulation.ts', 'workspace.tsx', 'lab.tsx', 'guides.ts'])
  record['manual-review/' + path] = hash(readFileSync(path, 'utf8'))
const file = 'verification/review.json'
if (process.argv.includes('--record'))
  writeFileSync(file, JSON.stringify({ reviewed, record }, null, 2) + '\n')
const previous = JSON.parse(readFileSync(file, 'utf8'))
const changed = [...new Set([...Object.keys(record), ...Object.keys(previous.record)])].filter(
  (k) => record[k] !== previous.record[k],
)
if (changed.length || previous.reviewed !== reviewed) {
  console.error('Review sources, cases and affected paths before updating the baseline', changed)
  process.exitCode = 1
} else console.log(Object.keys(record).length, 'review fingerprints matched')
