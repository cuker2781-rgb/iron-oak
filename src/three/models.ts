import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

function texture(kind:string){
 const c=document.createElement('canvas')
 c.width=1024;c.height=256
 const g=c.getContext('2d')!
 if(kind==='steel'){
  const gradient=g.createLinearGradient(0,0,850,230)
  ;['#aaa9a6','#f7f3e8','#a6a5a1','#656565','#dededb','#fff','#787a7e','#f7f7f7'].forEach((v,i)=>gradient.addColorStop(i/7,v))
  g.fillStyle=gradient;g.fillRect(0,0,1024,256)
  for(let i=0;i<500;i++){g.fillStyle='rgba(255,255,255,.045)';g.fillRect(0,Math.random()*256,1024,Math.random()*1.5)}
 }else if(kind==='pole'){
  for(let i=0;i<1024;i++){
   g.fillStyle=['#882424','#fff5d6','#cf8d32','#fff5d6'][Math.floor(i/128)%4]
   g.fillRect(i,0,1,256)
  }
 }else if(kind==='oak'){
  for(let y=0;y<300;y++){
   const a=22+Math.random()*65
   g.strokeStyle='rgb('+a+','+a*.49+','+a*.25+')'
   g.beginPath()
   for(let x=0;x<=1024;x+=4)g.lineTo(x,y-20+9*Math.sin(x*.009+y*.02)+3*Math.cos(x*.02+y*.04)+Math.random())
   g.stroke()
  }
 }else{
  g.fillStyle='#23170e';g.textAlign='center';g.font='bold 92px Georgia';g.fillText(kind,512,164)
 }
 const map=new T.CanvasTexture(c)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
 return map
}
export function model(id:number,brand:string){
 const root=new T.Group()
 const metal=(color:string,metalness=1,roughness=.22)=>new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat:.5})
 const steel=metal('#e7e4dc'),gold=metal('#ecb557'),black=metal('#241c18',.35,.34)
 const add=(p:T.Group,geo:T.BufferGeometry,m:T.Material,x=0,y=0,z=0)=>{
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o
 }
 const box=(p:T.Group,m:T.Material,w:number,h:number,d:number,x=0,y=0,z=0,r=.06)=>add(p,new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z)
 function disc(p:T.Group,x:number,y:number,z:number,r:number,m=gold){
  add(p,new T.CylinderGeometry(r,r,.055,40),m,x,y,z).rotation.x=Math.PI/2
 }
 function profile(p:T.Group,pts:number[][],depth:number,m:T.Material,z=0){
  const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
  return add(p,new T.ExtrudeGeometry(shape,{depth,bevelSegments:4,bevelSize:.026,bevelThickness:.023}),m,0,0,z-depth/2)
 }
 if(id===0||id===6){
  const h=new T.Group();root.add(h);h.position.set(2.14,-.85,0)
  const oak=metal('#fff9ed',.12,.33);oak.map=texture('oak')
  const grip=[[.16,.04],[.1,.18],[-.09,.23],[-1.9,.14],[-3.7,.17],[-4.7,.29],[-4.96,.23],[-5.04,.07],[-4.97,-.12],[-4.75,-.23],[-3.4,-.34],[-2.3,-.35],[-1.2,-.29],[0,-.18],[.13,-.11]]
  const handle=new T.Group();h.add(handle);handle.rotation.z=.145
  for(const s of [-1,1]){
   profile(handle,grip,.043,gold,.122*s)
   profile(handle,grip,.098,oak,.21*s)
   for(const x of [0,-2.7,-4.75]){
    disc(handle,x,0,.29*s,x===0?.155:.086)
    disc(handle,x,0,.32*s,x===0?.09:.038,steel)
   }
  }
  const blade=new T.Group();blade.name='hinge';h.add(blade)
  const satin=metal('#ffffff',.94,.19)
  satin.map=texture('steel');satin.map.repeat.set(.18,1);satin.map.offset.set(.88,.5)
  profile(blade,[[.86,.29],[.69,.11],[.08,-.12],[-.8,-.14],[-1,-.27],[-1.04,-.48],[-4.41,-.48],[-4.59,-.39],[-4.68,-.23],[-4.68,.32],[-1,.32],[-.72,.14],[.12,.13],[.55,.21],[.82,.39]],.078,satin)
  box(blade,steel,3.66,.09,.145,-2.83,.31)
  const edge=box(blade,metal('#ffffff',.83,.13),3.49,.16,.025,-2.79,-.399,.056,.01);edge.rotation.x=-.32
  add(blade,new T.PlaneGeometry(1.17,.29),new T.MeshBasicMaterial({map:texture(brand),transparent:true}),-1.85,.039,.065)
  for(let j=0;j<15;j++)box(blade,black,.012,.062,.014,-.3-j*.036,.11,.064)
  if(id===6){blade.position.set(-.6,1.3,0);blade.rotation.z=-.32}
 }else if(id===1){
  for(const s of [-1,1]){
   const arm=new T.Group();root.add(arm);arm.name=s===1?'left':'right';arm.position.z=.061*s
   profile(arm,[[0,2.72],[.25*s,.55],[.18*s,-.14],[.41*s,-1.44],[.25*s,-1.56],[-.09*s,0]],.05,steel)
   add(arm,new T.TorusGeometry(.48,.104,12,48),gold,.51*s,-1.93)
  }
  disc(root,0,0,.17,.18)
 }else if(id===2){
  const stripes=metal('#ffffff',.12,.26);stripes.map=texture('pole');stripes.map.matrixAutoUpdate=false
  stripes.map.matrix.set(1,2,0,0,1,0,0,0,1)
  add(root,new T.CylinderGeometry(.68,.68,3.2,64),stripes).name='spin'
  for(const s of [-1,1]){
   for(const [y,r,d] of [[1.63,.79,.2],[1.8,.69,.11],[1.94,.54,.18],[2.09,.33,.14]])add(root,new T.CylinderGeometry(r,r,d,48),gold,0,y*s)
  }
  const bulb=metal('#ffe2a1',.2);bulb.emissive.set('#ffaf45');bulb.emissiveIntensity=2
  add(root,new T.SphereGeometry(.39,32,20),bulb,0,2.39)
 }else if(id===3){
  const leather=metal('#4b211b',.04,.48)
  add(root,new T.CylinderGeometry(1.1,1.3,.2,48),steel,0,-2)
  add(root,new T.CylinderGeometry(.31,.4,1.6,32),gold,0,-1.24)
  box(root,steel,2.8,.25,2.45,0,-.59)
  box(root,leather,2.7,.49,2.4,0,-.28,0,.2)
  box(root,leather,2.61,2.1,.46,0,.88,-1,.2).rotation.x=-.16
  box(root,gold,.24,.65,.16,0,2,-1.18)
  box(root,leather,1.42,.61,.48,0,2.33,-1.18,.2)
  for(let i=-3;i<=3;i++)box(root,leather,.34,1.7,.18,i*.34,.88,-.78,.09).rotation.x=-.16
  for(const s of [-1,1]){
   for(const z of [-.8,.8])box(root,gold,.15,1.17,.16,s*1.45,.04,z)
   box(root,black,.39,.28,2.24,s*1.45,.68)
   box(root,steel,.12,1,.14,s*.85,-.97,1.51).rotation.x=-.6
  }
  box(root,black,2,.15,.81,0,-1.4,2)
 }else if(id===4){
  box(root,black,1.43,4,.94,0,0,0,.44)
  box(root,gold,1.31,3.48,.54,0,.21,.29,.26)
  box(root,steel,1.9,.65,.41,0,1.92)
  for(let i=-12;i<=12;i++)box(root,steel,.052,.41,.13,i*.075,2.32)
  disc(root,0,.5,.58,.34,black);disc(root,0,.5,.62,.21)
 }else{
  box(root,gold,.28,4.6,.18,-.83)
  for(let i=0;i<36;i++)box(root,gold,1.13,.058,.1,-.24,2.23-i*.093)
  add(root,new T.CylinderGeometry(1,1,1,48),black,.94,-1)
  add(root,new T.CylinderGeometry(1.05,1.05,.21,48),gold,.94,-.41)
 }
 return root
}
