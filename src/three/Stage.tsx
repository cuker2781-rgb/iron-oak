import {Suspense,useEffect,useMemo,useRef,useState} from 'react'
import {Canvas,useFrame} from '@react-three/fiber'
import {Environment,Sparkles,Shadow,useGLTF} from '@react-three/drei'
import {Bloom,Vignette,Noise,DepthOfField,EffectComposer} from '@react-three/postprocessing'
import * as T from 'three'
import {scene,reduced} from '../config'
import {useLang} from '../lang'
import {model} from './models'

const names=['razor','scissors','barber-pole','chair','clipper','pomade']
function Imported({url}:{url:string}){
 const gltf=useGLTF(url)
 const instance=useMemo(()=>{
  const copy=gltf.scene.clone()
  copy.traverse(part=>{
   if(!(part instanceof T.Mesh))return
   const m=part.material as T.MeshStandardMaterial
   if(m.name.includes('aniline')){
    m.normalScale.setScalar(.92)
    m.roughness=.54
   }
   if(/nickel|chrome/i.test(m.name))m.roughness=.15
   if(m.name.includes('Hollow ground'))m.roughness=.205
   if(url.includes('scissors') && m.metalness>.8)m.envMapIntensity=.48
  })
  return copy
 },[gltf.scene])
 return <primitive object={instance}/>
}
function Item({id,page,loading}:{id:number,page:number,loading:boolean}){
 const ref=useRef<T.Group>(null!),shadow=useRef<T.Group>(null!)
 const {t}=useLang()
 const object=useMemo(()=>model(id,t('brand')),[id])
 const url='/models/'+names[id]+'.glb'
 const smooth=useRef(new T.Vector2()),speed=useRef(1),size=useRef(0),start=useRef(0)
 useEffect(()=>()=>object.traverse(o=>{
  if(o instanceof T.Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}
 }),[object])
 useFrame(({viewport,pointer,camera},dt)=>{
  const elapsed=performance.now()/1000,tm=reduced?0:elapsed
  const p=scene.progress,m=viewport.width/viewport.height<=.94||window.innerWidth<=760
  const phase=Math.max(0,p-1)
  const index=page===0?Math.round(phase):page===1?scene.tool:page===2?1:page===5?2:page===6?6:-1
  const goal=loading?+(id===2):page===2&&id===5?1:+(index===id)
  size.current=reduced?goal:T.MathUtils.damp(size.current,goal,9,Math.min(.08,dt))
  const group=ref.current
  shadow.current.visible=group.visible=size.current>.003
  if(!group.visible)return
  if(!start.current)start.current=elapsed
  smooth.current.lerp(pointer,1-Math.exp(-5*dt))
  const k=size.current,dx=reduced?0:smooth.current.x,dy=reduced?0:smooth.current.y
  const w=viewport.width,h=viewport.height
  const scale=loading?.26:page===2?.35:page===5?(m?.34:.53):page===1&&m?Math.min(.88,.039*h/Math.min(w*.134,h*.078)):1
  const zoom=!loading&&page===0&&!reduced?Math.max(0,1-Math.abs(p-1)*1.7):0
  const x=loading?0:page===2?(id===5?-.43:.43):m?0:page===5?.31:page===1?.296:.216
  const y=loading?.06:page===1&&m?.25:page===5&&m?.31:m?-.208:-.033
  group.position.set(w*x-zoom*w*.085,h*y+Math.sin(tm*1.24)*.098+dy*.13,zoom*1.8-(1-k)*3)
  const unit=Math.min(w*(m?.134:page===1?(id===0||id===1?.059:.076):.079),h*(m?.078:.136))
  const radius=unit*scale*k*(id===0?.985:id===1?.845:id===3?.86:1)
  group.scale.setScalar(radius)
  shadow.current.position.set(w*x-zoom*w*.085,h*y-radius*(id===3?2.54:id===0?1.94:2.79),0)
  shadow.current.scale.set(radius*(id===4?2.4:4.5),radius*(id===3?1.08:.44),1)
  if(page===2||loading||k<.78)shadow.current.visible=false
  group.rotation.set((id===3?.34:id===2?-.03:id===4?.075:-.12)+dy*.15+Math.sin(tm*.7)*.1,(id===3?.66+Math.sin(tm*.48)*.33:id===4?-.43+Math.cos(tm*.72)*.16:id===1?-.16+Math.sin(tm*.67)*.24:Math.cos(tm*.75)*.29)+dx*(id===3?.19:.35),(id===1?-.16:id===4?.185:id===5?-.4:id===0?.03:0)+(1-k)*1.3+Math.sin(tm*.65)*.048)
  if(!reduced){camera.position.x=dx*.19;camera.position.y=dy*.13;camera.lookAt(0,0,0)}
  const hinge=group.getObjectByName('hinge')
  if(hinge&&id===0){
   const f=reduced?1:Math.min(1,(elapsed-start.current)/1.55)
   const open=1-Math.pow(1-f,3)*Math.cos(f*4.9)
   hinge.rotation.z=.113-open*(1.013+.05*Math.sin(tm*1.66)+dx*.11+.17*zoom)
  }
  const cutter=group.getObjectByName('cutter'),lid=group.getObjectByName('lid')
  if(cutter)cutter.position.x=.036*Math.sin(tm*28)
  if(lid){lid.position.y=-.43+.48*(1-Math.cos(tm*1.6));lid.rotation.y=tm*.75;lid.rotation.z=.1*Math.sin(tm*1.6)}
  const lever=group.getObjectByName('lever')
  if(lever)lever.rotation.x=.04+.19*Math.sin(tm*1.3)
  for(const side of ['left','right','leftThin','rightThin']){
   const arm=group.getObjectByName(side)
   if(arm)arm.rotation.z=(side.startsWith('left')?1:-1)*(.076+.069*Math.sin((reduced?0:p*12)+tm*2.5+dx+(side.endsWith('Thin')?1.6:0)))
  }
  const spin=group.getObjectByName('spin')
  speed.current=T.MathUtils.damp(speed.current,1.2+scene.speed*4+Math.abs(dx),4,dt)
  if(spin&&!reduced)spin.rotation.y+=dt*speed.current
 })
 return <><group ref={shadow} visible={false}><Shadow color="#1c202c" opacity={id===3?.33:.19} scale={1} rotation-x={0} depthWrite={false}/></group><group ref={ref} visible={false}>{__ASSETS__.includes(url)?<Suspense fallback={<primitive object={object}/>}><Imported url={url}/></Suspense>:<primitive object={object}/>}</group></>
}
function Dust(){
 const burst=useRef<T.Group>(null!)
 useFrame(()=>{const n=(performance.now()-scene.burst)/1250;burst.current.visible=!!scene.burst&&n<1;burst.current.scale.setScalar(n*4)})
 return <><group ref={burst}><Sparkles count={95} size={6} scale={4} color="#ed173d" speed={3}/></group></>
}
export default function Stage({page,loading,ready}:{page:number,loading:boolean,ready:()=>void}){
 const [active,set]=useState(true)
 const small=matchMedia('(max-width:760px)').matches
 useEffect(()=>{
  function tick(){set(!document.hidden&&(loading||([0,1,2,5,6].includes(page)&&(page!==0||window.scrollY<innerHeight*5))))}
  tick();document.addEventListener('visibilitychange',tick);window.addEventListener('scroll',tick)
  return ()=>{document.removeEventListener('visibilitychange',tick);window.removeEventListener('scroll',tick)}
 },[page,loading])
 return <div className="stage" style={{opacity:+active}}><Canvas frameloop={active?'always':'never'} dpr={[1,small?1.25:1.65]} camera={{position:[0,0,10],fov:40}} eventSource={document.body} eventPrefix="client" gl={{alpha:true,antialias:true}} onCreated={ready}>
 <Environment files="/models/studio.hdr" environmentIntensity={.73}/>
 <directionalLight position={[-6,7,3]} intensity={1.17} color="#fff6ec"/>
 <directionalLight position={[4,2,-4]} intensity={1.68} color="#d1e0ff"/>
 <directionalLight position={[1,-2,4]} intensity={.29} color="#fff7ef"/>
 {[0,1,2,3,4,5,6].map(id=><Item key={id} {...{id,page,loading}}/>)}
 {!reduced&&<Dust/>}

 {!small&&!reduced&&<EffectComposer multisampling={2}><DepthOfField focusDistance={.0099} focalLength={.019} bokehScale={1.3}/><Bloom intensity={.34} luminanceThreshold={1.2} mipmapBlur/><Noise opacity={.009}/><Vignette darkness={.05}/></EffectComposer>}
 </Canvas></div>
}





