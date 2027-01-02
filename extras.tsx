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
      M('操作未成功。请检查文件和密码。')
    } finally {
      B(false)
      P('')
    }
  }
  return (
    <article>
      <h2>保存案卷</h2>
      <p>案卷将加密保存至本设备。密码遗失后无法恢复。</p>
      <label>
        设置密码（至少 12 个字符）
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
            return '已保存。'
          })
        }
      >
        保存
      </button>
      <label>
        打开已保存的案卷（请先在上方输入密码）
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
                if (!confirm('是否以该案卷替换当前内容？')) return '已取消'
                replace(d)
                return '已打开。'
              })
          }}
        />
      </label>
      <p role="status">{message}</p>
      <h2>导入文书</h2>
      <p>
        {local
          ? '支持文本、PDF 和图片，不超过 8 MB。PDF 读取前 12 页，扫描件读取前 3 页。'
          : '支持文本文件。PDF 和图片需要安装本地版，见项目说明。'}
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
              return '已读取。请对照原件核对文字和日期。'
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
            添加至事情经过
          </button>
          <button onClick={() => T('')}>丢弃</button>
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
        '是否将预览文字发送至 ' +
          url +
          ' ？请确认其中不含个人信息，并接受该服务的收费标准和数据政策。',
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
      M(r.hit ? '内容与上次相同，显示已有结果' : '已收到')
    } catch {
      M('操作未成功。不使用 AI 亦可继续回答问题。')
    } finally {
      K('')
      B(false)
      clearTimeout(timeout)
    }
  }
  return (
    <article>
      <h2>AI 追问</h2>
      <p>
        本功能为可选项，需自备 AI
        接口。请仅使用虚构材料。服务提供方可能保留内容、在境外处理或收取费用。离开本页后，设置即被清除。
      </p>
      <fieldset
        disabled={busy}
        onChange={() => {
          F(undefined)
          M('')
        }}
      >
        <label>
          接口地址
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
          模型名
          <input value={basic} onChange={(e) => L(e.target.value)} />
        </label>
        <label>
          处理复杂材料的模型（可选）
          <input value={advanced} onChange={(e) => H(e.target.value)} />
        </label>
        <label>
          密钥（如需）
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
        <button onClick={() => P(scrub(note.slice(0, 4000)))}>根据事情经过生成预览</button>
        <label>
          拟发送的文字。自动遮盖可能存在遗漏，请自行删除个人信息
          <textarea maxLength={4000} value={preview} onChange={(e) => P(e.target.value)} />
        </label>
        <p>
          {complex ? '材料较复杂' : '材料较简单'}，将使用：{model || '请先填写模型名'}
        </p>
        {conserve && <p>本设备配置较低，已自动选用较小的模型。</p>}
        <label>
          模型选择
          <select value={override} onChange={(e) => O(e.target.value)}>
            <option value="">自动</option>
            <option value="basic">第一个模型</option>
            <option value="advanced">复杂材料模型</option>
          </select>
        </label>
        {similar.length > 0 && (
          <div className="cue">
            <b>可先自行核对</b>
            {similar.map((k) => (
              <p key={k}>{questions[topics[k]!.start]!.title}</p>
            ))}
          </div>
        )}
        <button disabled={!preview.trim() || !model} onClick={ask}>
          发送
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
          清除
        </button>
      </fieldset>
      <p role="status">{message}</p>
      {hint && (
        <div className="cue">
          <b>由 AI 生成，请自行核对</b>
          <p>可能涉及：{hint.topics.map((x) => topics[x]!.name).join('、') || '未识别'}</p>
          {hint.questions.map((s, i) => (
            <p key={i}>{s}</p>
          ))}
        </div>
      )}
    </article>
  )
}
const quiz: [string, string[], number, string][] = [
  [
    '在现场收到罚款决定书，是否必然属于当场处罚？',
    ['必然属于', '不一定'],
    1,
    '当面送达与当场作出决定并不相同。见《行政复议法》第23条第1款第1项。',
  ],
  [
    '物品被扣押，同时又被当场罚款，是否应当一并判断？',
    ['分别判断', '一并判断'],
    0,
    '二者是两项决定，适用的要求可能不同。见《行政复议法》第11、22、23条。',
  ],
  [
    '机关明确拒绝与一直未予答复，是否相同？',
    ['相同', '不同'],
    1,
    '逾期未予答复的，应先申请复议。明确拒绝的，一般无此要求。见实施条例第30条。',
  ],
  [
    '机关以商业秘密为由，仅公开部分信息，下一步应当如何处理？',
    ['先申请行政复议', '直接提起诉讼'],
    0,
    '全部不予公开与部分不予公开，适用相同要求。见实施条例第31条。',
  ],
  [
    '收到日期无法确定时，能否直接采用决定书载明的日期？',
    ['可以', '不可以'],
    1,
    '送达方式决定期限从何日开始计算。请先查找签收凭证。见实施条例第23条。',
  ],
]
export function Learn() {
  const [answers, A] = useState<Record<number, number>>({})
  return (
    <article>
      <h2>课堂练习</h2>
      <p>
        已答 {Object.keys(answers).length} / {quiz.length}　答对{' '}
        {quiz.filter((q, i) => answers[i] === q[2]).length}
      </p>
      {quiz.map(([q, choices, right, why], i) => (
        <fieldset key={q}>
          <legend>
            {i + 1}. {q}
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
              {answers[i] === right ? '正确。' : '请重新考虑。'}
              {why}
            </p>
          )}
        </fieldset>
      ))}
      <button onClick={() => A({})}>重新练习</button>
    </article>
  )
}
