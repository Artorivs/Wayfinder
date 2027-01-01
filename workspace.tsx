import React, { useState } from 'react'
import { topics, sources } from './rules.ts'
import { evaluate, labels } from './engine.ts'
import { conflicts, gate, period, methods, kinds, uuid, route } from './model.ts'
import type { Item, Entry } from './model.ts'

export function Path({ item, entries }: { item: Item; entries: Entry[] }) {
  const blocked = gate(item, entries)
  return (
    <ol className={'path ' + (blocked ? 'pending' : '')}>
      {route(item, entries).map((s, i) => (
        <li key={i}>{s}</li>
      ))}
    </ol>
  )
}

export function Estimate({ item, entries }: { item: Item; entries: Entry[] }) {
  const p = period(item, entries)
  return (
    <div className="cue">
      <b>首次申请复议 · 普通处罚</b>
      {p.warning ? (
        <p>暂不估算。{p.warning}</p>
      ) : (
        <>
          <p>
            {item.method} · {p.start} 当日不计。次日起算 60 个自然日，第 60 日为 {p.nominal}。
            {p.end !== p.nominal ? '末日按全国休假安排顺延。' : '末日未顺延。'}
          </p>
          <strong>参考届满日　{p.end}</strong>
          <p>仅按已确认的一般情形估算，请尽快向有权机关复核。不能据此认定已经逾期。</p>
        </>
      )}
    </div>
  )
}
export function Authorities() {
  const choices = [
    ['地方政府一般工作部门', '通常向本级人民政府申请。第24条第1款第1项。'],
    ['下一级地方人民政府', '通常向上一级地方人民政府申请。第24条第1款第2项。'],
    ['省级人民政府自身', '向作出行为的省级人民政府申请。第24条第2款。'],
    ['国务院部门自身', '向该国务院部门申请。第25条第1项。'],
    ['海关、税务等第27条机关', '向上一级主管部门申请。先核对是否属于第27条列明机关。'],
    ['履行复议机构职责的地方司法行政部门', '可向本级人民政府或上一级司法行政部门申请。第28条。'],
  ]
  const [v, set] = useState('')
  return (
    <details>
      <summary>向谁申请复议？</summary>
      <p>
        仅供识别一般管辖方向。先核对落款及法定职权，优先检查第27、28条。授权、委托、派出或共同行为需另核。
      </p>
      <select aria-label="机关类型" value={v} onChange={(e) => set(e.target.value)}>
        <option value="">选择机关类型</option>
        {choices.map(([name], i) => (
          <option key={i} value={i}>
            {name}
          </option>
        ))}
      </select>
      {v && <p>{choices[Number(v)]?.[1]}</p>}
      <a href={sources.review.url} target="_blank" rel="noreferrer">
        行政复议法第19、24至29条 ↗
      </a>
    </details>
  )
}
export function References() {
  return (
    <div className="refs">
      <a href={sources.review.url} target="_blank" rel="noreferrer">
        行政复议法第20至23、29、88条 ↗
      </a>
      <a href={sources.reg.url} target="_blank" rel="noreferrer">
        实施条例第23至26条 ↗
      </a>
      <a
        href="https://fgw.sh.gov.cn/cmsres/6b/6b0d874116814ddf9f6c2b07cc4b23b2/ea1ccc500e993cd6fc9a336ae3ca0ef8.pdf#page=18"
        target="_blank"
        rel="noreferrer"
      >
        民事诉讼法第85条 ↗
      </a>
      <a
        href="https://www.beijing.gov.cn/zhengce/zhengcefagui/202511/t20251104_4258873.html"
        target="_blank"
        rel="noreferrer"
      >
        2026 年节假日 ↗
      </a>
      <a
        href="https://chinajob.mohrss.gov.cn/h5/c/2026-11-09/635850.shtml"
        target="_blank"
        rel="noreferrer"
      >
        2027 年节假日 ↗
      </a>
    </div>
  )
}

