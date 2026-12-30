import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export function makeScenes(scene,coral,white,dark){
 const stage=new T.Group()
 scene.add(stage)
 const panels=new T.Group(),request=new T.Group(),system=new T.Group()
 stage.add(panels,request,system)
 function item(parent,geo,mat,x=0,y=0,z=0){
  const obj=new T.Mesh(geo,mat)
  obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const ball=new T.SphereGeometry(.11,18,14)
 const plate=new RoundedBoxGeometry(1.14,.82,.12,3,.084)
 const bar=new RoundedBoxGeometry(.6,.057,.06,2,.025)
 const tiles=[-1,0,1].map((i,j)=>{
  const tile=item(panels,plate,i?white:dark)
  item(tile,ball,coral,-.32,.18,.06)
  for(let k=0;k<2;k++)item(tile,bar,i?dark:white,-.07,-.06-k*.135,.071).scale.x=k?.68:1.27
  return tile
 })
 const bubble=item(request,new RoundedBoxGeometry(1.72,.82,.25,4,.12),dark)
 const points=[-1,0,1].map(i=>item(bubble,ball,white,.34*i,0,.15))
 item(bubble,new T.ConeGeometry(.19,.29,3),dark,-.39,-.48).rotation.z=Math.PI
 const signal=item(request,new T.TorusGeometry(.44,.052,8,42),coral)
 item(signal,new RoundedBoxGeometry(.107,.384,.1,2,.045),coral,0,.091)
 item(signal,ball,coral,0,-.22).scale.setScalar(.54)
 const nodes=[]
 for(let i=0;i<3;i++){
  const group=new T.Group()
  system.add(group);nodes.push(group)
  const c=i===1?dark:white
  item(group,new T.TorusGeometry(.456,.142,12,42),c)
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   item(group,new RoundedBoxGeometry(.22,.206,.17,2,.03),c,.58*Math.cos(a),.58*Math.sin(a)).rotation.z=a
  }
  item(group,ball,coral).scale.setScalar(1.44)
 }
 const cable=item(system,new T.CylinderGeometry(.028,.028,3.2,10),coral)
 cable.rotation.z=Math.PI/2
 // Same topology at every progress value so reverse travel is seamless.
 const curve=new T.CatmullRomCurve3(Array.from({length:49},()=>new T.Vector3()))
 function setKnot(f){
  curve.points.forEach((p,j)=>{
   const u=j/48,v=u*Math.PI*2
   const x=Math.sin(v)+2*Math.sin(2*v)
   const y=Math.cos(v)-2*Math.cos(2*v)
   p.set(x*.47*(1-f)+(u-.5)*3.3*f,y*.285*(1-f),-Math.sin(3*v)*.4*(1-f))
  })
 }
 setKnot(0)
 const knot=item(stage,new T.TubeGeometry(curve,100,.075,8),coral,0,1.55,0)
 const ends=[item(stage,ball,dark),item(stage,ball,dark)]
 let last=-1
 const sat=x=>Math.min(1,Math.max(0,x))
 return (at,t,actions,root,a)=>{
  stage.position.copy(root.position);stage.position.z=a*.66;stage.scale.setScalar(a)
  for(const [i,g] of [panels,request,system].entries()){
   const f=sat(1.3-Math.abs(at-i-2)*2.5)
   g.visible=f>.001
   g.scale.setScalar(f)
   g.rotation.y=(1-f)*1.5
  }
  const [layout,agent,connect,unwind]=actions
  const knotSize=sat(1.3-Math.abs(at-5)*2.5)
  knot.visible=knotSize>0
  knot.scale.setScalar(knotSize)
  if(knot.visible&&Math.abs(last-unwind)>.003){
   setKnot(unwind)
   const next=new T.TubeGeometry(curve,100,.075,8)
   knot.geometry.dispose()
   knot.geometry=next
   last=unwind
  }
  ends.forEach((dot,i)=>{
   dot.visible=knot.visible
   dot.position.copy(curve.points[i*48]).multiplyScalar(knotSize).add(knot.position)
   dot.scale.setScalar(knotSize)
  })
  tiles.forEach((tile,j)=>{
   const u=j-1,loose=1-layout
   tile.position.set(u*(1.23+.45*loose),1.56-(u*u*.78+.08*Math.sin(t+j))*loose,j*.15)
   tile.rotation.set(.14*loose,-u*.4*loose,(j===1?-.18:u*.38)*loose)
  })
  bubble.position.set(-agent*.72,1.52,0)
  points.forEach((dot,j)=>dot.scale.setScalar(1+.3*Math.sin(4*t-j*1.1)*(1-agent)))
  signal.position.set(.96,1.51,0)
  signal.scale.setScalar(agent);signal.visible=agent>.001
  nodes.forEach((group,j)=>{
   const u=j-1
   group.position.set(u*(1.65-connect*.36),1.59-u*u*.9*(1-connect),0)
   group.rotation.z=(u?1:-1)*(connect*1.4+t*.32)
   group.rotation.y=u*.48*(1-connect)
  })
  cable.scale.y=connect*.8
  cable.position.y=1.59
 }
}
