import {useState} from 'react'
import {Link} from 'react-router-dom'
import {scene,services,years} from '../config'
import {useLang} from '../lang'
import {Book,Filters,Heading,Lightbox,Photo,Price,tilt} from '../components/UI'
export function Services(){
 const {t}=useLang(),[f,set]=useState(0)
 return <section className="page services"><Heading id={1}/><Filters value={f} on={i=>{set(i);scene.tool=services.find(a=>!i||a[2]===i)![3]}}/>
 {services.map((a,i)=>(!f||f===a[2])&&<Link className="service" key={i} onPointerEnter={()=>scene.tool=a[3]} onFocus={()=>scene.tool=a[3]} to={'/booking?s='+i}><div><h3>{t('services',i)}</h3><p>{t('details',i)}</p></div><Price i={i}/>↗</Link>)}</section>
}
export function Barbers(){
 const {t,num}=useLang()
 return <section className="page"><Heading id={2}/><div className="staff">{years.map((y,i)=><article key={i} onMouseMove={tilt} onMouseLeave={e=>e.currentTarget.style.transform=''}><Photo i={i} staff/><h3>{t('names',i)}</h3><p>{t('jobs',i)} · {num(y)} {t('stats')}</p><Book query={'?b='+i}>{t('with').replace('{name}',t('names',i))}</Book></article>)}</div></section>
}
export function Works(){
 const [f,set]=useState(0),[index,open]=useState(-1)
 const ids=Array.from({length:12},(_,i)=>i).filter(i=>!f||Math.floor(i/4)+1===f)
 return <section className="page"><Heading id={3}/><Filters value={f} on={set}/><div className="gallery">{ids.map((i,j)=><button key={i} onClick={()=>open(j)}><Photo i={i}/></button>)}</div>{index>=0&&<Lightbox ids={ids} index={index} set={open}/>}</section>
}
