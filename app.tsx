import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {rules,assess} from './rules'
function App(){
 const [note,N]=useState(''),[ids,I]=useState<number[]>([]),[ans,A]=useState<number[][]>([[],[],[]]),[compare,C]=useState(false)
 function reset(s=''){N(s);I([]);A([[],[],[]]);C(false)}
 function answer(i:number,x:number,y=0){A(ans.map((a,j)=>j===i?[x,y]:a))}
 return <><header><strong>问津</strong> WAYFINDER <span style={{flex:1}}/><button onClick={()=>reset()}>清空</button><button onClick={()=>window.print()}>打印报告</button></header>
 <main><section className="hero"><small>中国大陆　 /　 行政争议导航　 01</small><h1>需要先申请行政复议吗？</h1><div>问津于法，循理而行。　Find your way through the law.</div>
 <svg aria-hidden="true" viewBox="0 0 360 160">{Array.from({length:18},(_,i)=><path key={i} fill="none" stroke="#93c8bb" opacity=".5" d={'M0 '+(120+i*5)+' Q100 '+(140-i*5)+' 190 '+(80+i*4)+' T380 '+(18+i*6)}/>)}<circle cx="226" cy="42" r="19" fill="#e4bb7b"/></svg></section>
 <div className="grid"><article><small>01　案件事实</small><h2>发生了什么？</h2><textarea aria-label="案件描述" value={note} onChange={e=>reset(e.target.value)} placeholder="简述经过或粘贴文书节选，隐去姓名、证件号等信息。修改描述会重置判断。"/>
 <details><summary>载入示例案件</summary>{rules.map((r,i)=><button key={i} onClick={()=>{reset(r.example);I([i])}}>{r.name}</button>)}</details>
 <p>按行为选择，可多选。星号表示关键词提示，请自行确认。</p>
 {rules.map((r,i)=><button key={i} aria-pressed={ids.includes(i)} onClick={()=>{answer(i,0);I(ids.includes(i)?ids.filter(x=>x!==i):[...ids,i])}}>{r.name}{r.match.test(note)?' *':''}</button>)}
 {/拿走|扣押|查封/.test(note)&&<p>请先查文书名称。扣押、查封等强制措施超出本版范围，不能直接按没收处罚处理。</p>}
 {ids.map(i=>{let r=rules[i], [x,y]=ans[i];return <div key={i}><hr/><small>{r.name}</small><h3>{r.question}</h3><p>{r.hint}</p>{[r.yes,r.no,'暂不确定'].map((s,k)=><button key={s} aria-pressed={x===(k+1)%3} onClick={()=>answer(i,(k+1)%3)}>{s}</button>)}
 {x===1&&r.follow&&<><h3>{r.follow}</h3>{['是','否','暂不确定'].map((s,k)=><button key={s} aria-pressed={y===(k+1)%3} onClick={()=>answer(i,1,(k+1)%3)}>{s}</button>)}</>}</div>})}</article>
 <article><small>02　路径分析</small><h2>{ids.length?'逐项核对':'等待确认事实'}</h2>
 {!ids.length&&<p>选择争议类型，回答关键问题。系统会分别显示适用条文、判断理由和待核材料。其他争议请另行咨询。</p>}
 {ids.map(i=>{let r=rules[i], [x,y]=ans[i],v=assess(i,x,y);return <section key={i}><b>{r.name}　/　{['事实不足','应先申请行政复议','本项未触发'][v]}</b><p>{[i===2&&x===1?'请核实履职期限及办理状态。':'请核对文书并确认关键事实。',r.reason,r.other][v]}</p>
 {v===1&&<h3>申请复议 → 不服复议决定时，依法审查起诉条件</h3>}<small>{r.basis}</small><p>核对材料：{r.docs}。</p>
 {compare&&<aside>情景 A · {r.yes}{i===2?'且满足未履职条件':''}<p>{r.reason}</p>情景 B · {r.no}<p>{r.other}</p></aside>}</section>})}
 {!!ids.length&&<button aria-pressed={compare} onClick={()=>C(!compare)}>{compare?'收起':'展开'}情景对照</button>}
 <hr/><b>期限提醒</b><p>请立即核对送达、知悉及申请日期，向有权机关或律师核实期限。使用本工具不会提交申请、中止或延长任何期限。</p>
 <details><summary>核查官方原文（联网）</summary><a href="https://www.xinxing.gov.cn/yfxxsfj/attachment/0/90/90392/1817065.pdf" target="_blank" rel="noreferrer">行政复议法</a>　<a href="https://xzfy.moj.gov.cn/c/2026-05-13/523605.shtml" target="_blank" rel="noreferrer">实施条例</a></details></article></div>
 <footer>问津 · Wayfinder　 v0.1.0　｜　仅供教学与初筛，按 2026 年 7 月 1 日起施行的实施条例设计，不判断旧案及过渡适用。仅核对所列条款，未触发不等于可以直接起诉。特殊规定、管辖、受理和期限须另核。本工具不代表政府或律师，不提供个案法律意见，不保证结果，不排除法定责任。<p>AI 辅助开发。运行时仅本页内存处理，不调用模型或主动保存。打印件及浏览器记录请自行保管。外部链接由第三方提供。</p></footer></main></>
}
createRoot(document.getElementById('root')!).render(<App/>)
