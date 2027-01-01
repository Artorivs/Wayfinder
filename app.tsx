import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { questions, topics, sources, reviewed, common } from './rules.ts'
import type { Citation } from './rules.ts'
import { choose, evaluate, examples, labels, suggest, unsure } from './engine.ts'
import type { Act } from './engine.ts'
import config from './package.json'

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
function Result({ act, index, detail }: { act: Act; index: number; detail: boolean }) {
  const r = evaluate(act)
  return (
    <section className={'result ' + r.status}>
      <small>
        行为 {index + 1}　/　{topics[act.topic]!.name}
      </small>
      <h3>{labels[r.status]}</h3>
      {r.status === 'unknown' && <b>待确认：{questions[r.id]!.title}</b>}
      <p>{r.reason}</p>
      {r.status === 'required' && (
        <div className="flow">申请复议　→　收到决定后核对起诉条件与期限（注意最终裁决例外）</div>
      )}
      {r.status === 'limited' && (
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
          规则路径　
          {[...r.path.map((s) => s.id), ...(r.status === 'unknown' ? [] : [r.id])].join(' → ')}
        </small>
      </div>
      <Compare act={act} />
    </section>
  )
}
function App() {
  const [note, setNote] = useState('')
  const [acts, setActs] = useState<Act[]>([])
  const [active, select] = useState(0)
  const [view, setView] = useState('案件分析')
  const [detail, toggle] = useState(false)
  const [example, setExample] = useState('')
  const suggestions = suggest(note)
  const current = acts[active]
  function reset(next = '') {
    if ((acts.length || note) && !window.confirm('清空本页案情和已选答案？')) return
    setNote(next)
    setActs([])
    select(0)
    setExample(next)
    setView('案件分析')
  }
  function add(topic: string) {
    select(acts.length)
    setActs([...acts, { topic, answers: [] }])
  }
  function remove() {
    if (!window.confirm('移除当前行为及其答案？')) return
    setActs(acts.filter((_, i) => i !== active))
    select(Math.max(0, active - 1))
  }
  const views = ['案件分析', '法条索引']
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
          <small>中国大陆　 /　 行政争议导航　 ·　 离线版</small>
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
        {view === views[1] ? (
          <Library />
        ) : (
          <>
            <div className="notice">
              <b>期限提醒</b>
              　请立即核对签收、知悉与申请日期。本页不计算截止日，操作不会提交申请或延长期限。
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
                    试用示例　
                    {examples.map(([name, s]) => (
                      <button key={name} aria-pressed={example === s} onClick={() => reset(s)}>
                        {name}
                      </button>
                    ))}
                  </div>
                  <p>
                    描述仅用于关键词提示。请逐项添加行为并作答，同类可重复添加。改写描述后请复核已选答案。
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
                      onClick={() => add(id)}
                    >
                      ＋ {t.name}
                    </button>
                  ))}
                </article>
                {current && (
                  <article>
                    <small>02　核实事实</small>
                    <div className="tabs">
                      {acts.map((a, i) => (
                        <button key={i} onClick={() => select(i)} aria-pressed={active === i}>
                          {i + 1} · {topics[a.topic]!.name}
                        </button>
                      ))}
                    </div>
                    <Interview
                      act={current}
                      update={(next) => setActs(acts.map((a, i) => (i === active ? next : a)))}
                    />
                    <button onClick={remove}>移除此行为</button>
                  </article>
                )}
              </div>
              <article className="report">
                <small>03　复议前置初筛</small>
                <div className="heading">
                  <h2>{acts.length ? '逐项分析' : '等待添加行为'}</h2>
                  <button aria-pressed={detail} onClick={() => toggle(!detail)}>
                    {detail ? '收起推理' : '显示推理'}
                  </button>
                </div>
                <div className="printOnly">
                  问津 · Wayfinder　|　规则核校 {reviewed}　|　仅包含结构化选项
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
                    如对两个以上行政行为不服，应分别申请行政复议。请先排除同一行为被重复添加的情况。（《行政复议法》第22条）
                  </p>
                )}
                <div aria-live="polite">
                  {acts.map((a, i) => (
                    <Result key={i + '-' + a.topic} index={i} act={a} detail={detail} />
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
          问津 · Wayfinder　v{config.version}　｜　教学原型，适用范围限中国大陆现行所列条文。按 2026
          年 7 月 1
          日起施行的实施条例设计，不处理旧案及过渡适用。工具不代表行政机关、法院或律师，不构成个案法律意见，不保证结果，不排除法定责任。
          <p>
            AI
            辅助开发。运行时不调用模型，不主动保存或传送案情。描述修改不会变更已确认的选项，请逐项复核。打印件和浏览器记录由使用者管理。点击原文链接将访问外部网站。
          </p>
        </footer>
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
