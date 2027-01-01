import React, { useState } from 'react'
import { simulate, scenarios } from './simulation.ts'
import type { Stage } from './simulation.ts'
import { sources, topics } from './rules.ts'
import { References } from './workspace.tsx'
import type { Dossier } from './model.ts'
import { gate, kindNames, route, period, stageNames } from './model.ts'
import { evaluate, unsure } from './engine.ts'
export function Lab({
  cases,
  add,
  drop,
}: {
  cases: Dossier[]
  add?: () => void
  drop: (i: number) => void
}) {
  const [stage, S] = useState<Stage>('uphold')
  const [date, D] = useState('')
  const [checked, C] = useState(false)
  const [, trigger, span, hint] = scenarios[stage]
  const r = simulate(stage, date, checked)
  return (
    <>
      <div className="grid">
        <article>
          <h2>复议之后，还有多少时间？</h2>
          <p>这是练习，不影响你的案件。</p>
          <label>
            现在是哪种情形？
            <select
              value={stage}
              onChange={(e) => {
                S(e.target.value as Stage)
                D('')
                C(false)
              }}
            >
              {Object.entries(scenarios).map(([id, s]) => (
                <option key={id} value={id}>
                  {s[0]}
                </option>
              ))}
            </select>
          </label>
          <label>
            {trigger}
            <input
              type="date"
              value={date}
              min="2026-07-01"
              max="2027-12-31"
              onChange={(e) => {
                D(e.target.value)
                C(false)
              }}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={checked}
              disabled={!date}
              onChange={(e) => C(e.target.checked)}
            />{' '}
            日期没有争议，文书写明了起诉权利和期限，也没有延长、中止等特殊情况
          </label>
        </article>
        <article>
          <h2>
            {span === 'sixMonths' ? '六个月' : span + ' 日'} · {scenarios[stage][0]}
          </h2>
          <p>{hint}</p>
          <div className="cue" role="status">
            {r.warning || (
              <>
                <p>
                  从 {r.start} 的第二天起算，到 {r.nominal}
                  {r.nominal !== r.end ? '，遇节假日顺延' : ''}。
                </p>
                <strong>最后一天：{r.end}（估算）</strong>
              </>
            )}
          </div>
          <p>请尽早办理，并向法院或复议机关核实。</p>
          <div className="refs">
            {(
              [
                ['review', '第34、62、88条'],
                ['suit', '第26、44至48、101条'],
                ['time', '第2至7条'],
              ] as const
            ).map(([k, a]) => (
              <a key={k} target="_blank" rel="noreferrer" href={sources[k].url}>
                {sources[k].title}
                {a} ↗
              </a>
            ))}
          </div>
          <References />
        </article>
      </div>
      <article>
        <h2>方案对照 · {cases.length} / 3</h2>
        <p>先存下当前回答，回去改一个答案，再存一次，就能并排比较。</p>
        <button disabled={!add || cases.length >= 3} onClick={add}>
          存下当前回答
        </button>
        <div className="cases">
          {cases.map((c, i) => (
            <section key={i}>
              <h3>方案 {i + 1}</h3>
              <button onClick={() => drop(i)}>移除方案 {i + 1}</button>
              <p>{c.note}</p>
              {c.items.map((item, j) => (
                <div className="event" key={item.id}>
                  <strong>
                    {j + 1} · {gate(item, c.entries) || route(item, c.entries).join(' → ')}
                  </strong>
                  {item.branches.map((a, k) => {
                    const result = evaluate(a)
                    return (
                      <details key={k} open>
                        <summary>
                          {k === item.chosen ? '' : '如果是'}
                          {topics[a.topic]!.name} · {result.title}
                        </summary>
                        <p>
                          {result.path
                            .map(({ question: q, answer: n }) =>
                              n === undefined || n === unsure ? '不确定' : q.options[n]![0],
                            )
                            .join(' → ')}
                        </p>
                      </details>
                    )
                  })}
                  <p>
                    是否已申请或起诉：{stageNames[item.proceeding]}
                    {period(item, c.entries).end && `。最晚 ${period(item, c.entries).end}`}
                  </p>
                  {c.entries
                    .filter((e) => e.links.includes(item.id))
                    .map((e) => (
                      <p key={e.id}>
                        {e.date} {kindNames[e.kind]} {e.label} {e.passage}
                      </p>
                    ))}
                </div>
              ))}
            </section>
          ))}
        </div>
      </article>
    </>
  )
}
