import React, { useState, useEffect, useRef } from 'react'
import { suggest } from './engine.ts'
import { topics, questions } from './rules.ts'
import type { Dossier } from './model.ts'
import { assist, restore, seal, matches, routeModel, scrub } from './privacy.ts'
import type { Hint } from './privacy.ts'

export function Files({
  data,
  replace,
  setNote,
}: {
  data: Dossier
  replace: (d: Dossier) => void
  setNote: (s: string) => void
}) {
  const [password, P] = useState(''),
    [message, M] = useState(''),
    [text, T] = useState(''),
    [busy, B] = useState(false)
  const local = location.origin === 'http://127.0.0.1:8765'
  async function run(task: () => Promise<string>) {
    B(true)
    M('正在处理…')
    try {
      M(await task())
    } catch {
      M('操作未完成。请检查文件、密码、版本、浏览器或本地提取依赖。')
    } finally {
      B(false)
      P('')
    }
  }
  return (
    <article>
      <h2>加密案卷</h2>
      <p>
        保存描述、已选答案与事件，不保存接口设置、密钥或模型回复。仅在本机生成文件。忘记密码无法恢复。使用新案卷会替换当前记录。
      </p>
      <label>
        案卷密码（至少 12 字符）
        <input
          type="password"
          autoComplete="off"
          value={password}
          onChange={(e) => P(e.target.value)}
        />
      </label>
      <button
        className="solid"
        disabled={busy || password.length < 12}
        onClick={() =>
          run(async () => {
            const link = document.createElement('a')
            link.href = URL.createObjectURL(await seal(data, password))
            link.download = 'Wayfinder.wfc'
            link.click()
            setTimeout(() => URL.revokeObjectURL(link.href), 10000)
            return '已生成加密案卷。'
          })
        }
      >
        下载加密案卷
      </button>
      <label>
        打开本版案卷
        <input
          type="file"
          disabled={busy || password.length < 12}
          accept=".wfc"
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f)
              run(async () => {
                const d = await restore(f, password)
                if (!confirm('用此案卷替换当前案件并清除对照方案？')) return '已取消'
                replace(d)
                return '已恢复。'
              })
          }}
        />
      </label>
      <p role="status">{message}</p>
      <h2>本地文书提取</h2>
      <p>
        可直接导入 UTF-8 文本。PDF 和图片需运行项目内 python helper.py 并在 127.0.0.1:8765 打开。限
        8 MB，仅处理可信文件。PDF 最多 12 页，纯扫描件最多 3
        页，混合型文档可能漏掉图中文字。最多预览 12,000 字符。
      </p>
      <label>
        选择文书
        <input
          type="file"
          disabled={busy}
          accept={local ? '.txt,.md,.pdf,.png,.jpg,.jpeg' : '.txt,.md'}
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (!f) return
            T('')
            run(async () => {
              if (f.size > 8000000) throw Error()
              if (/\.(txt|md)$/i.test(f.name)) T((await f.text()).slice(0, 12000))
              else {
                if (!local) throw Error()
                const r = await fetch('/extract', {
                  method: 'POST',
                  body: f,
                  headers: { 'X-Wayfinder': 'extract' },
                  credentials: 'omit',
                  redirect: 'error',
                })
                if (!r.ok) throw Error()
                T((await r.text()).slice(0, 12000))
              }
              return '已提取。请核对文字、日期与遗漏。'
            })
          }}
        />
      </label>
      {text && (
        <>
          <textarea
            aria-label="提取预览"
            maxLength={12000}
            value={text}
            onChange={(e) => T(e.target.value)}
          />
          <button
            onClick={() => {
              setNote((data.note + '\n' + text).trim())
              T('')
            }}
            disabled={data.note.length + text.length + 1 > 12000}
          >
            追加到案情
          </button>
          <button onClick={() => T('')}>丢弃</button>
          <p>如超过总长度，请先删减。追加后须自行复核原有答案。</p>
        </>
      )}
    </article>
  )
}
export function Assistant({ note }: { note: string }) {
  const [url, U] = useState('http://127.0.0.1:11434/v1/chat/completions'),
    [basic, L] = useState(''),
    [advanced, H] = useState(''),
    [token, K] = useState(''),
    [preview, P] = useState(''),
    [message, M] = useState(''),
    [hint, F] = useState<Hint>(),
    [busy, B] = useState(false)
  const cache = useRef(new Map<string, Hint>()),
    pending = useRef<AbortController | null>(null)
  useEffect(
    () => () => {
      pending.current?.abort()
      cache.current.clear()
    },
    [],
  )
  const [history, R] = useState<string[][]>([])
  const [override, O] = useState('')
  const similar = matches(preview, history)
  const {
    model: auto,
    complex,
    conserve,
  } = routeModel(
    preview,
    basic,
    advanced,
    url,
    navigator.hardwareConcurrency,
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
  )
  const model = (override === 'basic' ? basic : override === 'advanced' ? advanced : auto).trim()
  async function ask() {
    if (
      !confirm(
        '仅发送本页预览片段及主题代码至 ' +
          url +
          ' ？请确认无个人信息，有权使用该接口且接受其费用和数据政策。',
      )
    )
      return
    const controller = new AbortController()
    pending.current = controller
    const timeout = setTimeout(() => controller.abort(), 30000)
    B(true)
    M('处理中…')
    F(undefined)
    try {
      const r = await assist(url, model, token, preview, cache.current, controller.signal)
      R((old) => [suggest(preview), ...old].slice(0, 12))
      F(r.hint)
      M(r.hit ? '复用本页相同片段的建议' : '模型回复已收到')
    } catch {
      M('接口不可用或格式不符。可继续使用本地问答。')
    } finally {
      K('')
      B(false)
      clearTimeout(timeout)
    }
  }
  return (
    <article>
      <h2>AI 辅助追问 · 可选</h2>
      <p>
        适用于允许浏览器跨域的兼容接口。仅用自拟教学材料，不发送真实案情。外部服务可能保留材料、在境外处理或收费。仅使用可信端点及临时凭据。退出本页即清除设置和缓存。
      </p>
      <fieldset
        disabled={busy}
        onChange={() => {
          F(undefined)
          M('')
        }}
      >
        <label>
          完整接口地址
          <input
            type="url"
            value={url}
            onChange={(e) => {
              U(e.target.value)
              K('')
              cache.current.clear()
              R([])
            }}
          />
        </label>
        <label>
          常规模型
          <input value={basic} onChange={(e) => L(e.target.value)} />
        </label>
        <label>
          复杂问题模型（可选）
          <input value={advanced} onChange={(e) => H(e.target.value)} />
        </label>
        <label>
          临时密钥（如需）
          <input
            autoComplete="off"
            type="password"
            value={token}
            onChange={(e) => {
              K(e.target.value)
              cache.current.clear()
            }}
          />
        </label>
        <button onClick={() => P(scrub(note.slice(0, 4000)))}>从案情生成遮盖预览</button>
        <label>
          发送前预览（自动遮盖可能遗漏，须自行删减）
          <textarea maxLength={4000} value={preview} onChange={(e) => P(e.target.value)} />
        </label>
        <p>
          {complex ? '长文本、多主题或疑有冲突' : '常规片段'} · 选用 {model || '请填写模型名'}
          。只缓存本页完全相同的输入及配置。相似描述仅复用本地问卷。
        </p>
        {conserve && (
          <p>
            本机可用线程或浏览器报告的内存较少，自动模式优先选常规模型。浏览器估计不反映模型服务器实际负载。
          </p>
        )}
        <label>
          模型选择
          <select value={override} onChange={(e) => O(e.target.value)}>
            <option value="">自动</option>
            <option value="basic">常规</option>
            <option value="advanced">复杂</option>
          </select>
        </label>
        {similar.length > 0 && (
          <div className="cue">
            <b>本次会话有类似主题，可以先离线核对</b>
            {similar.map((k) => (
              <p key={k}>{questions[topics[k]!.start]!.title}</p>
            ))}
            仅按主题重合度推荐，不复用其他案情的回答。
          </div>
        )}
        <button disabled={!preview.trim() || !model} onClick={ask}>
          确认发送前核对
        </button>
        <button
          onClick={() => {
            cache.current.clear()
            R([])
            P('')
            K('')
            F(undefined)
            M('已清除')
          }}
        >
          清除缓存与片段
        </button>
      </fieldset>
      <p role="status">{message}</p>
      {hint && (
        <div className="cue">
          <b>AI 生成 · 仅供人工核对</b>
          <p>候选类别：{hint.topics.map((x) => topics[x]!.name).join('、') || '未识别'}</p>
          {hint.questions.map((s, i) => (
            <p key={i}>{s}</p>
          ))}
          未写入规则或案卷。
        </div>
      )}
    </article>
  )
}
const quiz: [string, string[], number, string][] = [
  [
    '现场收到了罚单，是否已经证明决定当场作出？',
    ['已证明', '还需确认作出时间'],
    1,
    '当面送达与当场作出处罚是两个问题。核对《行政复议法》第23条第1款第1项。',
  ],
  [
    '扣押清单与当场罚款决定是否必须共用一个判断？',
    ['分别核对', '共用一个结论'],
    0,
    '核对每一项行为及其程序。参见《行政复议法》第11、22、23条。',
  ],
  [
    '明确拒绝履职是否等于逾期沉默？',
    ['是', '否'],
    1,
    '实施条例第30条第2款区分明示拒绝与未履职。仍需检查其他前置规定。',
  ],
  [
    '依据《政府信息公开条例》第15条部分不予公开，是否需要核查复议前置？',
    ['需要', '仅全部拒绝才需要'],
    0,
    '实施条例第31条包括全部及部分不予公开。',
  ],
  [
    '材料冲突时可以用文书落款日自动替代签收日吗？',
    ['可以', '应另核送达方式及适用条款'],
    1,
    '参见实施条例第23条。不同的起算情形需要不同的事实。',
  ],
]
export function Learn() {
  const [answers, A] = useState<Record<number, number>>({})
  return (
    <article>
      <small>课堂练习 · 作答后显示解析</small>
      <h2>哪些事实会改变判断？</h2>
      <p>
        已答 {Object.keys(answers).length} / {quiz.length}　答对{' '}
        {quiz.filter((q, i) => answers[i] === q[2]).length}
      </p>
      {quiz.map(([q, choices, right, why], i) => (
        <fieldset key={q}>
          <legend>
            {i + 1}　{q}
          </legend>
          {choices.map((s, j) => (
            <button
              key={j}
              aria-pressed={answers[i] === j}
              onClick={() => A({ ...answers, [i]: j })}
            >
              {s}
            </button>
          ))}
          {answers[i] !== undefined && (
            <p role="status">
              {answers[i] === right ? '正确。' : '再想一想。'}
              {why}
            </p>
          )}
        </fieldset>
      ))}
      <button onClick={() => A({})}>重新练习</button>
    </article>
  )
}
