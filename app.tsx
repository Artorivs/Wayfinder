import { Lab } from './lab.tsx'
import { English } from './english.tsx'
import { Workspace, Path, Estimate, References } from './workspace.tsx'
import { Assistant, Files, Learn } from './extras.tsx'
import { fresh, branch, unbranch, relink, gate, penalty, period } from './model.ts'
import type { Dossier, Item, Entry } from './model.ts'
import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { questions, topics, sources, reviewed, common } from './rules.ts'
import type { Citation } from './rules.ts'
import { choices, choose, evaluate, examples, suggest, unsure } from './engine.ts'
import type { Act } from './engine.ts'
import { version } from './package.json'

const home = '问一问'
const dates = '期限与材料'
const views = [home, dates, 'English']
const extras = ['保存案卷', '法条', 'AI 追问', '练习', '推演对照']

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
      <h2>法条</h2>
      <p>点开可看官方全文。核对日期 {reviewed}，更早的案件请另查旧法。</p>
      <div className="tags">
        {Object.values(sources).map((s) => (
          <a key={s.title} href={s.url} target="_blank" rel="noreferrer">
            {s.title} · {s.since} 起
          </a>
        ))}
      </div>
      <input
        type="search"
        placeholder="搜索，如“不公开”“第30条”"
        aria-label="搜索问题或法条"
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
              不确定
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
      <summary>换个回答会怎样？</summary>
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
      <h3>{blocked || (running ? '已经在办理中' : r.title)}</h3>
      {open && r.status !== 'unknown' && <p>{r.reason}</p>}
      {open && r.status === 'unknown' && <p>先弄清：{questions[r.id]!.title}</p>}
      {open && r.status === 'limited' && <p>个别法律另有规定，起诉前请先确认。</p>}
      {item.branches.length > 1 &&
        item.branches.map((b) => (
          <p key={b.topic}>
            如果是“{topics[b.topic]!.name}”：{evaluate(b).title}
          </p>
        ))}
      {(running || (open && r.status === 'required')) && <Path item={item} entries={entries} />}
      <p>准备好：{topics[act.topic]!.materials}。</p>
      {(blocked || r.status === 'review') && <p>拿不准，可拨打 12348 法律服务热线咨询。</p>}
      {penalty(item) &&
        (period(item, entries).end ? (
          <Estimate item={item} entries={entries} />
        ) : (
          open && <button onClick={count}>估算复议期限</button>
        ))}
      <div className={detail ? '' : 'printOnly'}>
        {r.path.map(({ id, question, answer }) => (
          <div key={id} className="trace">
            {question.title}{' '}
            <strong>
              {answer === undefined
                ? '未回答'
                : answer === unsure
                  ? '不确定'
                  : question.options[answer]![0]}
            </strong>
          </div>
        ))}
        <p>法律上的类别：{topics[act.topic]!.term}</p>
        <Sources refs={r.basis} />
        {period(item, entries).end && <References />}
        <small>规则 {[...new Set([...r.path.map((s) => s.id), r.id])].join(' → ')}</small>
      </div>
      <Compare act={act} />
    </section>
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
  const [story, tell] = useState(false)
  // Choosing what to add next, then how it relates to the current act.
  const [adding, setAdding] = useState(false)
  const [pending, ask] = useState('')
  const acts = items.map((i) => i.branches[i.chosen] ?? i.branches[0]!)
  const suggestions = suggest(note)
  const item = items[active]
  const current = item?.branches[focus]
  const dirty = items.length + entries.length + cases.length > 0 || !!note.trim()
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
    setView(home)
  }
  function reset(next = '') {
    if (dirty && !window.confirm(next ? '用示例替换当前内容？' : '清空全部内容，重新开始？')) return
    if (!next) save([])
    load({ note: next, items: [], entries: [] })
    tell(!!next)
  }
  // An unconfirmed entry stays on record, but its finding is withheld.
  function add(topic: string, identified = true) {
    if (items.length >= 100) return alert('最多添加 100 项')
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
    if (!window.confirm('删除这一项和只属于它的材料？')) return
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
        <button
          key={id}
          className={suggestions.includes(id) ? 'suggest' : ''}
          aria-pressed={pending === id}
          onClick={() => (item ? ask(id) : add(id))}
        >
          {t.name}
        </button>
      ))}
    </div>
  )
  const words = (
    <details open={story} onToggle={(e) => tell(e.currentTarget.open)}>
      <summary>{item ? '记下经过（可不填）' : '不知道选哪个？写下经过'}</summary>
      <textarea
        aria-label="事情经过"
        maxLength={12000}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="例如：城管拿走了我的货，后来又给我一张罚单。不要写姓名、电话和证件号。"
      />
      {note.trim() && !item && (
        <p role="status">
          {suggestions.length
            ? '可能是：' + suggestions.map((id) => topics[id]!.name).join('、') + '。请在上面选。'
            : '没认出来，请在上面选最接近的一项。'}
        </p>
      )}
      <div className="examples">
        示例{'　'}
        {examples.map(([name, s]) => (
          <button key={name} aria-pressed={note === s} onClick={() => reset(s)}>
            {name}
          </button>
        ))}
      </div>
    </details>
  )
  const tab = (v: string) => (
    <button key={v} aria-pressed={v === view} onClick={() => setView(v)}>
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
            {view === home && item && <button onClick={() => window.print()}>打印</button>}
          </div>
        )}
      </header>
      <main>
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
              tell(true)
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
        ) : view === '法条' ? (
          <Library />
        ) : !item || !current ? (
          <>
            <section className="hero">
              <h1>不服行政机关的决定，第一步做什么？</h1>
              <div>答几个问题，看要不要先申请行政复议。内容只留在这台设备上。</div>
            </section>
            <article>
              <h2>遇到了什么事？选最接近的一项</h2>
              {picker}
              {words}
            </article>
            <div className="notice">申请复议一般只有 60 日。先看清收到决定的日期，别等。</div>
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
                  <p>几种可能都答一答，再选定一种。</p>
                  {item.branches.map((b, j) => (
                    <button key={j} aria-pressed={focus === j} onClick={() => setFocus(j)}>
                      {topics[b.topic]!.name}
                    </button>
                  ))}
                  <label>
                    看过文书后，确定是
                    <select
                      value={item.chosen}
                      onChange={(e) => {
                        const chosen = Number(e.target.value)
                        update(active, { chosen, clear: false, method: '' })
                        if (chosen >= 0) setFocus(chosen)
                      }}
                    >
                      <option value="-1">还不确定</option>
                      {item.branches.map((a, j) => (
                        <option key={j} value={j}>
                          {topics[a.topic]!.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    onClick={() => {
                      if (!confirm('去掉这种可能和它的回答？')) return
                      const next = unbranch(item, focus)
                      update(active, next)
                      setFocus(Math.max(0, next.chosen))
                    }}
                  >
                    不是“{topics[current.topic]!.name}”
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
                    {detail ? '收起依据' : '看依据'}
                  </button>
                </div>
                <div className="printOnly">
                  问津 · Wayfinder　|　核对日期 {reviewed}　|　内含你的回答，请妥善保管
                </div>
                {acts.length > 1 && <p>每个决定要分别申请复议。</p>}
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
                  行政复议，是请政府或上级机关重新审查这个决定，不收费。一般要在 60 日内申请，别等。
                </p>
                <div className={detail ? '' : 'printOnly'}>
                  <Sources refs={common} />
                </div>
              </article>
              <article className="input">
                <details>
                  <summary>说不清，或材料有矛盾？</summary>
                  <label>
                    <input
                      type="checkbox"
                      checked={!item.identified}
                      onChange={(e) =>
                        update(active, { identified: !e.target.checked, clear: false })
                      }
                    />{' '}
                    还没确定这是不是另一个决定
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={item.conflict}
                      onChange={(e) => update(active, { conflict: e.target.checked, clear: false })}
                    />{' '}
                    材料前后矛盾，先不下结论
                  </label>
                  <label>
                    也可能是
                    <select value="" onChange={(e) => interpret(e.target.value)}>
                      <option value="" disabled>
                        选一种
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
                  <button onClick={remove}>删除这一项</button>
                </details>
                {words}
                {adding ? (
                  <div className="cue">
                    <h3>还遇到了什么？</h3>
                    {picker}
                    {pending && (
                      <div role="group" aria-labelledby="which">
                        <h3 id="which">
                          和“{topics[acts[active]!.topic]!.name}”比，这是机关的另一个决定或做法吗？
                        </h3>
                        <p>
                          先扣了东西，后来又罚款，算两个。同一次拿走，分不清是扣押还是没收，算一个。
                        </p>
                        <button autoFocus onClick={() => add(pending)}>
                          是，另一个
                        </button>
                        {!item.branches.some((b) => b.topic === pending) && (
                          <button onClick={() => interpret(pending)}>不是，同一个</button>
                        )}
                        <button onClick={() => add(pending, false)}>说不清</button>
                      </div>
                    )}
                    <button onClick={settle}>取消</button>
                  </div>
                ) : (
                  <button onClick={() => setAdding(true)}>＋ 还有别的决定</button>
                )}
              </article>
            </div>
          </div>
        )}
        <footer>
          教学工具，不是法律意见。只查常见情形，适用于中国大陆 2026 年 7 月 1 日以后的决定。v
          {version}
          <details>
            <summary>隐私与说明 · Privacy</summary>
            <p>
              内容只在这个页面里，刷新或关闭就会清除。不收集、不上传。下载和打印的文件请自己保管。点法条会打开外部网站。
            </p>
            <p>
              只有你在“AI
              追问”中确认后，预览的文字才会发给你填写的服务。发出后无法撤回。请用虚构材料，不要填写个人信息或保密内容。
            </p>
            <p>
              本工具由 AI
              辅助开发，可能出错。它不代表行政机关、法院或律师，不会替你提交申请或延长期限。情况紧急时，请直接联系有关机关或律师。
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
