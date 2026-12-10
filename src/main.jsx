import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { chapters, ending } from './content.mjs'
import { canEnter, completeLevel, loadProgress, saveProgress, TOTAL } from './progress.mjs'
import './style.css'

const store = () => window.localStorage
const pad = n => String(n).padStart(2, '0')
const marks = ['✦', '☾', '◇', '✺']
const phases = ['a','b','c','d']

function Orbit({done, small=false}) {
  return <svg className={'orbit '+(small?'small':'')} viewBox="0 0 340 310" aria-hidden="true">
    <defs><radialGradient id="mist"><stop stopColor="#dab899" stopOpacity=".29"/><stop offset="1" stopColor="#dab899" stopOpacity="0"/></radialGradient>
    <linearGradient id="heart" x2="0" y2="1"><stop stopColor="#fae6d4"/><stop offset="1" stopColor="#bd745e"/></linearGradient></defs>
    <circle cx="172" cy="153" r="146" fill="url(#mist)"/>
    <g transform="rotate(-18 170 156)" fill="none">
      <ellipse cx="170" cy="156" rx="145" ry="82" stroke="#a7866e" strokeDasharray="3 8"/>
      <ellipse cx="170" cy="156" rx="115" ry="62" stroke="#b99073" strokeOpacity=".6"/>
      <ellipse cx="170" cy="156" rx="90" ry="43" stroke="#c5a78e"/>
    </g>
    <path className="heart" transform="translate(125 113)" d="M45 78C37 70 0 48 0 25A23 23 0 0 1 45 17 23 23 0 0 1 90 25C90 48 53 70 45 78Z" fill="url(#heart)"/>
    {[ [55,183],[111,70],[273,100],[260,226] ].map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'}>
      <circle r="13" fill={i<done?'#bf7b63':'#eee0ce'} stroke={i<done?'#9d5f4a':'#96735c'}/>
      <text textAnchor="middle" y="3.5" fill={i<done?'#2d1d15':'#5f4233'} fontSize="10" fontFamily="monospace">{i+1}</text>
    </g>)}
    <g fill="#a76c55"><text x="72" y="105">✧</text><text x="220" y="60">✦</text><text x="91" y="244">✦</text><text x="302" y="161">✧</text><text x="196" y="238">·</text><text x="136" y="56">·</text></g>
  </svg>
}

function Envelope({onOpen}) {
  const [opening,setOpening] = useState(false)
  useEffect(()=>{
    if (!opening) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(onOpen, reduced ? 0 : 670)
    return ()=>window.clearTimeout(timer)
  },[opening,onOpen])
  return <main className="envelope-screen">
    <section className="envelope-station" aria-labelledby="envelope-title">
      <span className="postmark" aria-hidden="true">✧</span>
      <p className="envelope-kicker">A LETTER FOR YOU</p>
      <h1 id="envelope-title">有一封信給你</h1>
      <button className={'envelope-button'+(opening?' opening':'')} type="button"
        onClick={()=>setOpening(true)} disabled={opening} aria-label="拆開信封">
        <span className="mail-art" aria-hidden="true">
          <span className="envelope-base"/>
          <span className="letter-paper"><span>♥</span></span>
          <span className="envelope-pocket"/>
          <span className="envelope-flap"/>
          <span className="wax-seal">♥</span>
        </span>
        <span className="open-hint" aria-hidden="true">{opening?'正在打開':'點一下，拆開信封'}</span>
      </button>
    </section>
  </main>
}

