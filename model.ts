import { evaluate } from './engine.ts'
import type { Act } from './engine.ts'
import { topics } from './rules.ts'

export type Item = {
  id: string
  branches: Act[]
  chosen: number
  conflict: boolean
  identified: boolean
  method: string
  clear: boolean
  proceeding: string
}
export const kinds = [
  '事实经过',
  '决定作出',
  '签收或拒收',
  '电子到达',
  '知悉',
  '提出申请',
  '证据材料',
  '法律关系',
  '复议受理',
  '起诉受理',
]
export type Entry = {
  id: string
  kind: string
  date: string
  label: string
  links: string[]
  disputed: boolean
}
export type Dossier = { note: string; items: Item[]; entries: Entry[] }
export const uuid = () => crypto.randomUUID()
export function fresh(topic: string): Item {
  return {
    id: uuid(),
    branches: [{ topic, answers: [] }],
    chosen: 0,
    conflict: false,
    identified: true,
    method: '',
    clear: false,
    proceeding: '',
  }
}
export function branch(item: Item, topic: string) {
  if (item.branches.some((a) => a.topic === topic)) return item
  return {
    ...item,
    branches: [...item.branches, { topic, answers: [] }],
    chosen: -1,
    clear: false,
    method: '',
  }
}
export function disputed(item: Item, entries: Entry[]) {
  const linked = entries.filter((e) => e.links.includes(item.id))
  const dates = new Set(linked.filter((e) => e.kind === '决定作出' && e.date).map((e) => e.date))
  const statusConflict = linked.some(
    (e) =>
      (e.kind === '复议受理' && item.proceeding !== '复议已受理且进行中') ||
      (e.kind === '起诉受理' && item.proceeding !== '法院已受理'),
  )
  return (
    dates.size > 1 ||
    statusConflict ||
    item.conflict ||
    entries.some((e) => e.links.includes(item.id) && e.disputed)
  )
}
export function gate(i: Item, entries: Entry[]) {
  if (disputed(i, entries)) return '材料有冲突，核对来源与日期'
  if (!i.identified) return '行为是否独立尚未确认'
  if (!i.branches[i.chosen]) return '存在多种定性，先确认适用分支'
  return ''
}
export function route(i: Item, entries: Entry[]) {
  const pending = gate(i, entries)
  if (pending) return [pending, '仅比较假设', '保留其他行为的判断']
  if (i.proceeding === '复议已受理且进行中')
    return ['复议已受理', '复议期间不得对同一行为起诉', '核对复议结果及后续期限']
  if (i.proceeding === '法院已受理')
    return ['法院已受理', '同一行为不得再申请复议', '核实案件状态及特别程序']
  const r = evaluate(i.branches[i.chosen]!)
  return r.status === 'required'
    ? ['命中前置规定', '先申请行政复议', '不服时核查能否起诉及期限']
    : r.status === 'limited'
      ? ['本项未触发', '查其他前置规定及受案范围', '条件具备时比较复议与诉讼']
      : [r.status === 'unknown' ? '补充事实' : '人工核实', '核实适用条文', '暂缓确定路径']
}
export function validDate(s: string) {
  return (
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s
  )
}
export function addDays(date: string, n: number) {
  if (!validDate(date)) throw Error('Invalid civil date')
  return new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10)
}
const shifts = [
  '2026-09-20',
  '2026-10-10',
  '2027-01-31',
  '2027-02-14',
  '2027-05-08',
  '2027-09-26',
  '2027-10-09',
]
const holidays = [
  ['2026-09-25', '2026-09-27'],
  ['2026-10-01', '2026-10-07'],
  ['2027-01-01', '2027-01-03'],
  ['2027-02-05', '2027-02-13'],
  ['2027-04-03', '2027-04-05'],
  ['2027-05-01', '2027-05-05'],
  ['2027-06-09', '2027-06-09'],
  ['2027-09-15', '2027-09-15'],
  ['2027-10-01', '2027-10-07'],
] as const
export function workday(date: string) {
  if (!validDate(date) || date < '2026-07-01' || date > '2027-12-31')
    throw Error('Outside calendar')
  return (
    shifts.includes(date) ||
    (![0, 6].includes(new Date(date).getUTCDay()) &&
      !holidays.some(([a, b]) => date >= a && date <= b))
  )
}
export const methods: Record<string, string> = {
  当场作出: '决定作出',
  '直接送达（签收或拒收）': '签收或拒收',
  '邮寄送达（已核实签收）': '签收或拒收',
  '电子送达（指定系统）': '电子到达',
}
export type Period = { warning: string; start?: string; nominal?: string; end?: string }
export function period(i: Item, entries: Entry[]): Period {
  const block = gate(i, entries)
  if (block) return { warning: block }
  if (i.proceeding !== '尚未受理') return { warning: '请确认程序状态。已受理案件应另核期限。' }
  const result = evaluate(i.branches[i.chosen]!)
  if (!['onSpot', 'later'].includes(result.id))
    return { warning: '仅测算普通处罚决定首次申请复议的情形。履职、其他行为与诉讼期限另核。' }
  if (!Object.hasOwn(methods, i.method) || (result.id === 'onSpot') !== (i.method === '当场作出'))
    return { warning: '选择与作答一致的作出或送达方式。' }
  const linked = entries.filter((e) => e.links.includes(i.id))
  if (linked.some((e) => ['复议受理', '起诉受理', '提出申请'].includes(e.kind)))
    return { warning: '已有申请或受理记录，须核对程序进度。' }
  const dates = (k: string) => linked.filter((e) => e.kind === k).map((e) => e.date)
  const made = dates('决定作出'),
    trigger = dates(methods[i.method]!)
  if (made.length !== 1 || trigger.length !== 1 || !validDate(made[0]!) || !validDate(trigger[0]!))
    return { warning: '请为本行为关联唯一且有日期的决定作出记录，另按送达方式补充起算记录。' }
  const start = trigger[0]!
  if (made[0]! < '2026-07-01' || made[0]! > start || dates('知悉').some((d) => d !== start))
    return { warning: '存在旧案、日期冲突或不同知悉日，需单独核查。' }
  if (!i.clear) return { warning: '请先核实告知、起算依据与特殊情形。' }
  const nominal = addDays(start, 60)
  if (nominal > '2027-12-31') return { warning: '届满日期超出已核对日历。' }
  let end = nominal
  while (!workday(end)) {
    end = addDays(end, 1)
    if (end > '2027-12-31') return { warning: '顺延超出日历。' }
  }
  return { warning: '', start, nominal, end }
}
export function validate(data: Dossier) {
  const str = (s: unknown, max = 120) => typeof s === 'string' && s.length <= max
  if (
    !str(data.note, 12000) ||
    !Array.isArray(data.items) ||
    !Array.isArray(data.entries) ||
    data.items.length > 100 ||
    data.entries.length > 500
  )
    throw Error('Invalid case')
  const ids = new Set<string>()
  for (const i of data.items) {
    if (
      !str(i.id) ||
      !i.id ||
      ids.has(i.id) ||
      !Array.isArray(i.branches) ||
      !i.branches.length ||
      i.branches.length > 7 ||
      !Number.isInteger(i.chosen) ||
      i.chosen < -1 ||
      i.chosen >= i.branches.length ||
      ![i.clear, i.identified, i.conflict].every((x) => typeof x === 'boolean') ||
      !str(i.method) ||
      !['', ...Object.keys(methods)].includes(i.method) ||
      !['', '尚未受理', '复议已受理且进行中', '法院已受理'].includes(i.proceeding)
    )
      throw Error('Invalid item')
    ids.add(i.id)
    for (const b of i.branches) {
      if (
        !Object.hasOwn(topics, b.topic) ||
        !Array.isArray(b.answers) ||
        !b.answers.every(Number.isInteger) ||
        evaluate(b).path.length < b.answers.length
      )
        throw Error('Invalid response')
    }
  }
  for (const e of data.entries)
    if (
      !str(e.id) ||
      !kinds.includes(e.kind) ||
      !str(e.label) ||
      !str(e.date) ||
      (e.date && !validDate(e.date)) ||
      typeof e.disputed !== 'boolean' ||
      !Array.isArray(e.links) ||
      e.links.some((l) => !ids.has(l))
    )
      throw Error('Invalid entry')
  if (new Set(data.entries.map((e) => e.id)).size !== data.entries.length)
    throw Error('Duplicate record')
  return data
}
