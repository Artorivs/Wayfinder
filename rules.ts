import sources from './sources.json' with { type: 'json' }

export { sources }
export const reviewed = '2027-01-01'
export type Citation = [keyof typeof sources, string]
// name is what people read. term is the legal category, shown with the sources.
export type Topic = {
  name: string
  term: string
  pattern: RegExp
  start: string
  materials: string
}
export type Question = {
  title: string
  hint: string
  options: [string, string][]
  basis: Citation[]
}
export type Finding = {
  status: 'required' | 'limited' | 'review'
  title?: string
  reason: string
  basis: Citation[]
}
export const topics: Record<string, Topic> = {
  penalty: {
    name: '罚款或其他处罚',
    term: '行政处罚',
    pattern: /罚款|处罚|没收|罚单|警告|拿走/,
    start: 'issued',
    materials: '决定书、签收凭证',
  },
  force: {
    name: '财物被扣押、查封或拆除',
    term: '行政强制',
    pattern: /拿走|查封|扣押|扣走|冻结|强制|强拆|拆除/,
    start: 'seizure',
    materials: '决定书、物品清单、现场照片',
  },
  permit: {
    name: '办理证照',
    term: '行政许可',
    pattern: /许可|执照|审批|办证/,
    start: 'licence',
    materials: '申请书、受理凭证、机关答复',
  },
  duty: {
    name: '申请后机关未予办理',
    term: '申请履职',
    pattern: /履职|不作为|答复|没回|未回|不回|逾期|不受理|未办理|没理|低保/,
    start: 'application',
    materials: '申请书、收件凭证、补正或延期通知',
  },
  info: {
    name: '申请公开政府信息',
    term: '信息公开',
    pattern: /信息公开|公开|检索|依申请/,
    start: 'reply',
    materials: '申请书、收件凭证、答复书',
  },
  taking: {
    name: '征地拆迁',
    term: '征收征用',
    pattern: /征收|征用|征地|补偿|拆迁/,
    start: 'acquisition',
    materials: '征收或补偿决定、公告、协议',
  },
  resource: {
    name: '土地、山林权属争议',
    term: '资源权属',
    pattern: /权属|使用权|林地|确权|土地|自然资源/,
    start: 'resource',
    materials: '权属证书、原登记、机关决定',
  },
}
const dutyBasis: Citation[] = [
  ['review', '第11条第3、11、12、14项及第23条第1款第3项'],
  ['reg', '第24、30条'],
  ['permit', '第42条'],
  ['open', '第33条'],
]
const infoBasis: Citation[] = [
  ['review', '第11条第14项及第23条第1款第4项'],
  ['reg', '第31条'],
  ['open', '第14至16条'],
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
    title: '该处罚决定是否当场作出？',
    hint: '请查看决定书。当场处罚决定书通常标有“当场”或“简易程序”字样。事先收到书面告知书的，通常不属于当场处罚。',
    options: [
      ['是，当场作出决定', 'onSpot'],
      ['否，事后作出决定', 'later'],
      ['未收到处罚决定书，仅有扣押或查封清单', 'seizure'],
    ],
    basis: penaltyBasis,
  },
  reply: {
    title: '机关作出了何种答复？',
    hint: '',
    options: [
      ['不予公开，或仅部分公开', 'grounds'],
      ['答复称该信息不存在', 'absent'],
      ['一直未予答复', 'silence'],
      ['明确表示不予受理', 'rejected'],
      ['其他答复', 'complexInfo'],
    ],
    basis: infoBasis,
  },
  grounds: {
    title: '机关说明了何种理由？',
    hint: '保密包括国家秘密和商业秘密。内部文件包括讨论稿、请示和执法案卷。答复书通常引用第14条、第15条或第16条。',
    options: [
      ['涉及保密、隐私、安全，或属于内部文件', 'withheld'],
      ['其他理由，或未说明理由', 'complexInfo'],
    ],
    basis: infoBasis,
  },
  licence: {
    title: '该申请目前的处理结果如何？',
    hint: '',
    options: [
      ['明确不予批准', 'denied'],
      ['明确表示不予受理', 'rejected'],
      ['一直未予答复', 'silence'],
      ['其他，如撤销或变更', 'otherLicence'],
    ],
    basis: licenceBasis,
  },
  application: {
    title: '向机关申请的事项是什么？',
    hint: '电话投诉或咨询不一定构成正式申请。',
    options: [
      ['办理证照', 'licence'],
      ['公开政府信息', 'reply'],
      ['保护人身权、财产权等合法权益', 'performance'],
      ['发放社会保险、最低生活保障等待遇', 'performance'],
      ['尚未提出申请', 'noRequest'],
      ['其他', 'otherDuty'],
    ],
    basis: dutyBasis,
  },
  performance: {
    title: '机关作出了何种处理？',
    hint: '仅收到补正材料通知的，请选择“不能确定”。',
    options: [
      ['未受理，也未答复', 'silence'],
      ['已答复，但未实际办理', 'silence'],
      ['明确表示不予受理', 'rejected'],
      ['明确拒绝', 'refused'],
      ['仅办理了一部分', 'partial'],
    ],
    basis: dutyBasis,
  },
  // The first three answers have the same wording, so the screen shows one. They stay
  // separate here so that earlier case files keep their meaning.
  silence: {
    title: '办理期限是否已过？',
    hint: '政府信息公开，一般为收到申请之日起 20 个工作日。办理证照，一般为受理之日起 20 个工作日。其他事项没有规定期限的，一般为收到申请之日起 60 日。补正材料和延期的时间另行计算。',
    options: [
      ['已过', 'overdue'],
      ['已过', 'overdue'],
      ['已过', 'overdue'],
      ['未过', 'pending'],
      ['不能确定，或机关表示不属于其职责', 'contested'],
    ],
    basis: dutyBasis,
  },
  seizure: {
    title: '机关出具的文书属于哪一类？',
    hint: '请查看文书标题和物品清单。',
    options: [
      ['扣押、查封或冻结', 'measure'],
      ['强制执行或强制拆除', 'execution'],
      ['没收', 'confiscation'],
      ['未出具文书', 'onSite'],
    ],
    basis: forceBasis,
  },
  acquisition: {
    title: '对哪一事项有异议？',
    hint: '',
    options: [
      ['征收或征用决定', 'takingDecision'],
      ['补偿决定', 'compensation'],
      ['补偿协议', 'agreement'],
      ['土地、山林等权属决定', 'resource'],
    ],
    basis: acquisitionBasis,
  },
  resource: {
    title: '机关是否就土地、山林等的归属或使用权作出决定？',
    hint: '仅对补偿数额有异议的，请选择“没有，属于其他决定”。',
    options: [
      ['有', 'existing'],
      ['没有，属于其他决定', 'otherResource'],
    ],
    basis: resourceBasis,
  },
  existing: {
    title: '在该决定作出之前，是否已依法取得相关权利？',
    hint: '请查看权属证书、原登记或承包合同。',
    options: [
      ['是，该决定影响原有权利', 'vested'],
      ['否，属于首次申请', 'newRight'],
      ['原有权属存在争议', 'otherResource'],
    ],
    basis: resourceBasis,
  },
}
export const findings: Record<string, Finding> = {}
function add(id: string, status: Finding['status'], reason: string, basis: Citation[]) {
  findings[id] = { status, reason, basis }
}
add(
  'onSpot',
  'required',
  '对当场作出的处罚决定不服，应先申请行政复议。对复议结果仍不服的，再考虑提起诉讼。',
  penaltyBasis,
)
add('later', 'limited', '该处罚并非当场作出，一般不要求先行复议。', penaltyBasis)
add('withheld', 'required', '机关以上述理由不予公开或仅部分公开的，应先申请行政复议。', infoBasis)
add(
  'absent',
  'limited',
  '“信息不存在”与“不予公开”不同，一般不要求先行复议。可以请机关说明检索情况。',
  infoBasis,
)
add('complexInfo', 'review', '需要结合答复原文判断。', infoBasis)
add('denied', 'limited', '明确不予批准与未予答复不同，一般不要求先行复议。', licenceBasis)
add('otherLicence', 'review', '需要结合许可决定的具体内容判断。', licenceBasis)
add('overdue', 'required', '机关逾期未办理的，应先申请行政复议。', dutyBasis)
add('pending', 'limited', '期限未过，目前不构成逾期。', dutyBasis)
add('contested', 'review', '需要先核实该机关是否负有相应职责，以及适用的办理期限。', dutyBasis)
add(
  'noRequest',
  'limited',
  '尚未提出申请的，不构成逾期未办理。通常应先提出申请并保留凭证。依法应由机关主动处理的事项，需另行核实。',
  dutyBasis,
)
add('otherDuty', 'review', '需要先核实机关是否负有该项职责。', dutyBasis)
for (const [id, label] of Object.entries({
  rejected: '机关明确表示不予受理',
  refused: '机关明确拒绝',
  partial: '机关仅办理了一部分',
})) {
  add(id, 'limited', label + '，不属于逾期未办理，一般不要求先行复议。', dutyBasis)
}
add('measure', 'limited', '扣押、查封或冻结不属于行政处罚，一般不要求先行复议。', forceBasis)
add(
  'execution',
  'limited',
  '对强制执行决定，一般不要求先行复议。原处罚决定应另行添加并核对。',
  forceBasis,
)
add(
  'confiscation',
  'review',
  '没收属于行政处罚，与扣押不同。请选择“罚款或其他处罚”核对。',
  penaltyBasis,
)
add('onSite', 'review', '缺少文书，难以判断。可以要求机关说明依据并出具文书。', forceBasis)
add('takingDecision', 'review', '需要判断该决定是否影响原有的土地等权利。', acquisitionBasis)
add('compensation', 'limited', '仅对补偿决定有异议的，一般不要求先行复议。', acquisitionBasis)
add('agreement', 'review', '协议争议的处理方式有所不同，需要结合协议内容判断。', acquisitionBasis)
add('vested', 'required', '该决定影响已依法取得的权利，应先申请行政复议。', resourceBasis)
add('newRight', 'limited', '首次申请取得权利的，一般不要求先行复议。', resourceBasis)
add('otherResource', 'review', '需要结合决定内容和原有权利凭证判断。', resourceBasis)
// Nothing can be challenged yet in these two, so the usual heading would mislead.
findings.pending!.title = '办理期限尚未届满'
findings.noRequest!.title = '应先提出申请'
