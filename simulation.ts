import { until } from './model.ts'
import type { Period } from './model.ts'
export const scenarios = {
  ordinary: [
    '普通程序审理',
    '复议受理日',
    60,
    '复议机关一般应在此期限内作出决定。存在延长或中止的，不适用本项。',
  ],
  simple: ['简易程序审理', '复议受理日', 30, '仅适用于复议机关已通知适用简易程序的情形。'],
  uphold: [
    '复议维持原决定',
    '收到复议决定书的日期',
    15,
    '提起诉讼时，一般以原机关和复议机关为共同被告。',
  ],
  change: ['复议改变原决定', '收到复议决定书的日期', 15, '提起诉讼时，一般以复议机关为被告。'],
  reject: [
    '复议申请不予受理或被驳回',
    '收到该决定书的日期',
    15,
    '“驳回申请”与“驳回请求”不同，请以决定书的表述为准。',
  ],
  late: [
    '复议期满未作决定',
    '复议期限届满的日期',
    15,
    '可以起诉原决定，也可以起诉复议机关不作为，二者的被告不同。',
  ],
  direct: ['直接起诉', '知悉决定内容和作出机关的日期', 'sixMonths', '请先确认不要求先行复议。'],
} as const
export type Stage = keyof typeof scenarios
export function simulate(stage: Stage, date: string, confirmed: boolean): Period {
  if (!confirmed) return { warning: '填写日期并勾选确认事项后显示结果。' }
  return until(date, scenarios[stage][2])
}
