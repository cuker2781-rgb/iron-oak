import {useState,useEffect,type FormEvent} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {config,scene,services,years,pad} from '../config'
import {useLang} from '../lang'
import {Heading,Info,Price} from '../components/UI'

type Order={day:string,slot:number,barber:number,service:number}
const key='io.v2.orders'
function orders():Order[]{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
// Use the shop's wall clock, even if the visitor is abroad.
function now(){
 const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts()
 const get=(k:string)=>parts.find(a=>a.type===k)!.value
 return {day:get('year')+'-'+get('month')+'-'+get('day'),minute:+get('hour')*60+ +get('minute')}
}
function Fields({contact,data,set}:{contact:boolean,data:string[],set:(v:string[])=>void}){
 const {t}=useLang()
 return <>{[0,2].map(i=>{
  const label=t('fields',i===2&&contact?3:i)
  const props={value:data[i],onChange:(e:FormEvent<HTMLInputElement|HTMLTextAreaElement>)=>set(data.map((v,j)=>j===i?e.currentTarget.value:v))}
  return <label key={i}>{label}{i===2?<textarea maxLength={800} {...props}/>:<input autoComplete="name" type="text" maxLength={80} {...props}/>}</label>
 })}</>
}
const initial=['','','']
function validate(data:string[]){return data[0].trim().length<2?0:-1}
export function Contact(){
 const {t}=useLang(),[data,set]=useState(initial),[error,err]=useState(-1)
 return <section className="page"><Heading id={4}/><div className="contact"><div><img className="studio" src="/img/interior.png" alt={t("labels",8)}/><Info/></div>
 <form className="panel" onSubmit={e=>{e.preventDefault();const v=validate(data);if(v>=0)return err(v);if(!data[2].trim())return err(3)
 try{localStorage.setItem('io.message.'+Date.now(),JSON.stringify(data));err(6);set(initial)}catch{err(4)}}}>
 <Fields contact {...{data,set}}/><p>{t('local')}</p><button className="btn">{t('send')}</button><p role="status">{error===6?t('saved'):error>=0?t('errors',error):null}</p></form></div></section>
}
export function Booking(){
 const {t,date,time}=useLang(),params=new URLSearchParams(useLocation().search)
 const pre=(k:string,max:number,alt:number)=>{const v=params.get(k);return v&&/^\d$/.test(v)&&+v<max?+v:alt}
 const [service,S]=useState(pre('s',7,0)),[barber,B]=useState(pre('b',5,5)),[day,D]=useState(now().day),[slot,T]=useState(-1)
 const [step,go]=useState(0),[data,set]=useState(initial),[error,err]=useState(-1)
 const today=now(),duration=services[service][1]
 const [open,close]=config.hours[+!new Date(day+'T12:00').getDay()]
 const dates=Array.from({length:21},(_,i)=>new Date(Date.parse(today.day)+86400000*i).toISOString().slice(0,10))
 const slots=Array.from({length:Math.floor(((close-open)*60-duration)/30)+1},(_,i)=>open*60+i*30)
 function available(s:number,old:Order[],clock=now()){
  if(day<clock.day||day===clock.day&&s<=clock.minute||!slots.includes(s))return -1
  return years.findIndex((_,b)=>(barber===5||barber===b)&&(s/30+b+Number(day.slice(-2)))%6!==0&&!old.some(o=>o.day===day&&o.barber===b&&s<o.slot+services[o.service][1]&&s+duration>o.slot))
 }
 const old=orders()
 useEffect(()=>()=>{scene.speed=0},[])
 function submit(e:FormEvent){
  e.preventDefault();err(-1)
  if(step===3&&validate(data)>=0)return err(validate(data))
  if(step===2||step===4){
   const saved=orders(),assigned=available(slot,saved)
   if(assigned===-1){go(2);T(-1);return err(2)}
   if(step===4){
    const order={day,slot,service,barber:assigned,name:data[0],comment:data[2]}
    try{localStorage.setItem(key,JSON.stringify([...saved,order]))}catch{return err(4)}
    if(config.hook)fetch(config.hook,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(order)}).then(r=>{if(!r.ok)err(5)}).catch(()=>err(5))
    B(assigned);scene.burst=performance.now()
   }
  }
  go(step+1)
 }
 return <section className="page booking"><Heading id={5}/><form className="panel" onSubmit={submit} onInput={()=>scene.speed=1} onFocus={()=>scene.speed=.7} onBlur={()=>scene.speed=0}>
 <small>{step<5&&pad(step+1)+' / 05 · '}{t('steps',step)}</small>
 {step<2&&<div className="choices">{(step? [...years,0]:services).map((_,i)=><button key={i} type="button" aria-pressed={(step?barber:service)===i} onClick={()=>{step?B(i):S(i);T(-1)}}>{step?t('names',i):t('services',i)}{!step&&<Price i={i}/>}</button>)}</div>}
 {step===2&&<><label>{t('labels',11)}<select value={day} onChange={e=>{D(e.target.value);T(-1);err(-1)}}>{dates.map(d=><option key={d} value={d}>{date(d)}</option>)}</select></label><div className="tabs" role="group" aria-label={t('labels',10)}>{slots.map(s=><button type="button" key={s} disabled={available(s,old,today)<0} aria-pressed={slot===s} onClick={()=>{T(s);err(-1)}}>{time(s)}</button>)}</div></>}
 {step===3&&<Fields contact={false} {...{data,set}}/>}
 {step>=4&&<div className="summary"><h3>{t('services',service)}</h3><Price i={service}/><p>{t('names',barber)} · {date(day)} · {time(slot)}</p>{data.map((v,i)=><div key={i}>{v}</div>)}</div>}
 {!config.hook&&<p>{t('local')}</p>}
 {error>=0&&<p role="alert">{t('errors',error)}</p>}
 <div className="actions">{step>0&&step<5&&<button type="button" onClick={()=>{err(-1);go(step-1)}}>{t('back')}</button>}{step<5?<button className="btn">{t(step===4?'confirm':'next')} →</button>:<Link className="btn" to="/">{t('nav')}</Link>}</div>
 </form></section>
}
