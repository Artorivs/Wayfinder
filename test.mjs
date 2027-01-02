import assert from 'node:assert/strict'
import { topics, questions, findings, sources, common } from './rules.ts'
import { choices, choose, evaluate, examples, suggest, unsure } from './engine.ts'
import { analyse, guides } from './guides.ts'
import { digest, read } from './train.mjs'
import model from './training/model.json' with { type: 'json' }

const seen = new Set(),
  ends = new Set()
let paths = 0,
  incomplete = 0,
  revisions = 0
function references(refs) {
  assert.ok(refs.length)
  for (const [key, article] of refs) {
    assert.ok(article.includes('条'))
    assert.equal(new URL(sources[key].url).protocol, 'https:')
    assert.match(new URL(sources[key].url).hostname, /\.gov\.cn$/)
  }
}
references(common)
function walk(act) {
  const r = evaluate(act)
  references(r.basis)
  if (r.status !== 'unknown') {
    paths++
    ends.add(r.id)
    assert.equal(r.path.length, act.answers.length)
    for (let i = 0; i < r.path.length; i++) {
      const partial = choose(act, i, unsure)
      assert.equal(partial.answers.length, i + 1)
      assert.equal(evaluate(partial).status, 'unknown')
      assert.deepEqual(evaluate(act), r)
      revisions++
    }
    return
  }
  incomplete++
  seen.add(r.id)
  const q = questions[r.id]
  const depth = act.answers.length
  assert.equal(evaluate(choose(act, depth, unsure)).status, 'unknown')
  assert.throws(() => choose(act, depth, q.options.length))
  for (const index of q.options.keys()) walk(choose(act, depth, index))
}
for (const topic of Object.keys(topics)) walk({ topic, answers: [] })
assert.deepEqual(seen, new Set(Object.keys(questions)))
assert.deepEqual(ends, new Set(Object.keys(findings)))
assert.deepEqual(
  new Set(Object.keys(findings).filter((id) => findings[id].status === 'required')),
  new Set(['onSpot', 'withheld', 'overdue', 'vested']),
)
const cases = [
  ['penalty', [0], 'required'],
  ['penalty', [1], 'limited'],
  ['penalty', [2, 0], 'limited'],
  ['info', [0, 0], 'required'],
  ['info', [0, 1], 'review'],
  ['info', [1], 'limited'],
  ['info', [2, 1], 'required'],
  ['info', [3], 'limited'],
  ['info', [2, 3], 'limited'],
  ['duty', [2, 2], 'limited'],
  ['duty', [2, 3], 'limited'],
  ['duty', [3, 4], 'limited'],
  ['duty', [2, 1, 2], 'required'],
  ['duty', [2, 1, 4], 'review'],
  ['duty', [3, 0, -1], 'unknown'],
  ['permit', [0], 'limited'],
  ['permit', [2, 1], 'required'],
  ['permit', [2], 'unknown'],
  ['force', [1], 'limited'],
  ['force', [3], 'review'],
  ['taking', [0], 'review'],
  ['taking', [1], 'limited'],
  ['taking', [3, 0, 0], 'required'],
  ['resource', [0, 1], 'limited'],
]
for (const [topic, answers, status] of cases)
  assert.equal(evaluate({ topic, answers }).status, status)
assert.ok(suggest('城管拿走货物').includes('force'))
assert.equal(evaluate(choose({ topic: 'info', answers: [0, 0] }, 0, 2)).status, 'unknown')
assert.throws(() => evaluate({ topic: 'missing', answers: [] }))
// The screen merges answers only when they lead to the same place.
for (const q of Object.values(questions))
  for (const { name, i } of choices(q.options.map(([n]) => n)))
    for (const [other, next] of q.options) if (other === name) assert.equal(next, q.options[i][1])
assert.equal(choices(['a', 'a', 'b'], 1)[0].pressed, true)
// Plain wording on screen. Legal categories stay with the sources.
const jargon = /定性|前置|履职|受理日|起算|管辖|适格|程序状态/
for (const q of Object.values(questions))
  assert.ok(!jargon.test(q.title + q.hint + q.options.map(([n]) => n).join()), q.title)
for (const f of Object.values(findings)) assert.ok(!jargon.test(f.reason), f.reason)
// Free text. The sentences in check.txt are never used for training.
{
  const known = [...Object.keys(guides), 'none'].sort()
  assert.deepEqual([...model.classes].sort(), known)
  assert.equal(model.digest, digest(), 'Run node train.mjs after editing the phrases')
  for (const id of Object.keys(topics)) assert.equal(guides[id].name, topics[id].name)
  for (const [id, g] of Object.entries(guides)) {
    assert.ok(g.parts.length && /\d{3}/.test(g.contact), id)
    assert.ok(g.materials && g.parts.some((p) => p.limits?.length), id)
    for (const p of g.parts) {
      for (const [what, when] of p.limits ?? [])
        assert.ok(what && when && !jargon.test(what + when))
      assert.ok(p.steps.length)
      references(p.basis)
      if (p.topic) assert.ok(topics[p.topic])
      assert.ok(!jargon.test(p.title + p.steps.join()) && !/[你您]/.test(p.steps.join()), p.title)
    }
  }
  const trained = new Set(read('training/phrases.txt').map(([, text]) => text))
  const rows = read('training/check.txt')
  for (const [, text] of rows) assert.ok(!trained.has(text), text)
  const offered = rows.filter(([id, text]) => {
    const { found } = analyse(text)
    return id === 'none' ? !found.length : found.includes(id)
  }).length
  assert.ok(offered / rows.length >= 0.95, 'Recognition fell to ' + offered)
  for (const [text, id, parts] of [
    [
      '警察突然要我出示身份证，我不给，他们要拉我去警局。我该怎么办？',
      'police',
      ['被要求出示身份证', '被要求或强行带往公安机关'],
    ],
    [examples[1][1], 'labour', ['拖欠工资、加班费或补偿']],
    [examples[3][1], 'fraud', ['下一步']],
  ]) {
    const { found, clear } = analyse(text)
    assert.ok(clear && found[0] === id, text)
    const fits = guides[id].parts.filter((p) => !p.pattern || p.pattern.test(text))
    assert.deepEqual(
      fits.map((p) => p.title),
      parts,
    )
  }
  // A safety matter is offered even when other words dominate.
  assert.ok(analyse('离婚后房子和存款怎么分，他昨天还打我').found.includes('violence'))
  for (const text of ['', '。。。', 'hello', '今天天气怎么样'])
    assert.deepEqual(analyse(text).found, [], text)
  console.log({ guides: known.length - 1, offered, sentences: rows.length })
}
console.log({
  paths,
  incomplete,
  questions: seen.size,
  findings: ends.size,
  revisions,
  scenarios: cases.length,
})
