import { until } from './model.ts'
import type { Period } from './model.ts'
export const scenarios = {
  ordinary: [
    '普通程序审理',
    '复议受理日',
    60,
    '复议机关一般要在这段时间内作出决定。有延长或中止的，不适用。',
  ],
  simple: ['简易程序审理', '复议受理日', 30, '复议机关通知适用简易程序的，才用这一项。'],
  uphold: [
    '复议维持原决定',
    '收到复议决定书的日期',
    15,
    '起诉时，一般把原机关和复议机关都列为被告。',
  ],
  change: ['复议改变原决定', '收到复议决定书的日期', 15, '起诉时，一般以复议机关为被告。'],
  reject: [
    '复议申请没被受理或被驳回',
    '收到这份决定书的日期',
    15,
    '“驳回申请”和“驳回请求”不同，看决定书写的是哪一种。',
  ],
  late: [
    '复议过期没有结果',
    '复议期限届满的日期',
    15,
    '可以告原决定，也可以告复议机关不作为，被告不同。',
  ],
  direct: ['直接起诉', '知道决定内容和作出机关的日期', 'sixMonths', '先确认不需要先复议。'],
} as const
export type Stage = keyof typeof scenarios
export function simulate(stage: Stage, date: string, confirmed: boolean): Period {
  if (!confirmed) return { warning: '填好日期并勾选确认后显示。' }
  return until(date, scenarios[stage][2])
}
