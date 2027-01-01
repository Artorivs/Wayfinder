import { evaluate, unsure } from './engine.ts'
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
// Stored values above stay fixed for earlier case files. These are the words on screen.
export const kindNames: Record<string, string> = {
  事实经过: '事实经过',
  决定作出: '决定作出',
  签收或拒收: '当面或邮寄送达',
  电子到达: '电子送达',
  知悉: '知悉有关情况',
  提出申请: '提出申请',
  证据材料: '证据材料',
  法律关系: '权利或法律关系',
  复议受理: '复议已受理',
  起诉受理: '法院已受理',
}
export type Entry = {
  id: string
  kind: string
  date: string
  label: string
  links: string[]
  passage?: string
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
    chosen: unsure,
    clear: false,
    method: '',
  }
}
// Withdraw a mistaken interpretation. With one left, that one is in force again.
export function unbranch(item: Item, index: number): Item {
  if (item.branches.length < 2 || !item.branches[index]) return item
  const branches = item.branches.filter((_, i) => i !== index)
  const chosen =
    branches.length === 1
      ? 0
      : item.chosen === index
        ? unsure
        : item.chosen > index
          ? item.chosen - 1
          : item.chosen
  return { ...item, branches, chosen, clear: false, method: '' }
}
// Editing a record withdraws the exception check only for the acts it is linked to.
export function relink(items: Item[], before: Entry[], after: Entry[]) {
  const linked = (entries: Entry[], id: string) =>
    JSON.stringify(entries.filter((e) => e.links.includes(id)))
  return items.map((i) => ({
    ...i,
    clear: i.clear && linked(before, i.id) === linked(after, i.id),
  }))
}
export function conflicts(item: Item, entries: Entry[]) {
  const linked = entries.filter((e) => e.links.includes(item.id))
  const reasons: string[] = []
  const dates = (k: string) => [
    ...new Set(linked.filter((e) => e.kind === k && e.date).map((e) => e.date)),
  ]
  const made = dates('决定作出')
  for (const kind of ['决定作出', '签收或拒收', '电子到达', '知悉', '复议受理', '起诉受理']) {
    const list = dates(kind)
    if (list.length > 1)
      reasons.push(kindNames[kind] + '存在多个不同日期，请核实是否为重复送达或记录有误')
    if (
      ['签收或拒收', '电子到达', '知悉'].includes(kind) &&
      made.some((d) => list.some((day) => day < d))
    )
      reasons.push(kindNames[kind] + '日期早于决定作出日期')
  }
  if (dates('电子到达').some((d) => dates('签收或拒收').some((day) => d !== day)))
    reasons.push('电子送达与纸质送达的日期不一致，请核实应以何者为准')
  if (
    linked.some(
      (e) =>
        (e.kind === '复议受理' && item.proceeding !== '复议已受理且进行中') ||
        (e.kind === '起诉受理' && item.proceeding !== '法院已受理'),
    )
  )
    reasons.push('受理记录与所填办理进度不一致')
  if (item.conflict || linked.some((e) => e.disputed)) reasons.push('已标记为存在矛盾')
  return reasons
}
export function disputed(item: Item, entries: Entry[]) {
  return conflicts(item, entries).length > 0
}
export function gate(i: Item, entries: Entry[]) {
  if (disputed(i, entries)) return '材料存在矛盾，请先核实'
  if (!i.identified) return '尚未确定是否为另一项决定'
  if (!i.branches[i.chosen]) return '请先确定所属情形'
  return ''
}
export function route(i: Item, entries: Entry[]) {
  const pending = gate(i, entries)
  if (pending) return [pending, '补充材料或咨询专业人员', '再确定后续步骤']
  if (i.proceeding === '复议已受理且进行中')
    return ['行政复议正在进行', '期间不得就同一决定起诉', '收到结果后核对起诉期限']
  if (i.proceeding === '法院已受理')
    return ['法院已受理', '不得再就同一决定申请复议', '依照法院通知办理']
  const r = evaluate(i.branches[i.chosen]!)
  return r.status === 'required'
    ? ['先申请行政复议', '等待复议决定', '仍不服的，核对能否起诉']
    : r.status === 'limited'
      ? ['确认有无特别规定', '比较复议与诉讼', '择一并按期提出']
      : [
          r.status === 'unknown' ? '补充所缺信息' : '咨询专业人员',
          '核实适用的规定',
          '再确定后续步骤',
        ]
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
export const methodNames: Record<string, string> = {
  '直接送达（签收或拒收）': '当面送达，包括本人拒收',
  '邮寄送达（已核实签收）': '邮寄送达，本人签收',
  '电子送达（指定系统）': '发送至本人指定的电子系统',
}
export const stageNames: Record<string, string> = {
  '': '不清楚，或刚刚提交',
  尚未受理: '尚未申请',
  复议已受理且进行中: '行政复议正在进行',
  法院已受理: '法院已受理',
}
// Which penalty period may be estimated, if any.
export function penalty(i: Item) {
  const act = i.branches[i.chosen]
  const id = act && evaluate(act).id
  return id === 'onSpot' || id === 'later' ? id : ''
}
// An on-the-spot penalty starts the period itself. Otherwise the way it was served decides.
export function startKind(i: Item) {
  return penalty(i) === 'onSpot'
    ? '决定作出'
    : i.method === '当场作出'
      ? undefined
      : methods[i.method]
}
export function dated(entries: Entry[], id: string, kind: string) {
  return entries.filter((e) => e.kind === kind && e.links.includes(id))
}
// Fill in one date for one act. Records shared with other acts are left as they are.
export function setDate(entries: Entry[], id: string, kind: string, date: string): Entry[] {
  const [old, ...more] = dated(entries, id, kind)
  if (more.length) return entries
  const shared = old && old.links.length > 1
  const rest = old
    ? entries.flatMap((e) =>
        e !== old ? [e] : shared ? [{ ...e, links: e.links.filter((l) => l !== id) }] : [],
      )
    : entries
  if (!date && !old?.label && !old?.passage) return rest
  const base = old ?? { kind, label: '', disputed: false }
  return [...rest, { ...base, id: old && !shared ? old.id : uuid(), date, links: [id] }]
}
// When only the way of receipt changes, an unlabelled date already filled in moves with it.
export function receiveBy(entries: Entry[], id: string, method: string): Entry[] {
  const next = methods[method]
  const found = ['签收或拒收', '电子到达'].flatMap((kind) => dated(entries, id, kind))
  const [old] = found
  if (!next || !old || found.length > 1 || old.kind === next || old.label || old.passage)
    return entries
  return setDate(setDate(entries, id, old.kind, ''), id, next, old.date)
}
export type Period = { warning: string; start?: string; nominal?: string; end?: string }
export function period(i: Item, entries: Entry[]): Period {
  const block = gate(i, entries)
  if (block) return { warning: block }
  if (i.proceeding !== '尚未受理')
    return { warning: '请先说明是否已申请复议或提起诉讼。已进入程序的，期限需另行核实。' }
  if (!penalty(i))
    return {
      warning:
        '此处仅估算行政处罚的复议申请期限。其他情形的期限一般也是 60 日，但开始计算的日期不同，请尽快向复议机关核实。',
    }
  const kind = startKind(i)
  if (!kind) return { warning: '请先选择决定书的送达方式。' }
  const linked = entries.filter((e) => e.links.includes(i.id))
  if (linked.some((e) => ['复议受理', '起诉受理', '提出申请'].includes(e.kind)))
    return { warning: '已有申请记录，期限需另行核实。' }
  const dates = (k: string) => linked.filter((e) => e.kind === k).map((e) => e.date)
  const made = dates('决定作出'),
    trigger = dates(kind)
  if (made.length !== 1 || trigger.length !== 1 || !validDate(made[0]!) || !validDate(trigger[0]!))
    return { warning: '填写日期后显示结果。' }
  const start = trigger[0]!
  if (made[0]! < '2026-07-01' || made[0]! > start || dates('知悉').some((d) => d !== start))
    return { warning: '决定作出于 2026 年 7 月之前，或有关日期不一致，请咨询专业人员。' }
  if (!i.clear) return { warning: '勾选上述确认事项后显示结果。' }
  return until(start, 60)
}
export function until(start: string, span: number | 'sixMonths'): Period {
  if (!validDate(start) || start < '2026-07-01' || start > '2027-12-31')
    return { warning: '日期无效，或不在 2026 年 7 月至 2027 年底之间。' }
  let nominal: string
  if (span === 'sixMonths') {
    const d = new Date(start)
    const day = d.getUTCDate()
    d.setUTCMonth(d.getUTCMonth() + 6)
    if (d.getUTCDate() !== day) return { warning: '届满月份没有对应日期，请单独核实。' }
    nominal = d.toISOString().slice(0, 10)
  } else nominal = addDays(start, span)
  if (nominal > '2027-12-31') return { warning: '届满日期在 2027 年以后，暂无法估算。' }
  let end = nominal
  while (!workday(end)) {
    end = addDays(end, 1)
    if (end > '2027-12-31') return { warning: '届满日期在 2027 年以后，暂无法估算。' }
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
      new Set(i.branches.map((b) => b.topic)).size !== i.branches.length ||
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
      !e.id ||
      (e.passage !== undefined && !str(e.passage, 300)) ||
      !kinds.includes(e.kind) ||
      !str(e.label) ||
      !str(e.date) ||
      (e.date && !validDate(e.date)) ||
      typeof e.disputed !== 'boolean' ||
      !Array.isArray(e.links) ||
      !e.links.length ||
      new Set(e.links).size !== e.links.length ||
      e.links.some((l) => !ids.has(l))
    )
      throw Error('Invalid entry')
  if (new Set(data.entries.map((e) => e.id)).size !== data.entries.length)
    throw Error('Duplicate record')
  return data
}
