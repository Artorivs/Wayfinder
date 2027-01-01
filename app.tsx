import { Lab } from './lab.tsx'
import { English } from './english.tsx'
import type { Dossier } from './model.ts'
import { Workspace, Path, Estimate, References } from './workspace.tsx'
import { Assistant, Files, Learn } from './extras.tsx'
import { fresh, branch, unbranch, relink, gate } from './model.ts'
import type { Item, Entry } from './model.ts'
import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { questions, topics, sources, reviewed, common } from './rules.ts'
import type { Citation } from './rules.ts'
import { choose, evaluate, examples, labels, suggest, unsure } from './engine.ts'
import type { Act } from './engine.ts'
import { version } from './package.json'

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
      <small>法律依据　/　核校日期 {reviewed}</small>
      <h2>查找核对问题与法条</h2>
      <p>以下为问题索引，点击法条可联网查阅官方全文。各法源采用下列版本，旧案请另核。</p>
      <div className="tags">
        {Object.values(sources).map((s) => (
          <a key={s.title} href={s.url} target="_blank" rel="noreferrer">
            {s.title} · {s.since} 起
          </a>
        ))}
      </div>
      <h3>共同适用的程序规则</h3>
      <Sources refs={common} />
      <input
        type="search"
        placeholder="输入关键词，如“不予公开”“第30条”"
        aria-label="搜索核对问题"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <p role="status">找到 {results.length} 个相关问题</p>
      {results.map(([id, q]) => (
        <section key={id}>
          <h3>{q.title}</h3>
          <p>{q.hint}</p>
          <Sources refs={q.basis} />
        </section>
      ))}
    </article>
  )
}
function Interview({ act, update }: { act: Act; update: (next: Act) => void }) {
  const result = evaluate(act)
  return (
    <div>
      {result.path.map(({ id, question: q, answer }, depth) => (
        <fieldset key={id}>
          <legend>
            {depth + 1}　{q.title}
          </legend>
          <p>{q.hint}</p>
          {[...q.options.map(([name], i) => [name, i] as const), ['暂不确定', unsure] as const].map(
            ([name, i]) => (
              <button
                key={i}
                aria-pressed={i === answer}
                onClick={() => update(choose(act, depth, i))}
              >
                {name}
              </button>
            ),
          )}
        </fieldset>
      ))}
    </div>
  )
}
function Compare({ act }: { act: Act }) {
  const path = evaluate(act).path
  return (
    <details className="compare">
      <summary>改变一个事实，比较结果</summary>
      <p>保留上游答案，重新推演该题。新的分支若缺少事实，将显示需要补答的问题。原记录不变。</p>
      {path.map(({ id, question, answer }, depth) => (
        <div key={id}>
          <h3>{question.title}</h3>
          {question.options.map(([name], option) => {
            const r = evaluate(choose(act, depth, option))
            return (
              <div className="variant" key={name}>
                <b>
                  {option === answer ? '当前 · ' : ''}
                  {name}
                </b>
                <br />
                {labels[r.status]}　{r.status === 'unknown' ? questions[r.id]!.title : r.reason}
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
}: {
  act: Act
  index: number
  detail: boolean
  item: Item
  entries: Entry[]
}) {
  const r = evaluate(act)
  const blocked = gate(item, entries)
  const paused = !!blocked || ['复议已受理且进行中', '法院已受理'].includes(item.proceeding)
  return (
    <section className={'result ' + (paused ? 'review' : r.status)}>
      <small>
        {item.identified ? '行为' : '待核事项'} {index + 1}　/　{topics[act.topic]!.name}
      </small>
      <h3>{blocked ? '待核实 · ' + blocked : paused ? '已进入程序' : labels[r.status]}</h3>
      <Path item={item} entries={entries} />
      {paused && <p>以下仅为所选定性假设，不能据此采取程序行动。</p>}
      {r.status === 'unknown' && <b>待确认：{questions[r.id]!.title}</b>}
      {!paused && <p>{r.reason}</p>}
      {!paused && r.status === 'required' && (
        <div className="flow">申请复议　→　收到决定后核对起诉条件与期限（注意最终裁决例外）</div>
      )}
      {!paused && r.status === 'limited' && (
        <div className="flow">仍须排查特别规定，不能据此断定可直接起诉。</div>
      )}
      <Sources refs={r.basis} />
      <p>建议核对：{topics[act.topic]!.materials}。</p>
      <div className={detail ? '' : 'printOnly'}>
        <b>事实与依据</b>
        {r.path.map(({ id, question, answer }) => (
          <div key={id} className="trace">
            {question.title}{' '}
            <strong>
              {answer === undefined
                ? '未回答'
                : answer === unsure
                  ? '暂不确定'
                  : question.options[answer]![0]}
            </strong>
            <Sources refs={question.basis} />
          </div>
        ))}
        <small>
          规则路径{'　'}
          {[...r.path.map((s) => s.id), ...(r.status === 'unknown' ? [] : [r.id])].join(' → ')}
        </small>
      </div>
      {item.branches.length > 1 && (
        <div>
          {item.branches.map((b) => (
            <p key={b.topic}>
              若按{topics[b.topic]!.name}核对 · {labels[evaluate(b).status]}
            </p>
          ))}
        </div>
      )}
      <Compare act={act} />
      {item.method && (
        <>
          <Estimate item={item} entries={entries} />
          <References />
        </>
      )}
    </section>
  )
}
function App() {
  const [cases, save] = useState<Dossier[]>([])
  const [note, setNote] = useState('')
  const [items, setItems] = useState<Item[]>([])
  const [entries, setEntries] = useState<Entry[]>([])
  const [focus, setFocus] = useState(0)
  const acts = items.map((i) => i.branches[i.chosen] ?? i.branches[0]!)
  function update(index: number, patch: Partial<Item>) {
    setItems(items.map((i, j) => (j === index ? { ...i, ...patch } : i)))
  }
  function edit(i: number) {
    select(i)
    setFocus(Math.max(0, items[i]?.chosen ?? 0))
    setView('案件分析')
  }
  const [active, select] = useState(0)
  const [view, setView] = useState('案件分析')
  const [detail, toggle] = useState(false)
  const [example, setExample] = useState('')
  const [pending, ask] = useState('')
  const dirty = items.length + entries.length + cases.length > 0 || !!note.trim()
  // Case data lives in memory only, so let the browser confirm before it is lost.
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  const suggestions = suggest(note)
  const item = items[active]
  const current = item?.branches[focus]
  function reset(next = '') {
    if (
      (acts.length || entries.length || cases.length || note) &&
      !window.confirm(
        next ? '替换当前案情和答案，保留对照方案？' : '清空本页案情、对照方案和已选答案？',
      )
    )
      return
    if (!next) save([])
    setNote(next)
    ask('')
    setItems([])
    setEntries([])
    setFocus(0)
    toggle(false)
    select(0)
    setExample(next)
    setView('案件分析')
  }
  // An unconfirmed entry stays on record, but its finding is withheld.
  function add(topic: string, identified = true) {
    if (items.length >= 100) return alert('本案最多 100 项')
    select(items.length)
    setFocus(0)
    setItems([...items, { ...fresh(topic), identified }])
    ask('')
  }
  function interpret(topic: string) {
    if (!item) return
    const next = branch(item, topic)
    update(active, next)
    setFocus(next.branches.length - 1)
    ask('')
  }
  function remove() {
    if (!window.confirm('移除当前行为、答案及仅与它关联的记录？')) return
    setItems(items.filter((_, i) => i !== active))
    setEntries(
      entries
        .map((e) => ({ ...e, links: e.links.filter((x) => x !== item?.id) }))
        .filter((e) => e.links.length),
    )
    select(0)
    setFocus(0)
    ask('')
  }
  const views = [
    '案件分析',
    '法条索引',
    '路径与日期',
    '案卷与文书',
    'AI 追问',
    '教学练习',
    '推演对照',
    'English',
  ]
  return (
    <>
      <header>
        <div className="logo">
          问津 <small>WAYFINDER</small>
        </div>
        <nav>
          {views.map((v) => (
            <button key={v} aria-pressed={v === view} onClick={() => setView(v)}>
              {v}
            </button>
          ))}
        </nav>
        <div className="right">
          <button onClick={() => reset()}>清空</button>
          <button
            className="solid"
            disabled={!acts.length || view !== views[0]}
            onClick={() => window.print()}
          >
            打印报告
          </button>
        </div>
      </header>
      <main>
        <section className="hero">
          <small>中国大陆　 /　 行政争议导航　 ·　 本地优先</small>
          <h1>需要先申请行政复议吗？</h1>
          <div>问津于法，循理而行。　Find your way through the law.</div>
          <svg aria-hidden="true" viewBox="0 0 380 165">
            {Array.from({ length: 18 }, (_, i) => (
              <path
                key={i}
                fill="none"
                stroke="#93c8bb"
                opacity=".55"
                d={
                  'M0 ' +
                  (120 + i * 5) +
                  ' Q100 ' +
                  (140 - i * 5) +
                  ' 190 ' +
                  (80 + i * 4) +
                  ' T390 ' +
                  (18 + i * 6)
                }
              />
            ))}
            <circle cx="226" cy="42" r="19" fill="#e4bb7b" />
          </svg>
        </section>
        {view === views[6] ? (
          <Lab cases={cases} drop={(index) => save(cases.filter((_, i) => i !== index))} />
        ) : view === views[7] ? (
          <English />
        ) : view === views[2] ? (
          <Workspace
            note={note}
            items={items}
            entries={entries}
            change={(es) => {
              setEntries(es)
              setItems(relink(items, entries, es))
            }}
            update={update}
            edit={edit}
          />
        ) : view === views[3] ? (
          <Files
            data={{ note, items, entries }}
            setNote={(s) => {
              setNote(s)
              setExample('')
              setView('案件分析')
            }}
            replace={(d) => {
              save([])
              ask('')
              setItems(d.items)
              setEntries(d.entries)
              setNote(d.note)
              setExample('')
              select(0)
              setFocus(0)
              setView('案件分析')
            }}
          />
        ) : view === views[4] ? (
          <Assistant note={note} />
        ) : view === views[5] ? (
          <Learn />
        ) : view === views[1] ? (
          <Library />
        ) : (
          <>
            <div className="notice">
              <b>期限提醒</b>
              {'　'}请立即核对签收、知悉与申请日期。“路径与日期”仅估算部分普通处罚期限。本工具不会提交申请或延长期限。
            </div>
            <div className="grid">
              <div className="input">
                <article>
                  <small>01　识别争议</small>
                  <h2>发生了什么？</h2>
                  <textarea
                    aria-label="案件描述"
                    maxLength={12000}
                    value={note}
                    onChange={(e) => {
                      setNote(e.target.value)
                      setExample('')
                    }}
                    placeholder="例如：城管拿走了我的东西，后来又给我一张罚单。请先隐去个人信息。"
                  />
                  <div className="examples">
                    试用示例{'　'}
                    {examples.map(([name, s]) => (
                      <button key={name} aria-pressed={example === s} onClick={() => reset(s)}>
                        {name}
                      </button>
                    ))}
                  </div>
                  <p>
                    描述仅用于关键词提示。用加号添加第一项。再次添加时，请先说明它是另一项行为，还是同一行为的另一种解释。
                  </p>
                  {note.trim() && (
                    <div className="cue">
                      {suggestions.length
                        ? '建议核对　' + suggestions.map((id) => topics[id]!.name).join('、')
                        : '未识别明确类别，请按文书手动选择。'}
                      {/拿走|扣走|扣押|没收/.test(note) && (
                        <div>请查看物品清单。暂时扣押与没收处罚要分开判断。</div>
                      )}
                    </div>
                  )}
                  {Object.entries(topics).map(([id, t]) => (
                    <button
                      key={id}
                      className={suggestions.includes(id) ? 'suggest' : ''}
                      onClick={() => (item ? ask(id) : add(id))}
                    >
                      ＋ {t.name}
                    </button>
                  ))}
                  {pending && item && (
                    <div className="cue" role="group" aria-labelledby="which">
                      <p id="which">
                        <b>
                          “{topics[pending]!.name}”与当前的“{active + 1} ·{' '}
                          {item.branches.map((b) => topics[b.topic]!.name).join(' / ')}
                          ”是什么关系？
                        </b>
                      </p>
                      <p>
                        看文书和经过，不看名称。另有独立的决定、措施或逾期不处理，通常是另一项行为。同一次经历换了说法，或补交了材料，行为数量不变。一份决定包含多项内容时，可先选“还不能确定”。
                      </p>
                      <button autoFocus onClick={() => add(pending)}>
                        另一项独立行为
                      </button>
                      {!item.branches.some((b) => b.topic === pending) && (
                        <button onClick={() => interpret(pending)}>同一行为的另一种解释</button>
                      )}
                      <button onClick={() => add(pending, false)}>还不能确定</button>
                      <button onClick={() => ask('')}>取消</button>
                    </div>
                  )}
                </article>
                {current && item && (
                  <article>
                    <small>02　核实事实</small>
                    <div className="tabs">
                      {acts.map((a, i) => (
                        <button key={i} onClick={() => edit(i)} aria-pressed={active === i}>
                          {i + 1} · {topics[a.topic]!.name}
                        </button>
                      ))}
                    </div>
                    <label>
                      <input
                        type="checkbox"
                        checked={item.identified}
                        onChange={(e) =>
                          update(active, { identified: e.target.checked, clear: false })
                        }
                      />{' '}
                      已确认独立行为
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={item.conflict}
                        onChange={(e) =>
                          update(active, { conflict: e.target.checked, clear: false })
                        }
                      />{' '}
                      陈述或材料有冲突，暂停本项结论
                    </label>
                    <label>
                      同一行为的其他解释
                      <select
                        value=""
                        onChange={(e) => {
                          interpret(e.target.value)
                        }}
                      >
                        <option value="" disabled>
                          添加候选定性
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
                    {item.branches.length > 1 && (
                      <div className="cue">
                        {item.branches.map((b, j) => (
                          <button key={j} aria-pressed={focus === j} onClick={() => setFocus(j)}>
                            {topics[b.topic]!.name}
                          </button>
                        ))}
                        <label>
                          核对后采用的定性
                          <select
                            value={item.chosen}
                            onChange={(e) => {
                              const chosen = Number(e.target.value)
                              update(active, { chosen, clear: false, method: '' })
                              if (chosen >= 0) setFocus(chosen)
                            }}
                          >
                            <option value="-1">暂不确定</option>
                            {item.branches.map((a, j) => (
                              <option key={j} value={j}>
                                {topics[a.topic]!.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <p>正在核对：{topics[current.topic]!.name}。切换问题不改变所采用的定性。</p>
                        <button
                          onClick={() => {
                            if (!confirm('移除这一候选定性及其答案？')) return
                            const next = unbranch(item, focus)
                            update(active, next)
                            setFocus(Math.max(0, next.chosen))
                          }}
                        >
                          移除“{topics[current.topic]!.name}”定性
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
                    <button onClick={() => setView('路径与日期')}>记录事件与日期</button>
                    <button onClick={remove}>移除此行为</button>
                  </article>
                )}
              </div>
              <article className="report">
                <small>03　复议前置初筛</small>
                <div className="heading">
                  <h2>{acts.length ? '逐项分析' : '等待添加行为'}</h2>
                  <button
                    disabled={!items.length || cases.length >= 3}
                    onClick={() => save([...cases, structuredClone({ note, items, entries })])}
                  >
                    保留对照
                  </button>
                  <button aria-pressed={detail} onClick={() => toggle(!detail)}>
                    {detail ? '收起推理' : '显示推理'}
                  </button>
                </div>
                {cases.length > 0 && (
                  <div className="cue" role="status">
                    已保留 {cases.length} / 3 份方案。
                    <button onClick={() => setView('推演对照')}>比较整案</button>
                  </div>
                )}
                <div className="printOnly">
                  问津 · Wayfinder　|　规则核校 {reviewed}　|　含结构化选项与参考日期，请妥善保管
                </div>
                {!acts.length && (
                  <>
                    <p>添加一项行为，依据事实判断是否需要先复议。没有把握时选“暂不确定”。</p>
                    <ol>
                      <li>明确行为和文书类型</li>
                      <li>确认事实，查阅相应条款</li>
                      <li>对照不同事实下的救济路径</li>
                    </ol>
                  </>
                )}
                {acts.length > 1 && (
                  <p className="cue">
                    如确认对两个以上行政行为不服，应分别申请行政复议。请先排除同一行为被重复添加的情况。（《行政复议法》第22条）
                  </p>
                )}
                <div aria-live="polite">
                  {acts.map((a, i) => (
                    <Result
                      key={items[i]!.id + a.topic}
                      index={i}
                      act={a}
                      detail={detail}
                      item={items[i]!}
                      entries={entries}
                    />
                  ))}
                </div>
                <h3>如何理解初筛结果？</h3>
                <p>
                  仅核对列明的复议前置情形。属于法院受案范围且无前置等限制时，可进一步比较复议与直接起诉。管辖、适格、救济期限及其他法律、行政法规的特别规定须另核。
                </p>
                <Sources refs={common} />
              </article>
            </div>
          </>
        )}
        <footer>
          <details>
            <summary>使用说明、个人信息与安全提示 · Privacy</summary>
            <p>
              请限用虚构教学案例。无需注册，不设遥测、云存储或自动外发。刷新会清除页面内案卷，浏览器、临时文件及下载记录可能留存。本地辅助程序仅在本机处理选定文档，退出时请关闭程序。配置信息、密码及密钥不写入案卷。
            </p>
            <p>
              启用外部模型前，请自行核对提供方、处理地点、数据用途、保存与删除政策及费用。不得提交他人个人信息、敏感信息、保密材料或真实案卷。取消发送仍可使用核心功能。发送后本地清除无法撤回已提交内容。
            </p>
            <p>
              本软件不提供代理、委托或律师服务。遇紧急情况请立即联系有权机关或律师。原始代码仅限非商业使用，原创教学材料按
              CC BY-NC 4.0 授权，第三方权利保留。
            </p>
            <p>
              Use fictional examples. No telemetry or automatic cloud processing. Only explicitly
              approved excerpts go to a configured provider. Printed answers may still be sensitive.
              Educational screening only. Verify deadlines independently.
            </p>
          </details>
          问津 · Wayfinder　v{version}　｜　教学原型，适用范围限中国大陆现行所列条文。按 2026
          年 7 月 1
          日起施行的实施条例设计，不处理旧案及过渡适用。工具不代表行政机关、法院或律师，不构成个案法律意见，不保证结果，不排除法定责任。
          <p>
            AI
            辅助开发。核心问答在本地运行。仅在确认后向自选模型发送预览材料，模型可能出错。导入和下载请使用可信设备。描述修改不会变更已确认的选项，请逐项复核。打印件和浏览器记录由使用者管理。点击原文链接将访问外部网站。
          </p>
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
