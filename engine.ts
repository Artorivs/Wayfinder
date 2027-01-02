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
  ['查验身份证', '警察突然要求出示身份证，我拒绝后，他们要带我去派出所。我该怎么办？'],
  ['拖欠工资', '公司拖欠我三个月工资，一直说没有钱。'],
  [
    '现场执法',
    '城管执法人员拿走了我的货物，数日后又向我送达了罚款决定书。拿走物品时未说明能否取回。',
  ],
  ['转账被骗', '我刚刚把三万元转给了骗子，还能追回吗？'],
]