export function Workspace({
  note,
  items,
  entries,
  change,
  update,
  edit,
}: {
  note: string
  items: Item[]
  entries: Entry[]
  change: (es: Entry[]) => void
  update: (i: number, p: Partial<Item>) => void
  edit: (i: number) => void
}) {
  const [highlight, highlightEntry] = useState('')
  const [tab, setTab] = useState(0)
  const blank = (): Entry => ({
    kind: kinds[0]!,
    date: '',
    label: '',
    links: items.length === 1 ? [items[0]!.id] : [],
    disputed: false,
    id: uuid(),
  })
  const [draft, set] = useState(blank)
  function save() {
    if (!draft.links.length || (entries.length >= 500 && !entries.some((e) => e.id === draft.id)))
      return
    change([...entries.filter((e) => e.id !== draft.id), draft])
    set(blank())
    highlightEntry('')
  }
  const sorted = [...entries].sort((a, b) => (a.date || '~').localeCompare(b.date || '~'))
  return (
    <>
      <div className="switch">
        {['行为与证据', '救济路径', '程序时间轴'].map((s, i) => (
          <button aria-pressed={tab === i} key={s} onClick={() => setTab(i)}>
            {s}
          </button>
        ))}
      </div>
      {!items.length ? (
        <article>请先在“案件分析”中添加一项行为。尚不确定时，可取消“已确认独立行为”。</article>
      ) : (
        <>
          <div className="notice">
            立即核实法定期限。图中虚线表示尚待核实，所有推演均以用户所选事实为前提。
          </div>
          {tab !== 1 && (
            <div className="grid">
              <article>
                <h2>{entries.some((e) => e.id === draft.id) ? '编辑记录' : '添加记录'}</h2>
                <label>
                  记录类别
                  <select
                    value={draft.kind}
                    onChange={(e) => set({ ...draft, kind: e.target.value })}
                  >
                    {kinds.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label>
                  日期（不明可留空）
                  <input
                    type="date"
                    value={draft.date}
                    onChange={(e) => set({ ...draft, date: e.target.value })}
                  />
                </label>
                <label>
                  来源或简述
                  <input
                    maxLength={120}
                    placeholder="如：邮寄签收单，请隐去个人资料"
                    value={draft.label}
                    onChange={(e) => set({ ...draft, label: e.target.value })}
                  />
                </label>
                <label>
                  原文摘录（可选，最多 300 字）
                  <textarea
                    value={draft.passage ?? ''}
                    maxLength={300}
                    onChange={(e) => set({ ...draft, passage: e.target.value })}
                    placeholder="用简述记录文书名称、页码和待证事实。粘贴对应原文以核对案情。"
                  />
                </label>
                {draft.passage && <p role="status">{locate(note, draft.passage)}</p>}
                <p>关联行为，可多选。添加材料不会自动增加行为数量。</p>
                {items.map((item, i) => (
                  <button
                    key={item.id}
                    aria-pressed={draft.links.includes(item.id)}
                    onClick={() =>
                      set({
                        ...draft,
                        links: draft.links.includes(item.id)
                          ? draft.links.filter((x) => x !== item.id)
                          : [...draft.links, item.id],
                      })
                    }
                  >
                    关联 {i + 1} · {topics[item.branches[0]!.topic]!.name}
                  </button>
                ))}
                <label>
                  <input
                    type="checkbox"
                    checked={draft.disputed}
                    onChange={(e) => set({ ...draft, disputed: e.target.checked })}
                  />{' '}
                  日期或材料有争议，暂停关联判断
                </label>
                <button className="solid" onClick={save} disabled={!draft.links.length}>
                  保存记录
                </button>
                <button
                  onClick={() => {
                    set(blank())
                    highlightEntry('')
                  }}
                >
                  重置表单
                </button>
              </article>
              <article>
                <h2>事件顺序</h2>
                {!entries.length && <p>从决定作出、送达等事件开始。时间不明的记录排在最后。</p>}
                {sorted.map((e) => (
                  <div className="event" key={e.id}>
                    <small>
                      {e.date || '日期未明'} · {e.kind} {e.disputed ? ' · 有争议' : ''}
                    </small>
                    <div>{e.label}</div>
                    {e.passage && (
                      <blockquote>
                        {e.passage}
                        <br />
                        <small>{locate(note, e.passage)}</small>
                      </blockquote>
                    )}
                    <p>
                      关联行为{' '}
                      {items
                        .map((a, i) => (e.links.includes(a.id) ? i + 1 : null))
                        .filter(Boolean)
                        .join('、')}
                    </p>
                    <button onClick={() => set(e)}>编辑</button>
                    <button
                      onClick={() => {
                        if (confirm('移除这条记录？')) {
                          change(entries.filter((x) => x.id !== e.id))
                          set(blank())
                          highlightEntry('')
                        }
                      }}
                    >
                      删除
                    </button>
                  </div>
                ))}
              </article>
            </div>
          )}
          {tab === 0 && entries.length > 0 && (
            <article>
              <h2>按材料查看关联行为</h2>
              <button aria-pressed={!highlight} onClick={() => highlightEntry('')}>
                全部行为
              </button>
              {sorted.map((e, i) => (
                <button
                  key={e.id}
                  aria-pressed={e.id === highlight}
                  onClick={() => highlightEntry(e.id)}
                >
                  {i + 1} · {e.label || e.kind}（{e.links.length} 项）
                </button>
              ))}
            </article>
          )}
          {items.map((a, i) =>
            tab === 0 &&
            highlight &&
            !entries.find((e) => e.id === highlight)?.links.includes(a.id) ? null : (
              <article key={a.id}>
                <div className="heading">
                  <h2>
                    {a.identified ? '行为' : '待核事项'} {i + 1} ·{' '}
                    {a.branches.map((x) => topics[x.topic]!.name).join(' / ')}
                  </h2>
                  <button onClick={() => edit(i)}>返回作答</button>
                </div>
                {conflicts(a, entries).map((msg) => (
                  <p key={msg} className="cue">
                    {msg}
                  </p>
                ))}
                {tab === 0 && (
                  <div className="network">
                    <div>
                      <small>事实与材料</small>
                      {!entries.some((e) => e.links.includes(a.id)) && <p>尚未关联</p>}
                      {sorted
                        .filter((e) => e.links.includes(a.id))
                        .map((e) => (
                          <details key={e.id} open={e.id === highlight}>
                            <summary>
                              {e.kind} · {e.label || e.date || '无说明'}{' '}
                              {e.disputed ? '（待核）' : ''}
                            </summary>
                            {e.passage && (
                              <p>
                                {e.passage}
                                <br />
                                {locate(note, e.passage)}
                              </p>
                            )}
                            <button
                              onClick={() => {
                                set(e)
                                document
                                  .querySelector('main select')
                                  ?.scrollIntoView({ block: 'center' })
                              }}
                            >
                              核对这条记录
                            </button>
                          </details>
                        ))}
                    </div>
                    <div>
                      <small>可能的定性</small>
                      {a.branches.map((b, j) => (
                        <p key={j}>
                          {a.chosen === j ? '当前' : '假设'} · {topics[b.topic]!.name}
                        </p>
                      ))}
                    </div>
                    <div>
                      <small>核对结果</small>
                      <p>{gate(a, entries) || labels[evaluate(a.branches[a.chosen]!).status]}</p>
                    </div>
                  </div>
                )}
                {tab === 1 && (
                  <>
                    <label>
                      同一行为的程序状态
                      <select
                        value={a.proceeding}
                        onChange={(e) => update(i, { proceeding: e.target.value, clear: false })}
                      >
                        <option value="">尚待核实</option>
                        {['尚未受理', '复议已受理且进行中', '法院已受理'].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <Path item={a} entries={entries} />
                    <ExportPath item={a} entries={entries} index={i} />
                    {a.branches.map((b, j) => (
                      <details key={j}>
                        <summary>{topics[b.topic]!.name} · 假设此定性成立</summary>
                        <p>{evaluate(b).reason}</p>
                        <p>材料：{topics[b.topic]!.materials}</p>
                      </details>
                    ))}
                    <p>
                      依据《行政复议法》第10、22、23、29条。未核实程序状态前，路径仅供假设比较。两个以上行政行为应分别申请复议。
                    </p>
                    <Authorities />
                  </>
                )}
                {tab === 2 && (
                  <>
                    <p>
                      仅支持 2026 年 7
                      月起普通行政处罚首次申请复议。先选“救济路径”核实程序状态，登记决定作出日期。事后作出的，另登记对应送达事件。履职、公告、补充告知等情形请另核。
                    </p>
                    <label>
                      起算情形
                      <select
                        value={a.method}
                        onChange={(e) => update(i, { method: e.target.value, clear: false })}
                      >
                        <option value="">尚待核实</option>
                        {Object.keys(methods).map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={a.clear}
                        onChange={(e) => update(i, { clear: e.target.checked })}
                      />{' '}
                      已核实复议权利、机关及期限告知完整，起算无争议，适用一般 60
                      日，无更长期限、障碍、扣除、特别规定或地方假期。
                    </label>
                    <Estimate item={a} entries={entries} />
                    <p>
                      仅按全国节假日及调休估算至 2027
                      年底。起算日不计入期间。若存在其他知悉证据、未完整告知或诉讼扣除情形，切勿套用。
                    </p>
                    <References />
                  </>
                )}
              </article>
            ),
          )}
        </>
      )}
    </>
  )
}

function ExportPath({ item, entries, index }: { item: Item; entries: Entry[]; index: number }) {
  const [error, E] = useState('')
  function save(blob: Blob, format: string) {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'Wayfinder-' + (index + 1) + '.' + format
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  }
  async function render(png: boolean) {
    E('')
    // Only controlled strings enter the SVG. Exclude the narrative, dates and labels.
    const rows = route(item, entries)
    const lines = rows
      .map(
        (s, i) =>
          '<rect x="36" y="' +
          (120 + i * 108) +
          '" width="668" height="72" rx="12" fill="#edf6f3" stroke="#105f5d" ' +
          (gate(item, entries) ? 'stroke-dasharray="6 4"' : '') +
          '/><text x="60" y="' +
          (165 + i * 108) +
          '" font-size="21">' +
          (i + 1) +
          '　' +
          s +
          '</text>' +
          (i < 2 ? '<text x="362" y="' + (218 + i * 108) + '">↓</text>' : ''),
      )
      .join('')
    const blob = new Blob(
      [
        '<svg xmlns="http://www.w3.org/2000/svg" width="740" height="498" viewBox="0 0 740 498"><rect width="740" height="498" fill="#ffffff"/><g fill="#132f43" font-family="sans-serif" font-size="18"><text x="36" y="53" font-size="26">问津 · Wayfinder　／　救济路径</text><text x="36" y="90">事项 ' +
          (index + 1) +
          '　·　' +
          (gate(item, entries) ? '待核实' : topics[item.branches[item.chosen]!.topic]!.name) +
          '</text>' +
          lines +
          '<text x="36" y="470" font-size="16">教学初筛 · 路径依赖已选事实与程序状态，请另核特别规定和期限。</text></g></svg>',
      ],
      { type: 'image/svg+xml' },
    )
    if (!png) return save(blob, 'svg')
    const image = new Image()
    image.src = URL.createObjectURL(blob)
    try {
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 1480
      canvas.height = 996
      canvas.getContext('2d')!.drawImage(image, 0, 0, 1480, 996)
      canvas.toBlob((b) => (b ? save(b, 'png') : E('请改用 SVG')))
    } catch {
      E('无法转换，请改用 SVG')
    } finally {
      URL.revokeObjectURL(image.src)
    }
  }
  return (
    <div>
      <button onClick={() => render(false)}>导出 SVG</button>
      <button onClick={() => render(true)}>导出 PNG</button>
      <span role="status">{error}</span>
    </div>
  )
}

function locate(note: string, passage: string) {
  const start = note.indexOf(passage)
  if (start < 0) return '当前案情未匹配，请核对原件或修订后的描述。'
  if (note.indexOf(passage, start + 1) >= 0) return '案情中有多处相同文字，请增加上下文。'
  return '匹配案情第 ' + note.slice(0, start).split('\n').length + ' 行，仍须核实原件。'
}
