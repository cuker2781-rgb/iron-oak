import {createPortal} from 'react-dom'
import {useLayoutEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {pad,reduced,scene} from '../config'
import {useLang} from '../lang'
import {Arrows,Book,Photo,Price,Lightbox} from '../components/UI'

export default function Home(){
 const {t,num}=useLang()
 const root=useRef<HTMLDivElement>(null)
 const [slide,setSlide]=useState(0),[review,setReview]=useState(0),[index,setIndex]=useState(-1),[progress,setProgress]=useState(0),[count,setCount]=useState(reduced?1:0)
 const ids=Array.from({length:4},(_,i)=>(slide+i)%12)
 useLayoutEffect(()=>{
 const ctx=gsap.context(()=>{
  function update(v:number){scene.progress=v;setProgress(v)}
  const driver={p:0}
  gsap.to(driver,{p:4,ease:'none',onUpdate:()=>update(reduced?Math.round(driver.p):driver.p),scrollTrigger:{trigger:'.story',start:'top top',end:'+=400%',pin:true,scrub:reduced?true:.38,invalidateOnRefresh:true}})
  if(!reduced){
   const counter={n:0}
   gsap.to(counter,{n:1,duration:1.6,onUpdate:()=>setCount(counter.n),scrollTrigger:{trigger:'.stats',start:'top 92%',once:true}})
  }
 },root)
 return ()=>{ctx.revert();scene.progress=0}
 },[])
 const step=Math.round(progress),part=Math.max(0,step-1)
 const opacity=Math.min(1,Math.abs(progress-step)>.3?( .5-Math.abs(progress-step))*5:1)
 return <div ref={root}>
 <section className="story">
 {createPortal(<div className="outline" aria-hidden style={{opacity}}>{t('words',part)}</div>,document.getElementById('backdrop')!)}
 <div className="hero" style={{opacity,transform:'translateY('+(step-progress)*36+'px)'}}>
 {!step?<><small>{t('eye')}</small><h1><span>{t('title')}</span><i>{t('title',1)}</i></h1><p>{t('intro')}</p><div className="actions"><Book/><Link className="btn ghost" to="/services">{t('see')} <span>↗</span></Link></div></>:<><small>{t('edition')} / {pad(step)}</small><h2>{t('story',part)}</h2>{step<4?<p>{t('copy',part)}</p>:<Book>{t('chair')}</Book>}</>}
 </div>
 <div className="bottom"><button onClick={()=>window.scrollTo({top:(step+1)*innerHeight,behavior:reduced?'instant':'smooth'})}><b>↓</b>{t('labels',5)}</button><div className="meter">{pad(part+1)}<span><u style={{transform:'scaleX('+((progress+1)/5)+')'}}/></span>04</div></div>
 </section>
 <div className="solid"><section className="block"><small>{t('why')} · {t('since')}</small>
 <div className="stats">{[10,12000,5].map((n,i)=><div key={n}>{num(Math.round(n*count))}{i===1&&'+'}<em>{t('stats',i)}</em></div>)}</div>
 <div className="row"><h2>{t('nav',1)}</h2><Link to="/services">{t('see')} ↗</Link></div>
 <div className="cards">{[0,2,3].map((i,j)=><Link to={'/booking?s='+i} key={i}><small>{pad(j+1)}</small><h3>{t('services',i)}</h3><Price i={i}/></Link>)}</div>
 </section>
 <section className="block"><div className="row"><h2><Link to="/works">{t('nav',3)} ↗</Link></h2><Arrows move={n=>setSlide((slide+n+12)%12)}/></div>
 <div className="strip">{ids.map((id,j)=><button key={id} onClick={()=>setIndex(j)}><Photo i={id}/></button>)}</div>
 {index>=0&&<Lightbox {...{ids,index,set:setIndex}}/>}</section>
 <section className="quote block"><small>{t('reviews')}</small><blockquote key={review}>“{t('quotes',review)}”</blockquote>{t('clients',review)}<Arrows move={n=>setReview((review+n+3)%3)}/></section>
 <section className="final block"><h2>{t('end')}<i>{t('end',1)}</i>{t('end',2)}</h2><Book/></section></div></div>
}
