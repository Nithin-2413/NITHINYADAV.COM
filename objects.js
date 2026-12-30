import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const {cos,sin,PI}=Math
const smooth=T.MathUtils.smoothstep
export function makeScenes(scene,red,pearl,ink){
 const blue=new T.MeshStandardMaterial({color:0x2452fc}),brass=new T.MeshStandardMaterial({color:0xf9ce85,metalness:.3,roughness:.35})
 function item(parent,geo,mat,x=0,y=0,z=0){
  const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const chapters=Array.from({length:4},()=>{const g=new T.Group();scene.add(g);return g})
 const [design,agents,machine,thread]=chapters
 const tile=new RoundedBoxGeometry(2.52,3.3,.14,3,.16)
 const bar=new RoundedBoxGeometry(1.68,.093,.048,2,.024)
 const chip=new RoundedBoxGeometry(1.93,1.28,.058,3,.065)
 const dot=new T.SphereGeometry(.09,18,12)
 const sheets=[ink,pearl,blue].map((mat,j)=>{
  const panel=item(design,tile,mat)
  const text=j===1?ink:pearl
  for(let i=0;i<3;i++)item(panel,dot,i===0?red:text,-.91+i*.21,1.34,.083).scale.setScalar(.69)
  item(panel,chip,j===1?blue:pearl,0,.39,.08)
  if(j===0)item(panel,new T.TorusGeometry(.344,.121,10,44),red,0,.39,.21).rotation.x=.41
  if(j===1)item(panel,new T.TorusKnotGeometry(.286,.078,84,9),pearl,0,.4,.25)
  if(j===2)for(let k=0;k<5;k++)item(panel,dot,ink,-.61+k*.3,.38,.14).scale.set(1.1,1+4*sin(k*.785),1.1)
  item(panel,bar,text,-.08,-.6,.081)
  item(panel,bar,text,-.43,-.87,.081).scale.x=.61
  item(panel,bar,j===1?blue:red,-.61,-1.29,.08).scale.set(.38,2.88,1)
  return panel
 })
 const answer=item(agents,new RoundedBoxGeometry(2.8,1.34,.38,5,.188),pearl)
 const dots=[-1,0,1].map(j=>item(answer,dot,ink,.52*j,0,.2))
 item(answer,new T.ConeGeometry(.31,.44,3),pearl,-.82,-.77).rotation.z=PI
 const exclaim=item(agents,new T.TorusGeometry(.62,.079,8,48),red)
 item(exclaim,bar,red,0,.12).scale.set(.26,1.65,1)
 exclaim.children[0].rotation.z=PI/2
 item(exclaim,dot,red,0,-.3)
 // One extruded outline per gear, including hub and machined openings.
 function gear(parent,mat){
  const s=new T.Shape()
  for(let k=0;k<=16*4;k++){
   const a=2*PI*k/64,r=k%4<2?1.17:1
   if(!k)s.moveTo(r,0);else s.lineTo(r*cos(a),r*sin(a))
  }
  s.closePath()
  for(let j=0;j<9;j++){
   const hole=new T.Path(),a=j*PI/4
   hole.absarc(j?.67*cos(a):0,j?.67*sin(a):0,j?.154:.29,0,2*PI,false)
   s.holes.push(hole)
  }
  const m=item(parent,new T.ExtrudeGeometry(s,{depth:.28,bevelThickness:.04,bevelSize:.027,bevelSegments:2,curveSegments:8}),mat)
  item(m,new T.TorusGeometry(.337,.055,8,36),brass,0,0,.33)
  return m
 }
 const gears=[brass,pearl,red,ink,brass].map(m=>gear(machine,m))
 const loop=new T.CatmullRomCurve3(Array.from({length:55},()=>new T.Vector3()))
 function setKnot(f){
  loop.points.forEach((p,j)=>{
   const u=j/54,v=u*2*PI
   const x=sin(v)+2*sin(2*v),y=cos(v)-2*cos(2*v)
   p.set(x*1.92*(1-f)+(u-.5)*8*f,y*1.74*(1-f)+f*.28*cos(u*2*PI),-sin(3*v)*2.9*(1-f))
  })
 }
 setKnot(0)
 const rope=item(thread,new T.TubeGeometry(loop,156,.25,12),red)
 const ends=[item(thread,dot,ink),item(thread,dot,ink)]
 let last=-1
 return (at,t,actions)=>{
  const [layout,agent,connect,unwind]=actions
  chapters.forEach((g,i)=>{
   const distance=at-i-2
   g.visible=Math.abs(distance)<.77
   if(!g.visible)return
   const move=smooth(Math.abs(distance),.19,.77)
   g.rotation.y=distance*1.75
   g.position.z=-move*13
   g.position.y=-3.5+move*19*Math.sign(distance)
   g.scale.setScalar(1-move*.98)
  })
  if(design.visible)sheets.forEach((panel,j)=>{
   const u=j-1,loose=1-layout
   const a=u*.96+.34*sin(t*.52)+3*(at-2)
   panel.position.set(4.5*sin(a)*loose+layout*u*2.77,-1.16+loose*1.73*sin(t*.52+j*1.8)+layout*(-1.04),loose*4.47*cos(a)+layout*3.8)
   panel.rotation.set(.06+.12*loose*cos(a),a*.83*loose-.26,-u*loose*.2)
  })
  if(agents.visible){
   answer.position.set(-1.0-agent*.64,.88+.13*sin(t*1.1),3.66)
   answer.rotation.y=.2
   dots.forEach((o,j)=>o.scale.setScalar(1.45+.56*sin(t*5-j*1.1)*(1-agent)))
   exclaim.position.set(.88,1.17,3.58)
   exclaim.scale.setScalar(Math.max(.01,agent))
  }
  if(machine.visible)gears.forEach((g,i)=>{
   const loose=1-connect
   const a=-PI*.5+i*PI*.25+.52*loose
   const outer=i===0||i===4
   g.position.set(4.9*sin(a),outer?1.69:-3.83+.86*cos(a)+loose*sin(i*3.5),outer?-3.25:4.54*cos(a))
   if(outer){g.position.x*=.81;g.position.y+=(i===0?1.06:-.87)}
   g.scale.setScalar(outer?2.73:1.54)
   g.rotation.set(.29*loose,.56*a,(i%2?1:-1)*(.08*t+connect*2.5+at*2.1))
  })
  if(thread.visible){
   thread.rotation.z=.37*(at-5)+sin(t*.53)*.085
   thread.position.y+=-1.55+unwind*1.26
   thread.position.z+=3.63
   thread.scale.multiplyScalar(.79)
   if(Math.abs(last-unwind)>.004){
    setKnot(unwind)
    rope.geometry.dispose()
    rope.geometry=new T.TubeGeometry(loop,156,.25,12)
    last=unwind
   }
   ends.forEach((m,i)=>{m.position.copy(loop.points[54*i]);m.scale.setScalar(4.25)})
  }
 }
}
