import React, { useState } from 'react'
import { simulate, scenarios } from './simulation.ts'
import type { Stage } from './simulation.ts'
import { sources, topics } from './rules.ts'
import { References } from './workspace.tsx'
import type { Dossier } from './model.ts'
import { gate, route, period } from './model.ts'
import { evaluate, labels, unsure } from './engine.ts'
export function Lab({ cases, drop }: { cases: Dossier[]; drop: (i: number) => void }) {
  const [stage, S] = useState<Stage>('uphold')
  const [date, D] = useState('')
  const [checked, C] = useState(false)
  const [, trigger, span, hint] = scenarios[stage]
  const r = simulate(stage, date, checked)
  return (
    <>
      <div className="grid">
        <article>
          <small>程序推演　/　独立练习</small>
          <h2>复议之后，下一步是什么？</h2>
          <p>仅比较假设，不读取或改写当前案卷。切换情形后请重新输入日期。</p>
          <label>
            程序情形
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
            已核实起算事件、期限告知和程序条件，排除最终裁决、特别期限、最长时限、中止、扣除、延长与其他例外
          </label>
        </article>
        <article>
          <small>核对要点</small>
          <h2>
            {span === 'sixMonths' ? '六个月' : span + ' 日'} · {scenarios[stage][0]}
          </h2>
          <p>{hint}</p>
          <div className="cue" role="status">
            {r.warning || (
              <>
                <p>
                  起算事件 {r.start}，当日不计。原末日 {r.nominal}。
                </p>
                <strong>参考届满日　{r.end}</strong>
                {r.nominal !== r.end && <p>末日按全国休假安排顺延。</p>}
              </>
            )}
          </div>
          <p>仅覆盖 2026 年 7 月至 2027 年底。尽快核实，不据此等待或判断逾期。</p>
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
        <h2>整案对照 · {cases.length} / 3</h2>
        <p>
          在“案件分析”选择“保留对照”，改答后再次保留。仅在本页内存中比较。清空、恢复案卷或刷新会删除全部对照。
        </p>
        <div className="cases">
          {cases.map((c, i) => (
            <section key={i}>
              <h3>方案 {i + 1}</h3>
              <button onClick={() => drop(i)}>移除方案 {i + 1}</button>
              <p>{c.note}</p>
              {c.items.map((item, j) => (
                <div className="event" key={item.id}>
                  <strong>
                    行为 {j + 1} · {gate(item, c.entries) || route(item, c.entries).join(' → ')}
                  </strong>
                  {item.branches.map((a, k) => {
                    const result = evaluate(a)
                    return (
                      <details key={k} open>
                        <summary>
                          {k === item.chosen ? '选定' : '假设'} · {topics[a.topic]!.name} ·{' '}
                          {labels[result.status]}
                        </summary>
                        <p>
                          {result.path
                            .map(({ question: q, answer: n }) =>
                              n === undefined || n === unsure ? '待核实' : q.options[n]![0],
                            )
                            .join(' → ')}
                        </p>
                      </details>
                    )
                  })}
                  <p>
                    {item.proceeding || '受理状态待核'}　{period(item, c.entries).end}
                  </p>
                  {c.entries
                    .filter((e) => e.links.includes(item.id))
                    .map((e) => (
                      <p key={e.id}>
                        {e.date} {e.kind} · {e.label} {e.passage}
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
