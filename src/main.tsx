import {lazy,Suspense,useState,useEffect,useLayoutEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Route,Routes,useLocation,Link} from 'react-router-dom'
import {HelmetProvider,Helmet} from 'react-helmet-async'
import Lenis from 'lenis'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {paths,reduced,scene} from './config'
import {LanguageContext,dictionary,type Language} from './lang'
import {Logo,Nav,Book,Info} from './components/UI'
import Home from './pages/Home'
import {Services,Barbers,Works} from './pages/Catalog'
import {Booking,Contact} from './pages/Booking'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/cormorant-garamond/cyrillic-500-italic.css'
import './styles/site.css'

gsap.registerPlugin(ScrollTrigger)
const Stage=lazy(()=>import('./three/Stage'))
function initial():Language{
 try{const x=localStorage.getItem('io.lang');if(x==='uk'||x==='en')return x}catch{}
 return navigator.language.startsWith('uk')?'uk':'en'
}
function App(){
 const [lang,setLang]=useState(initial),[menu,toggle]=useState(false)
 const [loading,load]=useState(()=>{try{return !reduced&&!sessionStorage.getItem('io.visit')}catch{return false}})
 const {pathname,search}=useLocation(),page=paths.includes(pathname)?paths.indexOf(pathname):6
 const dict=dictionary(lang),{t}=dict,title=t('nav',page)+' — '+t('brand')
 const smooth=useRef<Lenis|null>(null)
 function ready(){setTimeout(()=>load(false),1250)}
 useEffect(()=>{
  try{sessionStorage.setItem('io.visit','1')}catch{}
  const timer=setTimeout(()=>load(false),6000)
  const dot=document.querySelector<HTMLElement>('.cursor')!
  function move(e:PointerEvent){dot.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';dot.classList.toggle('hover',!!(e.target as Element).closest('a,button,input,select,textarea'))}
  function key(e:KeyboardEvent){if(e.key==='Escape')toggle(false)}
  window.addEventListener('pointermove',move);window.addEventListener('keydown',key)
  if(!reduced){
   const l=smooth.current=new Lenis({autoRaf:true,lerp:.105})
   l.on('scroll',ScrollTrigger.update)
  }
  document.fonts.ready.then(()=>ScrollTrigger.refresh())
  return ()=>{smooth.current?.destroy();clearTimeout(timer);window.removeEventListener('pointermove',move);window.removeEventListener('keydown',key)}
 },[])
 useLayoutEffect(()=>{
  toggle(false);scene.tool=4
  window.scrollTo(0,0);smooth.current?.scrollTo(0,{immediate:true,force:true})
  if(!reduced&&!loading)document.querySelector('.curtain')?.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 0 100%)'}],{duration:450,easing:'ease-in-out'})
 },[pathname,search])
 useLayoutEffect(()=>{
  document.documentElement.lang=lang
  try{localStorage.setItem('io.lang',lang)}catch{}
  if(!reduced&&!loading){
   gsap.fromTo('main h1 span, main h1 i, main h1:not(:has(span))',{y:34,opacity:0},{y:0,opacity:1,stagger:.12,duration:.7,ease:'power3.out'})
   gsap.fromTo('main p, main small',{opacity:0},{opacity:1,duration:.48})
  }
  ScrollTrigger.refresh()
 },[lang,loading,pathname])
 useEffect(()=>{
  document.body.style.overflow=menu||loading?'hidden':''
  if(menu||loading)smooth.current?.stop();else smooth.current?.start()
 },[menu,loading])
 const languages=<div className="switch" role="group" aria-label={t('labels',1)} data-uk={lang==='uk'}>{(['en','uk'] as const).map((l,i)=><button key={l} aria-pressed={lang===l} onClick={()=>setLang(l)}>{t('langs',i)}</button>)}</div>
 return <LanguageContext.Provider value={dict}>
 <Helmet><title>{title}</title><meta name="description" content={t('desc',page)}/><meta property="og:title" content={title}/><meta property="og:description" content={t('desc',page)}/><meta property="og:type" content="website"/></Helmet>
 <div className="aura"/>{__ASSETS__.includes("/img/grain.png")&&<style>{"body:after{background-image:url(/img/grain.png)}"}</style>}
 <Suspense fallback={null}><Stage {...{page,loading,ready}}/></Suspense>
 {loading&&<div className="loading" aria-label={t('labels',9)}>{t('brand')}</div>}
 <div className="curtain"/><div className="cursor"/>
 <header><Logo/><Nav page={page}/><aside>{languages}<Book/><button className="burger" aria-expanded={menu} aria-label={t('labels')} onClick={()=>toggle(!menu)}>{menu?'×':'☰'}</button></aside></header>
 {menu&&<div className="menu" onClick={e=>{if((e.target as Element).closest('a'))toggle(false)}}><Nav page={page}/>{languages}<Book/></div>}
 <main><Routes>
 <Route path="/" element={<Home/>}/><Route path="/services" element={<Services/>}/><Route path="/barbers" element={<Barbers/>}/><Route path="/works" element={<Works/>}/><Route path="/booking" element={<Booking key={search}/>}/><Route path="/contact" element={<Contact/>}/>
 <Route path="*" element={<section className="page lost"><small>{t('nav',6)}</small><h1>{t('code')}</h1><i>{t('lost')}</i><Link className="btn" to="/">{t('nav')}</Link></section>}/>
 </Routes></main>
 <footer><div><Logo/><p>© {t('brand')}</p></div><Nav page={page}/><Info/></footer>
 </LanguageContext.Provider>
}
createRoot(document.getElementById('root')!).render(<HelmetProvider><BrowserRouter><App/></BrowserRouter></HelmetProvider>)

