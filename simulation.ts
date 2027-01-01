import { until } from './model.ts'
import type { Period } from './model.ts'
export const scenarios = {
  ordinary: [
    '普通程序审理',
    '复议受理日',
    60,
    '复议机关作出决定的通常期限。已延长、中止、扣除期间或有较短法定期限时停用。',
  ],
  simple: ['简易程序审理', '复议受理日', 30, '须已确定适用简易程序。转普通程序后另核。'],
  uphold: [
    '复议维持',
    '复议决定书送达日',
    15,
    '一般由原机关和复议机关作为共同被告。先核实是否属于实质维持。',
  ],
  change: [
    '复议改变',
    '复议决定书送达日',
    15,
    '通常以复议机关为被告。须核实原行为的处理结果是否改变。',
  ],
  reject: [
    '不予受理或驳回申请',
    '相应决定书送达日',
    15,
    '仅模拟对该决定本身起诉。区分驳回申请与驳回复议请求，另核诉讼对象。',
  ],
  late: [
    '复议逾期未决定',
    '经独立核实的复议期满日',
    15,
    '起诉原行为与起诉复议机关不作为的被告不同。先核实诉讼对象和前置要求。',
  ],
  direct: [
    '直接起诉',
    '知道或应当知道行为内容和实施主体之日',
    'sixMonths',
    '仅限已另行确认可以直接起诉的普通情形。六个月按日历月计算。',
  ],
} as const
export type Stage = keyof typeof scenarios
export function simulate(stage: Stage, date: string, confirmed: boolean): Period {
  if (!confirmed) return { warning: '请核实起算事实及例外情况。' }
  return until(date, scenarios[stage][2])
}
