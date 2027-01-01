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
    name: '东西被扣、被封或被拆',
    term: '行政强制',
    pattern: /拿走|查封|扣押|扣走|冻结|强制|强拆|拆除/,
    start: 'seizure',
    materials: '决定书、物品清单、现场照片',
  },
  permit: {
    name: '办证办照',
    term: '行政许可',
    pattern: /许可|执照|审批|办证/,
    start: 'licence',
    materials: '申请、受理凭证、机关答复',
  },
  duty: {
    name: '申请了，机关不办',
    term: '申请履职',
    pattern: /履职|不作为|答复|没回|未回|不回|逾期|不受理|未办理|没理|低保/,
    start: 'application',
    materials: '申请、收件凭证、补材料或延期通知',
  },
  info: {
    name: '申请公开政府信息',
    term: '信息公开',
    pattern: /信息公开|公开|检索|依申请/,
    start: 'reply',
    materials: '申请、收件凭证、答复',
  },
  taking: {
    name: '征地拆迁',
    term: '征收征用',
    pattern: /征收|征用|征地|补偿|拆迁/,
    start: 'acquisition',
    materials: '征收或补偿决定、公告、协议',
  },
  resource: {
    name: '土地、山林归谁',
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
    title: '处罚是当场决定的吗？',
    hint: '看决定书。当场处罚的决定书，标题常有“当场”或“简易程序”。事先收到过书面告知书的，通常不是当场。',
    options: [
      ['是，当场开的决定书', 'onSpot'],
      ['不是，过后才决定', 'later'],
      ['没有处罚决定书，只有扣押或查封的单子', 'seizure'],
    ],
    basis: penaltyBasis,
  },
  reply: {
    title: '机关怎么答复你的？',
    hint: '',
    options: [
      ['不公开，或只公开一部分', 'grounds'],
      ['说没有这份信息', 'absent'],
      ['一直没答复', 'silence'],
      ['明确说不受理', 'rejected'],
      ['其他答复', 'complexInfo'],
    ],
    basis: infoBasis,
  },
  grounds: {
    title: '机关说了什么理由？',
    hint: '保密包括国家秘密、商业秘密。内部文件包括讨论稿、请示和执法案卷。答复里常写“第14条”“第15条”或“第16条”。',
    options: [
      ['保密、隐私、安全，或属于内部文件', 'withheld'],
      ['其他理由，或没写理由', 'complexInfo'],
    ],
    basis: infoBasis,
  },
  licence: {
    title: '你的申请现在怎样了？',
    hint: '',
    options: [
      ['明确不批准', 'denied'],
      ['明确说不受理', 'rejected'],
      ['一直没答复', 'silence'],
      ['其他，如撤销或变更', 'otherLicence'],
    ],
    basis: licenceBasis,
  },
  application: {
    title: '你申请机关做什么？',
    hint: '打电话投诉或咨询，不一定算申请。',
    options: [
      ['办证办照', 'licence'],
      ['公开政府信息', 'reply'],
      ['保护人身、财产等权益', 'performance'],
      ['发放社保、低保等待遇', 'performance'],
      ['还没申请过', 'noRequest'],
      ['其他', 'otherDuty'],
    ],
    basis: dutyBasis,
  },
  performance: {
    title: '机关怎么处理的？',
    hint: '只收到补材料通知的，选“不确定”。',
    options: [
      ['没受理，也没答复', 'silence'],
      ['答复了，但一直没办', 'silence'],
      ['明确说不受理', 'rejected'],
      ['明确拒绝', 'refused'],
      ['只办了一部分', 'partial'],
    ],
    basis: dutyBasis,
  },
  // The first three answers have the same wording, so the screen shows one. They stay
  // separate here so that earlier case files keep their meaning.
  silence: {
    title: '办理期限过了吗？',
    hint: '信息公开，一般从收到申请起 20 个工作日。办证办照，一般从受理起 20 个工作日。其他没写期限的，一般从收到申请起 60 日。补材料和延期另算。',
    options: [
      ['过了', 'overdue'],
      ['过了', 'overdue'],
      ['过了', 'overdue'],
      ['还没过', 'pending'],
      ['说不清，或机关说不归它管', 'contested'],
    ],
    basis: dutyBasis,
  },
  seizure: {
    title: '机关给你的文书写的是什么？',
    hint: '看标题和清单。',
    options: [
      ['扣押、查封或冻结', 'measure'],
      ['强制执行或强制拆除', 'execution'],
      ['没收', 'confiscation'],
      ['没给文书', 'onSite'],
    ],
    basis: forceBasis,
  },
  acquisition: {
    title: '你对哪一项不满？',
    hint: '',
    options: [
      ['征收或征用决定', 'takingDecision'],
      ['补偿决定', 'compensation'],
      ['补偿协议', 'agreement'],
      ['土地、山林归谁的决定', 'resource'],
    ],
    basis: acquisitionBasis,
  },
  resource: {
    title: '机关有没有决定土地、山林等归谁或由谁使用？',
    hint: '只是嫌补偿少，选“没有”。',
    options: [
      ['有', 'existing'],
      ['没有，是其他决定', 'otherResource'],
    ],
    basis: resourceBasis,
  },
  existing: {
    title: '在这之前，你已经合法取得这项权利了吗？',
    hint: '看权属证书、原登记或承包合同。',
    options: [
      ['是，决定影响了我原有的权利', 'vested'],
      ['不是，我是第一次申请', 'newRight'],
      ['原来归谁有争议', 'otherResource'],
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
  '当场作出的处罚，要先申请复议。对复议结果不服，再考虑起诉。',
  penaltyBasis,
)
add('later', 'limited', '不是当场处罚，一般不要求先复议。', penaltyBasis)
add('withheld', 'required', '机关以这类理由不公开，包括只公开一部分，要先申请复议。', infoBasis)
add(
  'absent',
  'limited',
  '“没有这份信息”和“拒绝公开”不同，一般不要求先复议。可以问机关是怎么查找的。',
  infoBasis,
)
add('complexInfo', 'review', '要看答复原文才能判断。', infoBasis)
add('denied', 'limited', '明确不批准，和一直不答复不同，一般不要求先复议。', licenceBasis)
add('otherLicence', 'review', '要看许可决定的具体内容。', licenceBasis)
add('overdue', 'required', '过了期限还不办，要先申请复议。', dutyBasis)
add('pending', 'limited', '期限还没过，现在还不算逾期。', dutyBasis)
add('contested', 'review', '要先查清这事归不归它管、期限多长。', dutyBasis)
add(
  'noRequest',
  'limited',
  '还没申请，就不算逾期不办。通常先提交申请，并留好凭证。机关本该主动管的事，另外核实。',
  dutyBasis,
)
add('otherDuty', 'review', '要先查清机关有没有这项职责。', dutyBasis)
for (const [id, label] of Object.entries({
  rejected: '机关明确说不受理',
  refused: '机关明确拒绝',
  partial: '机关办了一部分',
})) {
  add(id, 'limited', label + '，不算“一直不办”，一般不要求先复议。', dutyBasis)
}
add('measure', 'limited', '扣押、查封或冻结不是处罚，一般不要求先复议。', forceBasis)
add(
  'execution',
  'limited',
  '对强制执行决定，一般不要求先复议。原来的处罚要另加一项核对。',
  forceBasis,
)
add('confiscation', 'review', '没收属于处罚，和扣押不同。请按“罚款或其他处罚”核对。', penaltyBasis)
add('onSite', 'review', '没有文书，难以判断。可以要求机关说明依据、出具文书。', forceBasis)
add('takingDecision', 'review', '要看决定是否影响你原有的土地等权利。', acquisitionBasis)
add('compensation', 'limited', '只对补偿多少有意见，一般不要求先复议。', acquisitionBasis)
add('agreement', 'review', '协议纠纷的处理方式不同，要看协议内容。', acquisitionBasis)
add('vested', 'required', '决定影响了你原来合法取得的权利，要先申请复议。', resourceBasis)
add('newRight', 'limited', '第一次申请取得权利，一般不要求先复议。', resourceBasis)
add('otherResource', 'review', '要看决定内容和你原来的凭证。', resourceBasis)
// Nothing can be challenged yet in these two, so the usual heading would mislead.
findings.pending!.title = '先等期限过完'
findings.noRequest!.title = '先提交申请'
