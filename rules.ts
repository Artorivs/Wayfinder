import sources from './sources.json' with { type: 'json' }

export { sources }
export const reviewed = '2027-01-01'
export type Citation = [keyof typeof sources, string]
export type Topic = { name: string; pattern: RegExp; start: string; materials: string }
export type Question = {
  title: string
  hint: string
  options: [string, string][]
  basis: Citation[]
}
export type Finding = {
  status: 'required' | 'limited' | 'review'
  reason: string
  basis: Citation[]
}
export const topics: Record<string, Topic> = {
  penalty: {
    name: '行政处罚',
    pattern: /罚款|处罚|没收|罚单|警告|拿走/,
    start: 'issued',
    materials: '决定书、送达凭证、现场执法记录',
  },
  info: {
    name: '信息公开',
    pattern: /信息公开|公开|检索|依申请/,
    start: 'reply',
    materials: '申请原文、收件凭证、答复及附件',
  },
  duty: {
    name: '申请履职',
    pattern: /履职|不作为|答复|没回|未回|不回|逾期|不受理|未办理|没理|低保/,
    start: 'application',
    materials: '申请、职责依据、签收及补正或延期记录',
  },
  permit: {
    name: '行政许可',
    pattern: /许可|执照|审批|办证/,
    start: 'licence',
    materials: '许可申请、受理凭证、审批文书及通知',
  },
  force: {
    name: '行政强制',
    pattern: /拿走|查封|扣押|扣走|冻结|强制|强拆|拆除/,
    start: 'seizure',
    materials: '强制决定书、物品清单、执行记录',
  },
  taking: {
    name: '征收征用',
    pattern: /征收|征用|征地|补偿|拆迁/,
    start: 'acquisition',
    materials: '征收征用或补偿决定、公告、协议',
  },
  resource: {
    name: '资源权属',
    pattern: /权属|使用权|林地|确权|土地|自然资源/,
    start: 'resource',
    materials: '权属凭证、原登记资料及争议决定',
  },
}
const dutyBasis: Citation[] = [
  ['review', '第11条第3、11、12、14项及第23条第1款第3项'],
  ['reg', '第30条'],
]
const infoBasis: Citation[] = [
  ['review', '第11条第14项及第23条第1款第4项'],
  ['reg', '第31条'],
]
const licenceBasis: Citation[] = [
  ['review', '第11条第3项'],
  ['reg', '第30条'],
]
const penaltyBasis: Citation[] = [
  ['review', '第11条第1项及第23条第1款第1项'],
  ['penalty', '第9、51、52条'],
]
const forceBasis: Citation[] = [
  ['review', '第11条第2项及第23条'],
  ['force', '第9、12条'],
]
const acquisitionBasis: Citation[] = [['review', '第11条第5、13项及第23条']]
const resourceBasis: Citation[] = [['review', '第11条第4项及第23条第1款第2项']]
export const common: Citation[] = [
  ['review', '第10、20、22条及第23条第1款第5项'],
  ['suit', '第44条'],
]
export const questions: Record<string, Question> = {
  issued: {
    title: '处罚决定是什么时候作出的？',
    hint: '核对处罚决定书。现场发现、当面送达或现场缴款，均不能单独证明当场作出决定。',
    options: [
      ['当场作出', 'onSpot'],
      ['事后作出', 'later'],
      ['只有扣押或查封文书', 'seizure'],
    ],
    basis: penaltyBasis,
  },
  reply: {
    title: '机关如何处理信息公开申请？',
    hint: '先看答复结论。部分公开时，请核对未公开部分的理由。',
    options: [
      ['全部或部分不予公开', 'grounds'],
      ['经检索不存在', 'absent'],
      ['还没有答复', 'silence'],
      ['明确不予受理', 'rejected'],
      ['其他答复', 'complexInfo'],
    ],
    basis: infoBasis,
  },
  grounds: {
    title: '不予公开的理由属于哪些条款？',
    hint: '看机关认定的事由是否属于《政府信息公开条例》第14至16条。只写“无法提供”时先核实原文。',
    options: [
      ['属于第14至16条', 'withheld'],
      ['另有依据', 'complexInfo'],
    ],
    basis: infoBasis,
  },
  licence: {
    title: '许可申请目前处于哪一步？',
    hint: '区分拒绝许可与迟迟没有处理。两者都可能影响权益，但前置判断不同。',
    options: [
      ['明确拒绝许可', 'denied'],
      ['明确不予受理', 'rejected'],
      ['未收到答复', 'silence'],
      ['其他许可决定', 'otherLicence'],
    ],
    basis: licenceBasis,
  },
  application: {
    title: '曾向行政机关申请办理以下哪类事项？',
    hint: '请先核实该机关是否依法负有相应职责。投诉或咨询不一定构成履职申请。',
    options: [
      ['行政许可', 'licence'],
      ['政府信息公开', 'reply'],
      ['保护合法权益', 'performance'],
      ['给付社会保障待遇', 'performance'],
      ['尚未申请', 'noRequest'],
      ['其他事项', 'otherDuty'],
    ],
    basis: dutyBasis,
  },
  performance: {
    title: '行政机关作了什么处理？',
    hint: '如果已有书面或口头答复，先确定其含义。仅收到补正通知时请暂缓判断。',
    options: [
      ['未受理或没有答复', 'silence'],
      ['未实际履行', 'silence'],
      ['明确不予受理', 'rejected'],
      ['明示拒绝履行', 'refused'],
      ['只履行了一部分', 'partial'],
    ],
    basis: dutyBasis,
  },
  silence: {
    title: '履职义务是否已经到期而未履行？',
    hint: '请先确认已向负有该职责的机关申请，并核实签收、补正与延期。未到期与逾期未答不同。明确拒绝或部分履行请返回上一步。',
    options: [
      ['期限内未受理', 'overdue'],
      ['受理后逾期未答复', 'overdue'],
      ['应履行而未履行', 'overdue'],
      ['尚未到期', 'pending'],
      ['职责或期限有争议', 'contested'],
    ],
    basis: dutyBasis,
  },
  seizure: {
    title: '文书记载的行为是什么？',
    hint: '物品被拿走，可能是暂时扣押，也可能是没收。后续如另有处罚，分别添加两项行为。',
    options: [
      ['查封、扣押或冻结', 'measure'],
      ['行政强制执行决定', 'execution'],
      ['没收处罚决定', 'confiscation'],
      ['仅有现场行为', 'onSite'],
    ],
    basis: forceBasis,
  },
  acquisition: {
    title: '你想对哪一项提出异议？',
    hint: '区分单方决定与双方协议。若还涉及强制拆除，请另加一项行政强制。',
    options: [
      ['征收或征用决定', 'takingDecision'],
      ['补偿决定', 'compensation'],
      ['补偿协议', 'agreement'],
      ['另有权属确认决定', 'resource'],
    ],
    basis: acquisitionBasis,
  },
  resource: {
    title: '是否有自然资源所有权或使用权确认决定？',
    hint: '核对争议对象。仅对补偿金额不满，不能单凭涉及土地认定复议前置。',
    options: [
      ['有权属确认决定', 'existing'],
      ['其他涉及自然资源的决定', 'otherResource'],
    ],
    basis: resourceBasis,
  },
  existing: {
    title: '该决定是否被指侵害此前已依法取得的所有权或使用权？',
    hint: '核对原权属凭证、取得时间和决定内容。权利基础有争议时需人工核实。',
    options: [
      ['是，已有合法权利受影响', 'vested'],
      ['仅请求首次取得权利', 'newRight'],
      ['原权利有争议', 'otherResource'],
    ],
    basis: resourceBasis,
  },
}
export const findings: Record<string, Finding> = {}
function add(id: string, status: Finding['status'], reason: string, basis: Citation[]) {
  findings[id] = { status, reason, basis }
}
add('onSpot', 'required', '当场作出处罚决定，适用处罚类复议前置规定。', penaltyBasis)
add('later', 'limited', '事后决定不属于当场处罚。还须核对特别规定。', penaltyBasis)
add(
  'withheld',
  'required',
  '所选不公开理由落入实施条例第31条，全部或部分不予公开都适用。',
  infoBasis,
)
add(
  'absent',
  'limited',
  '检索后不存在与依法拒绝公开有别。请核查是否确实检索、是否另有拒绝理由。',
  infoBasis,
)
add(
  'complexInfo',
  'review',
  '不能只凭答复名称判断。需核实理由、实际处理方式及是否另有不公开部分。',
  infoBasis,
)
add(
  'denied',
  'limited',
  '明确拒绝许可有别于逾期未答。可核对许可决定的复议范围和特别程序。',
  licenceBasis,
)
add('otherLicence', 'review', '请核对许可决定的具体类型及相应行业法规。', licenceBasis)
add('overdue', 'required', '按照已选事实，存在申请后未履行法定职责的情形，应先复议。', dutyBasis)
add('pending', 'limited', '尚未到期，当前不能按逾期未履行处理。请复核起算与到期日期。', dutyBasis)
add('contested', 'review', '机关职责或期限有争议，需核查具体法律依据与收件记录。', dutyBasis)
add(
  'noRequest',
  'limited',
  '尚未提出申请，未满足这里的申请条件。依职权履职问题需另行核实。',
  dutyBasis,
)
add('otherDuty', 'review', '需先确定具体职责，不能把所有未答复都归入第30条。', dutyBasis)
for (const [id, label] of Object.entries({
  rejected: '明确不予受理',
  refused: '明示拒绝履行',
  partial: '不完全履行',
})) {
  add(
    id,
    'limited',
    label + '属于实施条例第30条第2款排除的情形。该排除仅针对未履职前置条款，仍可审查处理行为本身。',
    dutyBasis,
  )
}
add(
  'measure',
  'limited',
  '查封、扣押或冻结属于行政强制措施。单凭这项措施不能认定为当场处罚。',
  forceBasis,
)
add(
  'execution',
  'limited',
  '行政强制执行决定可在复议范围内单独核对。原处罚或其他基础决定须另查。',
  forceBasis,
)
add(
  'confiscation',
  'review',
  '请核实是否确属没收处罚。确认后按行政处罚重新核对，勿与扣押混同。',
  penaltyBasis,
)
add('onSite', 'review', '需结合执法主体、现场记录及事后文书，确定行为性质。', forceBasis)
add(
  'takingDecision',
  'review',
  '征收征用决定属于复议范围。涉及自然资源既有权利时须核查决定性质及特别规定。',
  acquisitionBasis,
)
add(
  'compensation',
  'limited',
  '补偿决定属于复议范围。仅凭补偿数额争议无法认定涉及既有权属确认。',
  acquisitionBasis,
)
add(
  'agreement',
  'review',
  '补偿协议涉及行政协议的订立、履行或解除，须另行核实请求及程序。',
  acquisitionBasis,
)
add('vested', 'required', '已确认争议涉及权属决定对既有合法自然资源权利的侵害主张。', resourceBasis)
add('newRight', 'limited', '仅申请首次取得权利，未满足既有权利受侵害这一条件。', resourceBasis)
add(
  'otherResource',
  'review',
  '请核对决定性质及权利取得依据。此处不能排除第23条第1款第2项的适用。',
  resourceBasis,
)
