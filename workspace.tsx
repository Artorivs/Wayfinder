import React, { useState } from 'react'
import { topics, sources } from './rules.ts'
import {
  conflicts,
  dated,
  gate,
  kindNames,
  kinds,
  methodNames,
  penalty,
  period,
  receiveBy,
  route,
  setDate,
  stageNames,
  startKind,
  uuid,
} from './model.ts'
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
  if (p.warning) return <p className="cue">{p.warning}</p>
  return (
    <div className="cue">
      <strong>申请复议的最后日期：{p.end}（估算）</strong>
      <p>
        {p.start} 的次日起计算 60 日，至 {p.nominal}
        {p.end !== p.nominal ? '，因节假日顺延' : ''}。请尽早申请，并向复议机关核实。
      </p>
    </div>
  )
}
// Articles 24, 25, 27 and 28 of the Reconsideration Law.
const authorities = [
  ['市、县政府的部门，如城管、市场监管', '同级人民政府'],
  ['街道办事处', '设立该街道办事处的区或市人民政府'],
  ['乡镇或下级人民政府', '上一级人民政府'],
  ['省级人民政府', '作出决定的省级人民政府'],
  ['国务院部门', '作出决定的国务院部门'],
  ['海关、税务、金融、外汇管理、国家安全机关', '其上一级主管部门'],
  ['司法局', '本级人民政府或上一级司法行政部门'],
]
export function Authorities() {
  const [v, set] = useState('')
  return (
    <div>
      <label>
        应向哪一机关申请复议？请查看决定书上加盖印章的机关
        <select value={v} onChange={(e) => set(e.target.value)}>
          <option value="">请选择</option>
          {authorities.map(([name], i) => (
            <option key={i} value={i}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {v && (
        <p role="status">
          一般向{authorities[Number(v)]![1]}申请。决定书已载明复议机关的，以决定书为准。
        </p>
      )}
    </div>
  )
}
export function References() {
  return (
    <div className="refs">
      <a href={sources.review.url} target="_blank" rel="noreferrer">
        行政复议法第20至29、88条 ↗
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

// One date for one act. Several dates of the same kind need a look at the records first.
function DateField({
  label,
  kind,
  item,
  entries,
  change,
}: {
  label: string
  kind: string
  item: Item
  entries: Entry[]
  change: (es: Entry[]) => void
}) {
  const found = dated(entries, item.id, kind)
  return (
    <label>
      {label}
      <input
        type="date"
        disabled={found.length > 1}
        value={found[0]?.date ?? ''}
        onChange={(e) => change(setDate(entries, item.id, kind, e.target.value))}
      />
      {found.length > 1 && '存在多个日期，请在“材料”中核对。'}
    </label>
  )
}
function Deadline({
  item,
  entries,
  change,
  update,
}: {
  item: Item
  entries: Entry[]
  change: (es: Entry[]) => void
  update: (p: Partial<Item>) => void
}) {
  const kind = penalty(item)
  const start = startKind(item)
  return (
    <>
      {kind && (
        <DateField label="决定书载明的日期" kind="决定作出" {...{ item, entries, change }} />
      )}
      {kind === 'later' && (
        <label>
          决定书的送达方式
          <select
            value={Object.hasOwn(methodNames, item.method) ? item.method : ''}
            onChange={(e) => {
              const method = e.target.value
              change(receiveBy(entries, item.id, method))
              update({ method, clear: false })
            }}
          >
            <option value="">公告送达、他人转交，或不清楚</option>
            {Object.entries(methodNames).map(([value, name]) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}
      {kind === 'later' && start && (
        <DateField label="收到日期" kind={start} {...{ item, entries, change }} />
      )}
      <label>
        是否已申请复议或提起诉讼？
        <select
          value={item.proceeding}
          onChange={(e) => update({ proceeding: e.target.value, clear: false })}
        >
          {Object.entries(stageNames).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {kind && (
        <label>
          <input
            type="checkbox"
            checked={item.clear}
            onChange={(e) => update({ clear: e.target.checked })}
          />{' '}
          {kind === 'later' && '本人自收到决定书时起知悉该决定，'}
          决定书已载明申请复议的权利、复议机关和申请期限，日期无争议，且不存在因疾病、灾害等原因耽误的情形
        </label>
      )}
      {kind && !item.clear && <p>上述任一事项不符合或不能确定的，请勿勾选，并向复议机关核实。</p>}
      <Estimate item={item} entries={entries} />
    </>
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
  function load(e: Entry) {
    set(e)
    document.querySelector('main select')?.scrollIntoView({ block: 'center' })
  }
  function save() {
    if (!draft.links.length || (entries.length >= 500 && !entries.some((e) => e.id === draft.id)))
      return
    change([...entries.filter((e) => e.id !== draft.id), draft])
    set(blank())
  }
  const sorted = [...entries].sort((a, b) => (a.date || '~').localeCompare(b.date || '~'))
  if (!items.length)
    return (
      <article>
        <p>请先在“情况核对”中选择一种情形。</p>
      </article>
    )
  return (
    <>
      <div className="switch">
        {['期限', '材料'].map((s, i) => (
          <button
            aria-pressed={tab === i}
            key={s}
            onClick={() => {
              setTab(i)
              set(blank())
            }}
          >
            {s}
          </button>
        ))}
      </div>
      {tab === 1 && (
        <div className="grid">
          <article>
            <h2>{entries.some((e) => e.id === draft.id) ? '修改材料' : '添加材料'}</h2>
            <label>
              材料类型
              <select value={draft.kind} onChange={(e) => set({ ...draft, kind: e.target.value })}>
                {kinds.map((s) => (
                  <option key={s} value={s}>
                    {kindNames[s]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              日期（不清楚时可以留空）
              <input
                type="date"
                value={draft.date}
                onChange={(e) => set({ ...draft, date: e.target.value })}
              />
            </label>
            <label>
              说明
              <input
                maxLength={120}
                placeholder="例如：快递签收单。请勿填写个人信息"
                value={draft.label}
                onChange={(e) => set({ ...draft, label: e.target.value })}
              />
            </label>
            <details open={draft.passage ? true : undefined}>
              <summary>摘录原文</summary>
              <textarea
                aria-label="原文摘录"
                value={draft.passage ?? ''}
                maxLength={300}
                onChange={(e) => set({ ...draft, passage: e.target.value })}
              />
              {draft.passage && <p role="status">{locate(note, draft.passage)}</p>}
            </details>
            {items.length > 1 && (
              <>
                <p>请选择相关事项（可多选）。</p>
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
                    {i + 1} · {topics[item.branches[0]!.topic]!.name}
                  </button>
                ))}
              </>
            )}
            <label>
              <input
                type="checkbox"
                checked={draft.disputed}
                onChange={(e) => set({ ...draft, disputed: e.target.checked })}
              />{' '}
              内容或日期存在矛盾，暂不作出结论
            </label>
            <button className="solid" onClick={save} disabled={!draft.links.length}>
              保存
            </button>
            <button onClick={() => set(blank())}>取消</button>
          </article>
          <article>
            <h2>时间顺序</h2>
            {!entries.length && <p>尚未添加材料。</p>}
            {sorted.map((e) => (
              <div className="event" key={e.id}>
                <small>
                  {e.date || '日期不详'} · {kindNames[e.kind]}
                  {e.disputed ? ' · 存在矛盾' : ''}
                </small>
                {e.label && <div>{e.label}</div>}
                {e.passage && (
                  <blockquote>
                    {e.passage}
                    <br />
                    <small>{locate(note, e.passage)}</small>
                  </blockquote>
                )}
                {items.length > 1 && (
                  <p>
                    相关事项：
                    {items
                      .map((a, i) => (e.links.includes(a.id) ? i + 1 : null))
                      .filter(Boolean)
                      .join('、')}
                  </p>
                )}
                <button onClick={() => load(e)}>修改</button>
                <button
                  onClick={() => {
                    if (confirm('是否删除该材料？')) {
                      change(entries.filter((x) => x.id !== e.id))
                      set(blank())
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
      {tab === 0 &&
        items.map((a, i) => (
          <article key={a.id}>
            <div className="heading">
              <h2>
                {items.length > 1 && i + 1 + ' · '}
                {a.branches.map((x) => topics[x.topic]!.name).join(' / ')}
              </h2>
              <button onClick={() => edit(i)}>修改回答</button>
            </div>
            {conflicts(a, entries).map((msg) => (
              <p key={msg} className="cue">
                {msg}
              </p>
            ))}
            <Deadline item={a} entries={entries} change={change} update={(p) => update(i, p)} />
            {!gate(a, entries) && (
              <>
                <h3>后续步骤</h3>
                <Path item={a} entries={entries} />
              </>
            )}
            <Authorities />
            <details>
              <summary>法律依据与导出</summary>
              <References />
              <ExportPath item={a} entries={entries} index={i} />
            </details>
          </article>
        ))}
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
        '<svg xmlns="http://www.w3.org/2000/svg" width="740" height="498" viewBox="0 0 740 498"><rect width="740" height="498" fill="#ffffff"/><g fill="#132f43" font-family="sans-serif" font-size="18"><text x="36" y="53" font-size="26">问津 · Wayfinder　／　后续步骤</text><text x="36" y="90">事项 ' +
          (index + 1) +
          '　·　' +
          (gate(item, entries) ? '待核实' : topics[item.branches[item.chosen]!.topic]!.name) +
          '</text>' +
          lines +
          '<text x="36" y="470" font-size="16">本工具仅供教学，不构成法律意见。请另行核实期限及特别规定。</text></g></svg>',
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
  if (start < 0) return '事情经过中未找到该内容，请核对原件。'
  if (note.indexOf(passage, start + 1) >= 0) return '事情经过中有多处相同内容，请增加摘录文字。'
  return '对应事情经过第 ' + note.slice(0, start).split('\n').length + ' 行。'
}
