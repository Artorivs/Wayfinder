import assert from 'node:assert/strict'
import * as fc from 'fast-check'
import {
  fresh,
  branch,
  gate,
  period,
  route,
  workday,
  addDays,
  validDate,
  validate,
} from './model.ts'
import { assist, seal, restore, selectModel, scrub, endpoint } from './privacy.ts'
const act = {
  ...fresh('penalty'),
  branches: [{ topic: 'penalty', answers: [0] }],
  clear: true,
  method: '当场作出',
  proceeding: '尚未受理',
}
const event = (date, kind = '决定作出') => ({
  date,
  kind,
  id: crypto.randomUUID(),
  label: '示例',
  links: [act.id],
  disputed: false,
})
const set = [event('2026-08-02')]
const later = {
  ...act,
  branches: [{ topic: 'penalty', answers: [1] }],
  method: '邮寄送达（已核实签收）',
}
assert.deepEqual(period(act, set), {
  warning: '',
  start: '2026-08-02',
  nominal: '2026-10-01',
  end: '2026-10-08',
})
assert.equal(period(later, [...set, event('2026-08-03', '签收或拒收')]).end, '2026-10-08')
for (const records of [
  [],
  set,
  [...set, event('2026-08-01', '签收或拒收')],
  [...set, event('2026-08-04', '签收或拒收'), event('2026-08-03', '知悉')],
])
  assert.ok(period(later, records).warning)
for (const records of [
  [],
  [...set, ...set],
  [{ ...set[0], disputed: true }],
  [event('2026-06-30')],
  [event('2027-12-02')],
  [event('2026-02-29')],
  [...set, event('2026-08-04', '起诉受理')],
])
  assert.ok(period(act, records).warning)
for (const patch of [
  { conflict: true },
  { clear: false },
  { identified: false },
  { proceeding: '法院已受理' },
  { method: '' },
  { chosen: -1 },
  { branches: [{ topic: 'penalty', answers: [-1] }] },
])
  assert.ok(period({ ...act, ...patch }, set).warning)
assert.equal(gate(branch(act, 'force'), set).length > 0, true)
assert.equal(branch(act, 'penalty'), act)
assert.equal(route({ ...act, proceeding: '法院已受理' }, set)[1], '同一行为不得再申请复议')
assert.ok(
  !workday('2027-02-06') && workday('2027-02-14') && workday('2026-09-20') && workday('2027-05-08'),
)
assert.ok(validDate('2028-02-29') && !validDate('2027-02-29'))
assert.throws(() => workday('2028-01-01'))
fc.assert(
  fc.property(fc.integer({ min: 0, max: 481 }), fc.boolean(), (n, conflict) => {
    const start = addDays('2026-07-01', n)
    const entries = [event(start)]
    const r = period(act, entries)
    assert.equal(r.nominal, addDays(start, 60))
    assert.ok(r.end >= r.nominal && workday(r.end))
    for (let d = r.nominal; d < r.end; d = addDays(d, 1)) assert.equal(workday(d), false)
    assert.deepEqual(
      period(act, [...entries, { ...event(start), links: ['another'], disputed: conflict }]),
      r,
    )
    assert.ok(period({ ...act, conflict: true }, entries).warning)
  }),
  { numRuns: 1000, seed: 51052 },
)
const d = { note: 'private', entries: set, items: [act] }
assert.throws(() => validate({ ...d, items: [act, act] }))
const pw = 'test example key',
  sealed = await seal(d, pw)
assert.deepEqual(await restore(sealed, pw), d)
await assert.rejects(restore(sealed, 'incorrect example'))
const bytes = new Uint8Array(await sealed.arrayBuffer())
bytes[bytes.length - 1] ^= 1
await assert.rejects(restore(new Blob([bytes]), pw))
assert.equal(selectModel('罚款和扣押', 'simple', 'pro').model, 'pro')
assert.equal(selectModel('罚款', 'simple', 'pro').model, 'simple')
assert.ok(!scrub('姓名：某某，13812345678').includes('某某'))
assert.throws(() => endpoint('http://untrusted.example/v1/chat/completions'))
const cache = new Map()
let count = 0
globalThis.fetch = async (url, request) => {
  count++
  assert.equal(request.redirect, 'error')
  return Response.json({
    choices: [
      {
        message: {
          content: JSON.stringify({
            topics: ['force', 'malformed'],
            questions: ['标题是什么？', '直接起诉'],
          }),
        },
      },
    ],
  })
}
const run = (model, preview) =>
  assist(
    'http://localhost:11434/v1/chat/completions',
    model,
    '',
    preview,
    cache,
    new AbortController().signal,
  )
assert.deepEqual((await run('m', '拿走')).hint, { topics: ['force'], questions: ['标题是什么？'] })
assert.equal((await run('m', '拿走')).hit, true)
await run('m2', '拿走')
await run('m', '没收')
assert.equal(count, 3)
console.log(
  '1000 generated date and independence checks, boundary cases, archive round trip, rejection and mock adapter checks passed',
)
assert.ok(gate(act, [...set, event('2026-08-01')]))
assert.ok(gate(act, [...set, event('2026-08-03', '复议受理')]))
import { simulate, scenarios } from './simulation.ts'
import { matches, routeModel } from './privacy.ts'
for (const stage of Object.keys(scenarios)) {
  assert.equal(simulate(stage, '2026-08-01', false).end, undefined)
  for (const d of ['2026-06-30', '2027-02-29', '2027-12-31', ''])
    assert.ok(simulate(stage, d, true).warning)
}
assert.equal(simulate('ordinary', '2026-08-02', true).end, '2026-10-08')
assert.equal(simulate('simple', '2026-08-02', true).end, '2026-09-01')
for (const stage of ['uphold', 'change', 'reject', 'late'])
  assert.equal(simulate(stage, '2026-09-16', true).end, '2026-10-08')
assert.equal(simulate('direct', '2026-09-17', true).end, '2027-03-17')
assert.ok(simulate('direct', '2026-08-31', true).warning)
assert.ok(gate(later, [...set, event('2026-08-01', '签收或拒收')]))
assert.ok(gate(later, [...set, event('2026-08-03', '签收或拒收'), event('2026-08-04', '电子到达')]))
assert.ok(gate(later, [event('2026-08-03', '知悉'), event('2026-08-04', '知悉')]))
assert.deepEqual(matches('扣押和处罚', [['penalty'], ['force', 'penalty']]), ['force', 'penalty'])
assert.deepEqual(matches('扣押', [['permit']]), [])
assert.equal(
  routeModel('扣押和处罚', 'a', 'b', 'http://localhost/v1/chat/completions', 2).model,
  'a',
)
assert.equal(
  routeModel('扣押和处罚', 'a', 'b', 'https://example.org/v1/chat/completions', 2).model,
  'b',
)
globalThis.fetch = async () => new Response('a'.repeat(64001))
await assert.rejects(() => run('m', 'different input'), /回复过长/)
console.log('Simulations, mixed service, local routing, topic comparison and size limits passed')
