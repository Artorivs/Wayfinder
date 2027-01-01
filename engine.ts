import { topics, questions, findings } from './rules.ts'
import type { Finding, Question } from './rules.ts'

export type Act = { topic: string; answers: number[] }
export type Step = { id: string; question: Question; answer?: number }
export const labels = {
  required: '应先申请行政复议',
  limited: '一般无须先行复议',
  review: '建议咨询专业人员',
  unknown: '信息尚不完整',
}
export const unsure = -1
export function evaluate({ topic, answers }: Act) {
  const path: Step[] = []
  const start = Object.hasOwn(topics, topic) && topics[topic]
  if (!start) throw Error('Unknown topic')
  let id = start.start
  const visited = new Set<string>()
  while (questions[id]) {
    if (visited.has(id)) throw Error('Cyclic questions')
    visited.add(id)
    const question = questions[id]!
    const answer = answers[path.length]
    path.push({ question, answer, id })
    if (answer === undefined || answer === unsure) break
    const edge = question.options[answer]
    if (!edge || !Number.isInteger(answer)) throw Error('Invalid choice')
    id = edge[1]
  }
  if (!questions[id] && !findings[id]) throw Error('Missing result')
  const finding: Finding | undefined = findings[id]
  const status: keyof typeof labels = finding?.status ?? 'unknown'
  return {
    path,
    id,
    status,
    title: finding?.title ?? labels[status],
    reason: finding?.reason ?? questions[id]!.hint,
    basis: finding?.basis ?? questions[id]!.basis,
  }
}
// Retain only the prefix still supported after changing a fact.
export function choose(act: Act, depth: number, choice: number): Act {
  if (!evaluate(act).path[depth]) throw Error('Invalid depth')
  if (act.answers[depth] === choice) return act
  const updated = { ...act, answers: [...act.answers.slice(0, depth), choice] }
  evaluate(updated)
  return updated
}
// Answers with identical wording appear once. The first index stands for all of them.
export function choices(names: string[], answer?: number) {
  return names
    .map((name, i) => ({
      name,
      i,
      pressed: answer !== undefined && answer >= 0 && names[answer] === name,
    }))
    .filter(({ name }, i) => names.indexOf(name) === i)
}
export function suggest(note: string) {
  return Object.keys(topics).filter((id) => topics[id]!.pattern.test(note))
}
export const examples = [
  [
    '现场执法',
    '城管执法人员拿走了我的货物，数日后又向我送达了罚款决定书。拿走物品时未说明能否取回。',
  ],
  ['申请许可', '我申请了经营许可，受理窗口一直没有答复。'],
  ['信息公开', '我申请公开征地材料，答复说部分内容不予公开。'],
  ['双重送达', '处罚决定先到电子系统，后又邮寄签收，两份回执日期不同。'],
  ['冻结账户', '我收到了冻结存款的决定，但没有收到罚款决定。'],
  ['补偿协议', '征地补偿协议约定的付款日期已过，如何区分协议与单方补偿决定？'],
  ['部分履行', '我申请履职后收到书面回复，部门只完成了一部分。'],
  ['土地权属', '土地权属确认决定改变了我原来登记的使用权范围。'],
]
