import { Lab } from './lab.tsx'
import { English } from './english.tsx'
import { Workspace, Path, Estimate, References } from './workspace.tsx'
import { Assistant, Files, Learn } from './extras.tsx'
import { fresh, branch, unbranch, relink, gate, penalty, period } from './model.ts'
import type { Dossier, Item, Entry } from './model.ts'
import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { questions, topics, sources, reviewed, common } from './rules.ts'
import type { Citation } from './rules.ts'
import { choices, choose, evaluate, examples, unsure } from './engine.ts'
import { analyse, fitting, guides } from './guides.ts'
import type { Reading } from './guides.ts'
import type { Act } from './engine.ts'
import { version } from './package.json'

const home = '情况核对'
const dates = '期限与材料'
const views = [home, dates, 'English']
const extras = ['保存案卷', '法律依据', 'AI 追问', '练习', '推演对照']

function Sources({ refs }: { refs: Citation[] }) {
  return (
    <div className="refs">
      {refs.map(([id, part]) => (
        <a target="_blank" rel="noreferrer" key={id + part} href={sources[id].url}>
          《{sources[id].title}》{part} ↗
        </a>
      ))}
    </div>
  )
}
function Library() {
  const [query, setQuery] = useState('')
  const results = Object.entries(questions).filter(([_, q]) =>
    [
      q.title,
      q.hint,
      ...q.options.map(([name]) => name),
      ...q.basis.map(([source, article]) => sources[source].title + article),
    ]
      .join(' ')
      .includes(query.trim()),
  )
  return (
    <article>
      <h2>法律依据</h2>
      <p>点击可查阅官方全文。核对日期为 {reviewed}。此前发生的案件，请另行核实当时适用的法律。</p>
      <div className="tags">
        {Object.values(sources).map((s) => (
          <a key={s.title} href={s.url} target="_blank" rel="noreferrer">
            {s.title} · {s.since} 起
          </a>
        ))}
      </div>
      <input
        type="search"
        placeholder="输入关键词，例如“不予公开”或“第30条”"
        aria-label="搜索问题或法律条文"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <p role="status">{results.length} 个相关问题</p>
      {results.map(([id, q]) => (
        <section key={id}>
          <h3>{q.title}</h3>
          <Sources refs={q.basis} />
        </section>
      ))}
    </article>
  )
}
function Interview({ act, update }: { act: Act; update: (next: Act) => void }) {
  return (
    <div>
      {evaluate(act).path.map(({ id, question: q, answer }, depth) => (
        <fieldset key={id}>
          <legend>{q.title}</legend>
          {q.hint && <p>{q.hint}</p>}
          <div className="answers">
            {choices(
              q.options.map(([name]) => name),
              answer,
            ).map(({ name, i, pressed }) => (
              <button
                key={i}
                aria-pressed={pressed}
                onClick={() => pressed || update(choose(act, depth, i))}
              >
                {name}
              </button>
            ))}
            <button
              aria-pressed={answer === unsure}
              onClick={() => update(choose(act, depth, unsure))}
            >
              不能确定
            </button>
          </div>
        </fieldset>
      ))}
    </div>
  )
}
function Compare({ act }: { act: Act }) {
  return (
    <details className="compare">
      <summary>比较不同回答的结果</summary>
      {evaluate(act).path.map(({ id, question, answer }, depth) => (
        <div key={id}>
          <h3>{question.title}</h3>
          {choices(
            question.options.map(([name]) => name),
            answer,
          ).map(({ name, i, pressed }) => {
            const r = evaluate(choose(act, depth, i))
            return (
              <div className="variant" key={i}>
                {name}
                {pressed ? '（当前）' : ''} → <b>{r.title}</b>
              </div>
            )
          })}
        </div>
      ))}
    </details>
  )
}
function Result({
  act,
  index,
  detail,
  item,
  entries,
  count,
  many,
}: {
  act: Act
  index: number
  detail: boolean
  item: Item
  entries: Entry[]
  count: () => void
  many: boolean
}) {
  const r = evaluate(act)
  const blocked = gate(item, entries)
  const running = ['复议已受理且进行中', '法院已受理'].includes(item.proceeding)
  const open = !blocked && !running
  return (
    <section className={'result ' + (open ? r.status : 'review')}>
      <small>
        {many && index + 1 + ' · '}
        {topics[act.topic]!.name}
      </small>
      <h3>{blocked || (running ? '相关程序正在进行' : r.title)}</h3>
      {open && r.status !== 'unknown' && <p>{r.reason}</p>}
      {open && r.status === 'unknown' && <p>待确认：{questions[r.id]!.title}</p>}
      {open && r.status === 'limited' && <p>个别法律另有规定的，从其规定。起诉前请予核实。</p>}
      {item.branches.length > 1 &&
        item.branches.map((b) => (
          <p key={b.topic}>
            如果是“{topics[b.topic]!.name}”：{evaluate(b).title}
          </p>
        ))}
      {(running || (open && r.status === 'required')) && <Path item={item} entries={entries} />}
      <p>建议准备：{topics[act.topic]!.materials}。</p>
      {(blocked || r.status === 'review') && <p>如有疑问，可拨打 12348 公共法律服务热线咨询。</p>}
      {penalty(item) &&
        (period(item, entries).end ? (
          <Estimate item={item} entries={entries} />
        ) : (
          open && <button onClick={count}>估算申请期限</button>
        ))}
      <div className={detail ? '' : 'printOnly'}>
        {r.path.map(({ id, question, answer }) => (
          <div key={id} className="trace">
            {question.title}{' '}
            <strong>
              {answer === undefined
                ? '未回答'
                : answer === unsure
                  ? '不能确定'
                  : question.options[answer]![0]}
            </strong>
          </div>
        ))}
        <p>法律类别：{topics[act.topic]!.term}</p>
        <Sources refs={r.basis} />
        {period(item, entries).end && <References />}
        <small>规则 {[...new Set([...r.path.map((s) => s.id), r.id])].join(' → ')}</small>
      </div>
      <Compare act={act} />
    </section>
  )
}
function List({ steps }: { steps: string[] }) {
  return (
    <ol>
      {steps.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ol>
  )
}
function Pick({
  ids,
  open,
  current,
}: {
  ids: string[]
  open: (id: string) => void
  current?: string
}) {
  return ids.map((id) => (
    <button key={id} aria-pressed={current === id} onClick={() => open(id)}>
      {guides[id]!.name}
    </button>
  ))
}
// Time limits and papers for a matter that has no detailed questions yet.
function Limits({
  id,
  note,
  detail,
  toggle,
  start,
}: {
  id: string
  note: string
  detail: boolean
  toggle: () => void
  start: (topic: string) => void
}) {
  const g = guides[id]!
  const fits = fitting(id, note)
  const timed = g.parts.map((p, i) => ({ ...p, fit: fits[i] })).filter((p) => p.limits)
  const shown = timed.filter((p) => p.fit)
  const rest = timed.filter((p) => !p.fit)
  const list = (parts: typeof timed) =>
    parts.map((p) => (
      <div key={p.title}>
        {g.parts.length > 1 && <h3>{p.title}</h3>}
        <dl>
          {p.limits!.map(([what, when]) => (
            <div key={what}>
              <dt>{what}</dt>
              <dd>{when}</dd>
            </div>
          ))}
        </dl>
        <div className={detail ? '' : 'printOnly'}>
          <Sources refs={p.basis} />
        </div>
        {p.topic && <button onClick={() => start(p.topic!)}>回答问题，核对处理途径</button>}
      </div>
    ))
  return (
    <article className="report">
      <div className="heading">
        <h2>{g.name}</h2>
        <button aria-pressed={detail} onClick={toggle}>
          {detail ? '收起依据' : '查看依据'}
        </button>
      </div>
      {list(shown.length ? shown : rest)}
      {shown.length > 0 && rest.length > 0 && (
        <details>
          <summary>其他情况的期限</summary>
          {list(rest)}
        </details>
      )}
      <h3>建议准备的材料</h3>
      <p>{g.materials}。</p>
      <p>以上为一般期限。文书载明期限的，请先按文书核对，并尽早办理。</p>
    </article>
  )
}
// Practical steps for one kind of matter. Parts that fit the description start open.
function Steps({
  id,
  note,
  detail,
  toggle,
  start,
}: {
  id: string
  note: string
  detail: boolean
  toggle: () => void
  start: (topic: string) => void
}) {
  const g = guides[id]!
  const fits = fitting(id, note)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    title.current?.focus({ preventScroll: true })
    title.current?.scrollIntoView({ block: 'start' })
  }, [])
  return (
    <article className="report steps">
      <div className="heading">
        <h2 ref={title} tabIndex={-1}>
          {g.name}
        </h2>
        <button aria-pressed={detail} onClick={toggle}>
          {detail ? '收起依据' : '查看依据'}
        </button>
      </div>
      <p className="first">{g.first}</p>
      {!fits.includes(true) && <p>请选择符合的情况：</p>}
      {g.parts.map((p, i) => (
        <details key={p.title} open={fits[i]}>
          <summary>{p.title}</summary>
          <List steps={p.steps} />
          {p.topic && <button onClick={() => start(p.topic!)}>回答问题，核对处理途径</button>}
          <div className={detail ? '' : 'printOnly'}>
            <Sources refs={p.basis} />
          </div>
        </details>
      ))}
      <p>{g.contact}</p>
      <p>以上为一般步骤，不针对具体案件作出结论。</p>
    </article>
  )
}
function App() {
  const [cases, save] = useState<Dossier[]>([])
  const [note, setNote] = useState('')
  const [items, setItems] = useState<Item[]>([])
  const [entries, setEntries] = useState<Entry[]>([])
  const [focus, setFocus] = useState(0)
  const [active, select] = useState(0)
  const [view, setView] = useState(home)
  const [more, setMore] = useState(false)
  const [detail, toggle] = useState(false)
  const [stale, setStale] = useState(false)
  const [reading, setReading] = useState<Reading | null>(null)
  const [guide, open] = useState('')
  // Choosing what to add next, then how it relates to the current act.
  const [adding, setAdding] = useState(false)
  const [pending, ask] = useState('')
  const acts = items.map((i) => i.branches[i.chosen] ?? i.branches[0]!)
  const item = items[active]
  const current = item?.branches[focus]
  const dirty = items.length + entries.length + cases.length > 0 || !!note.trim()
  // Each worker keeps one cache named after its release, so another name means a newer one.
  useEffect(() => {
    if (location.protocol === 'file:' || !('serviceWorker' in navigator)) return
    const check = () =>
      caches
        .keys()
        .then((all) =>
          setStale(all.some((k) => k.startsWith('wayfinder-') && !k.endsWith('-' + version))),
        )
        .catch(() => {})
    // The earlier cache is removed while the new worker activates, so compare after that.
    const tell = () => {
      const worker = navigator.serviceWorker.controller
      if (!worker || worker.state === 'activated') check()
      else worker.addEventListener('statechange', () => worker.state === 'activated' && check())
    }
    const look = () => {
      if (document.visibilityState === 'visible')
        navigator.serviceWorker
          .getRegistration()
          .then((r) => r?.update())
          .catch(() => {})
    }
    navigator.serviceWorker.addEventListener('controllerchange', tell)
    document.addEventListener('visibilitychange', look)
    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', tell)
      document.removeEventListener('visibilitychange', look)
    }
  }, [])
  // Case data lives in memory only, so let the browser confirm before it is lost.
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  function update(index: number, patch: Partial<Item>) {
    setItems((old) => old.map((i, j) => (j === index ? { ...i, ...patch } : i)))
  }
  function edit(i: number) {
    select(i)
    setFocus(Math.max(0, items[i]?.chosen ?? 0))
    settle()
    setView(home)
  }
  function settle() {
    ask('')
    setAdding(false)
  }
  function load(d: Dossier) {
    setNote(d.note)
    setItems(d.items)
    setEntries(d.entries)
    select(0)
    setFocus(0)
    settle()
    toggle(false)
    setReading(null)
    open('')
    setView(home)
  }
  function reset() {
    if (dirty && !window.confirm('是否清空全部内容并重新开始？')) return
    save([])
    load({ note: '', items: [], entries: [] })
  }
  // Text typed but not yet analysed should still lead somewhere on the next page.
  function visit(v: string) {
    if (v === dates && !items.length && note.trim() && !reading && !guide) read(note)
    setView(v)
  }
  function read(text: string) {
    const next = analyse(text)
    setReading(next)
    open(next.clear ? next.found[0]! : '')
  }
  function sample(text: string) {
    const own = note.trim() && !examples.some(([, s]) => s === note)
    if (own && !window.confirm('是否以示例替换当前内容？')) return
    setNote(text)
    read(text)
  }
  // An unconfirmed entry stays on record, but its finding is withheld.
  function add(topic: string, identified = true) {
    if (items.length >= 100) return alert('最多可添加 100 项')
    select(items.length)
    setFocus(0)
    setItems([...items, { ...fresh(topic), identified }])
    settle()
  }
  function interpret(topic: string) {
    if (!item) return
    const next = branch(item, topic)
    update(active, next)
    setFocus(next.branches.length - 1)
    settle()
  }
  function remove() {
    if (!window.confirm('是否删除本项及仅与其关联的材料？')) return
    setItems(items.filter((_, i) => i !== active))
    setEntries(
      entries
        .map((e) => ({ ...e, links: e.links.filter((x) => x !== item?.id) }))
        .filter((e) => e.links.length),
    )
    select(0)
    setFocus(0)
    settle()
  }
  const picker = (
    <div className="picker">
      {Object.entries(topics).map(([id, t]) => (
        <button key={id} aria-pressed={pending === id} onClick={() => (item ? ask(id) : add(id))}>
          {t.name}
        </button>
      ))}
      {!item && <Pick ids={['police']} open={open} />}
    </div>
  )
  const box = (
    <textarea
      aria-label="事情经过"
      maxLength={12000}
      value={note}
      onChange={(e) => {
        setNote(e.target.value)
        setReading(null)
        open('')
      }}
      placeholder="例如：警察要求出示身份证，我拒绝后，他们要带我去派出所。请勿填写姓名、电话或证件号码。"
    />
  )
  const tab = (v: string) => (
    <button key={v} aria-pressed={v === view} onClick={() => visit(v)}>
      {v}
    </button>
  )
  return (
    <>
      <header>
        <div className="logo">
          问津 <small>WAYFINDER</small>
        </div>
        <nav>
          {views.map(tab)}
          <button aria-expanded={more} onClick={() => setMore(!more)}>
            更多
          </button>
          {(more || extras.includes(view)) && <div className="more">{extras.map(tab)}</div>}
        </nav>
        {dirty && (
          <div className="right">
            <button onClick={() => reset()}>重新开始</button>
            {view === home && (item || guide) && (
              <button onClick={() => window.print()}>打印</button>
            )}
          </div>
        )}
      </header>
      <main>
        {stale && (
          <div className="notice" role="status">
            已发布新版本，刷新后启用。{dirty && '刷新将清除所填内容，请先保存。'}{' '}
            <button onClick={() => location.reload()}>刷新</button>
          </div>
        )}
        {view === '推演对照' ? (
          <Lab
            cases={cases}
            add={
              items.length
                ? () => save([...cases, structuredClone({ note, items, entries })])
                : undefined
            }
            drop={(index) => save(cases.filter((_, i) => i !== index))}
          />
        ) : view === 'English' ? (
          <English />
        ) : view === dates && !items.length ? (
          <>
            <article className="input">
              <h2>{reading?.found.length ? '可能涉及以下情形' : '请选择一种情形'}</h2>
              {reading && !reading.found.length && <p>未能根据所填内容识别，请直接选择。</p>}
              <div className="picker">
                <Pick
                  ids={
                    reading?.found.length ? reading.found : guide ? [guide] : Object.keys(guides)
                  }
                  open={open}
                  current={guide}
                />
              </div>
              {(guide || !!reading?.found.length) && (
                <button
                  onClick={() => {
                    open('')
                    setReading(null)
                  }}
                >
                  选择其他情形
                </button>
              )}
            </article>
            {guide && (
              <Limits
                key={guide}
                id={guide}
                note={note}
                detail={detail}
                toggle={() => toggle(!detail)}
                start={(t) => {
                  add(t)
                  setView(home)
                }}
              />
            )}
          </>
        ) : view === dates ? (
          <Workspace
            note={note}
            items={items}
            entries={entries}
            change={(es) => {
              setEntries(es)
              setItems((old) => relink(old, entries, es))
            }}
            update={update}
            edit={edit}
          />
        ) : view === '保存案卷' ? (
          <Files
            data={{ note, items, entries }}
            setNote={(s) => {
              setNote(s)
              setReading(null)
              open('')
              setView(home)
            }}
            replace={(d) => {
              save([])
              load(d)
            }}
          />
        ) : view === 'AI 追问' ? (
          <Assistant note={note} />
        ) : view === '练习' ? (
          <Learn />
        ) : view === '法律依据' ? (
          <Library />
        ) : !item || !current ? (
          <>
            <section className="hero">
              <h1>遇到法律问题，下一步应当如何处理？</h1>
              <div>请描述发生的事情，即可查看处理步骤。所填内容仅保留在本设备。</div>
            </section>
            <article className="input">
              <h2>请描述发生的事情</h2>
              {box}
              <button className="primary" disabled={!note.trim()} onClick={() => read(note)}>
                分析
              </button>
              <div className="examples">
                示例{'　'}
                {examples.map(([name, s]) => (
                  <button key={name} aria-pressed={note === s} onClick={() => sample(s!)}>
                    {name}
                  </button>
                ))}
              </div>
              {reading && (
                <div role="status">
                  {reading.found.length ? (
                    <h3>可能涉及以下情形，请选择最符合的一项：</h3>
                  ) : (
                    <p>
                      未能识别。请补充对方是谁、发生了什么，或在下方直接选择。也可拨打 12348
                      公共法律服务热线咨询。
                    </p>
                  )}
                </div>
              )}
              {reading && reading.found.length > 0 && (
                <div className="picker found">
                  <Pick ids={reading.found} open={open} current={guide} />
                </div>
              )}
            </article>
            {guide ? (
              <>
                <Steps
                  key={guide + note}
                  id={guide}
                  note={note}
                  detail={detail}
                  toggle={() => toggle(!detail)}
                  start={add}
                />
                <button
                  onClick={() => {
                    open('')
                    setReading(null)
                  }}
                >
                  选择其他情形
                </button>
              </>
            ) : (
              <article>
                <h2>或直接选择</h2>
                <h3>与行政机关有关</h3>
                {picker}
                <h3>其他纠纷</h3>
                <div className="picker">
                  <Pick
                    ids={Object.keys(guides).filter((id) => !topics[id] && id !== 'police')}
                    open={open}
                  />
                </div>
              </article>
            )}
            <div className="notice">
              部分期限较短。请先记录事情发生和收到文书的日期，并尽早办理。
            </div>
          </>
        ) : (
          <div className="grid">
            <article className="input">
              {acts.length > 1 && (
                <div className="tabs">
                  {acts.map((a, i) => (
                    <button key={i} onClick={() => edit(i)} aria-pressed={active === i}>
                      {i + 1} · {topics[a.topic]!.name}
                    </button>
                  ))}
                </div>
              )}
              <h2>{topics[current.topic]!.name}</h2>
              {item.branches.length > 1 && (
                <div className="cue">
                  <p>请分别回答各种可能情形，再确定其中一种。</p>
                  {item.branches.map((b, j) => (
                    <button key={j} aria-pressed={focus === j} onClick={() => setFocus(j)}>
                      {topics[b.topic]!.name}
                    </button>
                  ))}
                  <label>
                    核对文书后，确定为
                    <select
                      value={item.chosen}
                      onChange={(e) => {
                        const chosen = Number(e.target.value)
                        update(active, { chosen, clear: false, method: '' })
                        if (chosen >= 0) setFocus(chosen)
                      }}
                    >
                      <option value="-1">尚未确定</option>
                      {item.branches.map((a, j) => (
                        <option key={j} value={j}>
                          {topics[a.topic]!.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    onClick={() => {
                      if (!confirm('是否移除该情形及其回答？')) return
                      const next = unbranch(item, focus)
                      update(active, next)
                      setFocus(Math.max(0, next.chosen))
                    }}
                  >
                    排除“{topics[current.topic]!.name}”
                  </button>
                </div>
              )}
              <Interview
                act={current}
                update={(next) =>
                  update(active, {
                    branches: item.branches.map((b, j) => (j === focus ? next : b)),
                    clear: false,
                  })
                }
              />
            </article>
            <div>
              <article className="report">
                <div className="heading">
                  <h2>结果</h2>
                  <button aria-pressed={detail} onClick={() => toggle(!detail)}>
                    {detail ? '收起依据' : '查看依据'}
                  </button>
                </div>
                <div className="printOnly">
                  问津 · Wayfinder　|　核对日期 {reviewed}　|　内含所填回答，请妥善保管
                </div>
                {acts.length > 1 && <p>对不同的决定，应分别申请行政复议。</p>}
                <div aria-live="polite">
                  {acts.map((a, i) => (
                    <Result
                      key={items[i]!.id + a.topic}
                      index={i}
                      act={a}
                      detail={detail}
                      item={items[i]!}
                      entries={entries}
                      count={() => setView(dates)}
                      many={acts.length > 1}
                    />
                  ))}
                </div>
                <p>
                  行政复议，是指申请人民政府或上级机关重新审查该决定，不收取费用。一般应在 60
                  日内申请，请尽早办理。
                </p>
                <div className={detail ? '' : 'printOnly'}>
                  <Sources refs={common} />
                </div>
              </article>
              <article className="input">
                <details>
                  <summary>查看处理步骤</summary>
                  {guides[current.topic]!.parts.map((p) => (
                    <div key={p.title}>
                      {guides[current.topic]!.parts.length > 1 && <h3>{p.title}</h3>}
                      <List steps={p.steps} />
                    </div>
                  ))}
                </details>
                <details>
                  <summary>事实不明或材料矛盾？</summary>
                  <label>
                    <input
                      type="checkbox"
                      checked={!item.identified}
                      onChange={(e) =>
                        update(active, { identified: !e.target.checked, clear: false })
                      }
                    />{' '}
                    尚未确定本项是否为另一项决定
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={item.conflict}
                      onChange={(e) => update(active, { conflict: e.target.checked, clear: false })}
                    />{' '}
                    材料前后不一致，暂不作出结论
                  </label>
                  <label>
                    其他可能的情形
                    <select value="" onChange={(e) => interpret(e.target.value)}>
                      <option value="" disabled>
                        请选择
                      </option>
                      {Object.entries(topics)
                        .filter(([k]) => !item.branches.some((a) => a.topic === k))
                        .map(([k, t]) => (
                          <option key={k} value={k}>
                            {t.name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <button onClick={remove}>删除本项</button>
                </details>
                <details>
                  <summary>填写事情经过（选填）</summary>
                  {box}
                </details>
                {adding ? (
                  <div className="cue">
                    <h3>请选择其他情形</h3>
                    {picker}
                    {pending && (
                      <div role="group" aria-labelledby="which">
                        <h3 id="which">
                          与“{topics[acts[active]!.topic]!.name}
                          ”相比，这是否为机关的另一项决定或行为？
                        </h3>
                        <p>
                          例如，先扣押物品，其后又作出罚款决定，属于两项。同一次取走物品，无法区分是扣押还是没收的，属于一项。
                        </p>
                        <button autoFocus onClick={() => add(pending)}>
                          是，另一项
                        </button>
                        {!item.branches.some((b) => b.topic === pending) && (
                          <button onClick={() => interpret(pending)}>否，同一项</button>
                        )}
                        <button onClick={() => add(pending, false)}>暂时无法判断</button>
                      </div>
                    )}
                    <button onClick={settle}>取消</button>
                  </div>
                ) : (
                  <button onClick={() => setAdding(true)}>＋ 添加其他决定</button>
                )}
              </article>
            </div>
          </div>
        )}
        <footer>
          本工具仅供教学，不构成法律意见。仅涉及中国大陆的常见情形，核对日期为 {reviewed}。v
          {version}
          <details>
            <summary>隐私与说明 · Privacy</summary>
            <p>
              所填内容仅保留在当前页面，刷新或关闭后即清除。本工具不收集、不上传上述内容。下载和打印的文件请妥善保管。点击法律条文将打开外部网站。
            </p>
            <p>
              仅当使用者在“AI
              追问”中确认后，预览文字才会发送至其填写的服务。发送后无法撤回。请使用虚构材料，不得填写个人信息或保密内容。
            </p>
            <p>
              本工具由 AI
              辅助开发，可能存在错误。本工具不代表行政机关、法院或律师，不会代为提交申请，也不会延长期限。行政复议部分适用于
              2026 年 7 月 1 日以后作出的决定。情况紧急的，请直接联系有关机关或律师。
            </p>
            <p>代码限非商业使用。原创教学材料按 CC BY-NC 4.0 授权。问津于法，循理而行。</p>
            <p>
              Educational screening only, for mainland China. Nothing is uploaded unless you approve
              an excerpt in the AI view. Use fictional facts and verify every deadline.
            </p>
          </details>
        </footer>
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)

if (location.protocol !== 'file:' && 'serviceWorker' in navigator) {
  const manifest = document.createElement('link')
  manifest.rel = 'manifest'
  manifest.href = './manifest.webmanifest'
  document.head.append(manifest)
  navigator.serviceWorker
    .register('./sw.js')
    .catch(() => console.warn('Offline installation unavailable'))
}