function App() {
  const [progress,setProgress] = useState(()=>loadProgress(store))
  const [view,setView] = useState('envelope')
  const [stage,setStage] = useState(0)
  const [reset,setReset] = useState(false)
  const title = useRef(null)
  const dialog = useRef(null)
  const first = useRef(true)
  const {done,started} = progress
  useEffect(()=>saveProgress(store,progress),[progress])
  useEffect(()=>{ if(reset && !dialog.current?.open) dialog.current?.showModal() },[reset])
  useEffect(()=>{
    if (first.current) { first.current=false; return }
    title.current?.focus({preventScroll:true})
    window.scrollTo(0,0)
  },[view,stage])
  function enter(index) {
    if (!canEnter(done,index)) return
    setStage(index); setView('stage')
  }
  function finish() {
    setProgress(p=>completeLevel(p,stage))
    setView('map')
  }
  const item=chapters[stage]
  if(view==='envelope') return <Envelope onOpen={()=>setView('home')}/>
  return <div className="frame">
    <header className="top">
      <button className="wordmark" onClick={()=>setView('home')}><span aria-hidden="true">✦</span> 週年驚喜</button>
      <span className="build"><i/> 框架預覽</span>
    </header>
    <main>
    {view==='home' && <section className="hero">
      <div className="hero-copy"><p className="eyebrow">2027 · ANNIVERSARY QUEST</p>
      <h1 ref={title} tabIndex={-1}>四週年<span>。</span></h1>
      <p className="intro">一段小小的旅程</p>
      <p className="muted">解鎖四個關卡，抵達最後一站。這是遊戲外殼，內容尚未填入。</p>
      <button className="primary" onClick={()=>{setProgress(p=>({...p,started:true}));setView('map')}}>{started?'繼續旅程':'開始遊戲'} <span aria-hidden="true">↗</span></button>
      <p className="fine">04 關卡 <span>·</span> 01 終點</p></div>
      <div className="hero-art"><Orbit done={done}/><span>FIG 01 <b/> THE JOURNEY</span></div>
    </section>}
    {view==='map' && <section className="panel">
      <p className="eyebrow">MISSION MAP</p><h1 className="subhead" ref={title} tabIndex={-1}>關卡地圖</h1>
      <div className="row"><span>收集進度</span><strong>{pad(done)} / 04</strong></div>
      <progress max={TOTAL} value={done} aria-label="收集進度"/>
      <div className="levels">{chapters.map((chapter,i)=><button key={i} className="level" disabled={!canEnter(done,i)} onClick={()=>enter(i)}>
        <span className={'mark '+phases[i]} aria-hidden="true">{marks[i]}</span>
        <span className="level-name">{chapter.title||'第 '+(i+1)+' 關'}<small>{i<done?'已完成':i===done?'可進入':'未解鎖'}</small></span>
        <span className="arrow" aria-hidden="true">{i<done?'✓':i===done?'↗':'⌁'}</span>
      </button>)}</div>
      <button className="primary full" disabled={done<TOTAL} onClick={()=>setView('end')}>{done===TOTAL?'開啟結尾 ↗':'完成四關後開啟結尾'}</button>
    </section>}
    {view==='stage' && <section className="panel">
      <button className="back" onClick={()=>setView('map')}>← 回關卡地圖</button>
      <p className="eyebrow">CHAPTER {pad(stage+1)} / 04</p>
      <h1 className="subhead" ref={title} tabIndex={-1}>{item.title||'第 '+(stage+1)+' 關'}</h1>
      <div className={'slot '+phases[stage]}>{item.image?<img src={item.image} alt={item.imageAlt}/>:<><div aria-hidden="true">{marks[stage]}</div><span>關卡內容預留區</span></>}</div>
      <p className="muted">{item.description||'這一關的內容還沒放進來，可以先試玩解鎖流程。'}</p>
      {item.task&&<p>{item.task}</p>}
      <button className="primary full" onClick={finish}>{stage<done?'返回地圖':'完成此關'}</button>
    </section>}
    {view==='end' && <section className="panel end">
      <p className="eyebrow">MISSION COMPLETE · 04 / 04</p>
      <h1 className="subhead" ref={title} tabIndex={-1}>{ending.title||'旅程完成'}</h1>
      <Orbit done={done} small/>
      <p className="muted">{ending.message||'四關已完成。最後的禮物內容留待之後放入。'}</p>
      <button className="primary" onClick={()=>setView('map')}>回關卡地圖</button>
    </section>}
    </main>
    <footer><span>週年驚喜 / 2027</span><button className="back" disabled={!started} onClick={()=>setReset(true)}>重置進度</button></footer>
    {reset&&<dialog ref={dialog} className="reset" aria-labelledby="reset-title" onCancel={()=>setReset(false)}>
      <h2 id="reset-title">確定重置進度？</h2><p>只會清除這個瀏覽器的遊戲進度。</p>
      <div><button className="back" autoFocus onClick={()=>setReset(false)}>取消</button><button className="primary" onClick={()=>{setProgress({started:false,done:0});setStage(0);setView('envelope');setReset(false)}}>確認重置</button></div>
    </dialog>}
  </div>
}

createRoot(document.getElementById('root')).render(<App/>)
