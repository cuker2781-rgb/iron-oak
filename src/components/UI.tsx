import {useEffect,useRef,useState,type MouseEvent,type ReactNode} from 'react'
import {Link} from 'react-router-dom'
import {config,pad,paths,reduced,services} from '../config'
import {useLang} from '../lang'
export function Logo(){
 const {t}=useLang()
 return <Link to="/" className="logo"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><circle cx="24" cy="24" r="22"/><circle cx="15" cy="33" r="3.4"/><circle cx="23" cy="36" r="3.4"/><path d="M17 30L33 11 22 33M23 25L20 11 25 22M11 16L15 12 36 31 34 35 27 30Z"/></svg>{t('brand')}</Link>
}
export function Nav({page}:{page:number}){
 const {t}=useLang()
 return <nav>{paths.slice(0,5).map((p,i)=><Link key={p} aria-current={page===i?'page':undefined} to={p}>{t('nav',i)}</Link>)}</nav>
}
export function Book({query='',children}:{query?:string,children?:ReactNode}){
 const {t}=useLang()
 return <Link className="btn" to={'/booking'+query}>{children||t('book')}<span aria-hidden>↗</span></Link>
}
export function Info(){
 const {t,time}=useLang()
 return <div className="info"><strong>{t("open")}</strong>{config.hours.map(([a,b],i)=><div key={i}>{t('hours',i)} · {time(a*60)}–{time(b*60)}</div>)}</div>
}
export function Heading({id}:{id:number}){
 const {t}=useLang()
 return <><small>{t('city')}</small><h1>{t('nav',id)}</h1></>
}
export function tilt(e:MouseEvent<HTMLElement>){
 if(reduced||matchMedia('(pointer:coarse)').matches)return
 const a=e.currentTarget,b=a.getBoundingClientRect()
 a.style.transform='perspective(800px) rotateY('+((e.clientX-b.left)/b.width-.5)*12+'deg) rotateX('+( .5-(e.clientY-b.top)/b.height)*10+'deg)'
}
export function Photo({i,staff=false}:{i:number,staff?:boolean}){
 const {t}=useLang(),[ok,set]=useState(true)
 const n=staff?(i===4?11:i+12):i
 const file=staff?'barber-'+(i+1):'works-'+pad(i+1)
 return <span role="img" aria-label={staff?t('labels',6)+' · '+t('names',i):t('labels',7)+' '+pad(i+1)} className="photo"><span style={{backgroundPosition:(n%4)*100/3+'% '+Math.floor(n/4)*100/3+'%'}}/>{ok&&__ASSETS__.includes('/img/'+file+'.jpg')&&<img src={'/img/'+file+'.jpg'} alt="" loading="lazy" onError={()=>set(false)}/>}</span>
}
export function Price({i}:{i:number}){
 const {t,num,price}=useLang()
 return <strong>{price(services[i][0])} <em>· {num(services[i][1])} {t('min')}</em></strong>
}
export function Filters({value,on}:{value:number,on:(i:number)=>void}){
 const {t}=useLang()
 return <div className="tabs">{[0,1,2,3].map(i=><button key={i} aria-pressed={value===i} onClick={()=>on(i)}>{t('filters',i)}</button>)}</div>
}
export function Arrows({move}:{move:(n:number)=>void}){
 const {t}=useLang()
 return <div className="arrows">{[-1,1].map((n,i)=><button key={n} aria-label={t('labels',i+2)} onClick={()=>move(n)}>{i?'→':'←'}</button>)}</div>
}
export function Lightbox({ids,index,set}:{ids:number[],index:number,set:(i:number)=>void}){
 const ref=useRef<HTMLDialogElement>(null),{t}=useLang()
 useEffect(()=>{const d=ref.current!;d.showModal();return()=>d.close()},[])
 const move=(n:number)=>set((index+n+ids.length)%ids.length)
 return <dialog data-lenis-prevent ref={ref} onCancel={()=>set(-1)} onKeyDown={e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}}><button className="close" aria-label={t('labels',4)} onClick={()=>set(-1)}>×</button><Photo key={index} i={ids[index]}/><Arrows move={move}/></dialog>
}
