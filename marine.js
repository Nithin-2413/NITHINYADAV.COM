import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {rand,mesh,V,PI,sin,cos,min,max,smooth,blend} from './backdrop'
const tau=PI*2
const paint=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.58,...props})
const unit=new T.SphereGeometry(1,28,18)
function part(parent,mat,x,y,z,a,b,c){
 const obj=mesh(parent,unit,mat,x,y,z)
 obj.scale.set(a,b,c);return obj
}
function group(parent,x=0,y=0,z=0){
 const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
}
function pattern(shell){
 const cvs=document.createElement('canvas');cvs.width=1024;cvs.height=768
 const ctx=cvs.getContext('2d')
 ctx.fillStyle=shell?'#bd9256':'#d8c698';ctx.fillRect(0,0,1024,768)
 const sx=shell?163:72,sy=shell?178:80
 for(let j=-1;j<8;j++)for(let i=-1;i<17;i++){
  const x=i*sx+(j%2)*sx*.5+24,y=j*sy*.75
  ctx.save();ctx.translate(x,y)
  ctx.beginPath()
  for(let k=0;k<6;k++){
   const a=tau*k/6
   ctx.lineTo(sin(a)*sx*(shell?.565:.491),cos(a)*sy*(shell?.49:.429))
  }
  ctx.clip()
  let grad=ctx.createRadialGradient(-8,-8,2,0,0,sx*.54)
  grad.addColorStop(0,shell?'#987238':'#796844')
  grad.addColorStop(1,shell?'#3c3320':'#302f1a')
  ctx.fillStyle=grad;ctx.fillRect(-sx,-sy,2*sx,2*sy)
  for(let k=0;k<(shell?250:10);k++){
   ctx.beginPath()
   const a=rand()*tau,r=rand()*sx*.56
   ctx.moveTo(3,5);ctx.lineTo(cos(a)*r,sin(a)*r)
   ctx.strokeStyle=rand()>.5?'#edaf562b':'#291e133d';ctx.lineWidth=rand()*3;ctx.stroke()
  }
  ctx.restore()
 }
 const texture=new T.CanvasTexture(cvs)
 texture.wrapS=texture.wrapT=T.RepeatWrapping; texture.colorSpace=T.SRGBColorSpace
 return paint(0xffffff,{map:texture,bumpMap:texture,bumpScale:.027})
}
function turtle(skin,shell){
 const root=new T.Group(),cream=paint(0xede3bf),border=paint(0xa79661)
 const rim=part(root,border,0,0,0,1.49,.246,1.086)
 const carapace=part(root,shell,0,.075,0,1.48,.546,1.069)
 const geo=carapace.geometry=unit.clone(),p=geo.attributes.position
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),z=p.getZ(j)
  p.setZ(j,z*(1+x*.13))
  geo.attributes.uv.setXY(j,.5+x*.5,.5+z*.5)
 }
 part(root,cream,0,-.122,0,1.34,.292,.971)
 const neck=group(root,1.12,-.074,0)
 part(neck,cream,.287,.023,0,.674,.29,.35)
 part(neck,skin,.72,.128,0,.53,.41,.425)
 part(neck,cream,.842,-.041,0,.406,.254,.361)
 part(neck,border,1.087,.064,0,.213,.167,.236)
 const eye=paint(0x0c1013,{roughness:.12}),amber=paint(0xc6974f)
 const fins=[]
 for(const side of [-1,1]){
  part(neck,amber,.922,.175,side*.344,.132,.138,.07)
  part(neck,eye,.94,.188,side*.37,.111,.108,.066)
  part(neck,cream,.962,.229,side*.434,.026,.026,.013)
  part(neck,eye,1.266,.115,side*.104,.022,.024,.021)
  const mouth=new T.CatmullRomCurve3([new V(.804,-.064,side*.35),new V(1.1,-.044,side*.198),new V(1.285,-.009,0)])
  mesh(neck,new T.TubeGeometry(mouth,12,.011,5),eye)
  for(let j=0;j<13;j++){
   const a=(j-6)*.192
   const scale=part(root,shell,1.42*sin(a),.047,side*1.032*cos(a),.16,.099,.12)
   scale.rotation.y=side*a;scale.rotation.z=.09
  }
  const muscle=group(root,.84,-.05,side*.73),wing=group(muscle)
  const flap=new T.SphereGeometry(1,28,24)
  const v=flap.attributes.position
  for(let j=0;j<v.count;j++){
   const u=(v.getY(j)+1)*.5
   v.setXYZ(j,-1.15*u*u+v.getX(j)*(.45-.12*u),v.getZ(j)*(.164-.075*u)+.19*sin(PI*u),side*u*2.29)
  }
  flap.computeVertexNormals()
  const m=mesh(wing,flap,skin)
  const rear=group(root,-.99,-.079,side*.536)
  part(rear,skin,-.4,.02,side*.373,.598,.105,.293).rotation.y=.75*side
  fins.push({side,muscle,wing,rear,m,base:v.array.slice()})
 }
 // A downstroke drives the animal forward. The tip trails the shoulder,
 // then flattens to a lower-drag recovery and a long glide.
 return {root,animate(phase,look){
  const u=phase%tau
  const stroke=smooth(.0,1.39,u)-smooth(1.48,3.5,u)
  const recovery=smooth(1.3,2.1,u)-smooth(2.3,4.3,u)
  for(const {muscle,wing,side,rear,m,base} of fins){
   muscle.rotation.x=side*(-.265+stroke*1.06+.19*recovery+.067*sin(phase*1.29+side))
   muscle.rotation.y=side*(.14-stroke*.32-recovery*.49)
   wing.rotation.z=-.16+.44*recovery
   rear.rotation.x=side*(.21+.129*sin(phase-.76)+look*.25)
   const attr=m.geometry.attributes.position
   for(let i=0;i<attr.count;i++){
    const q=Math.abs(base[i*3+2])/2.29
    attr.setY(i,base[i*3+1]+q*q*(.44*stroke-.34*recovery))
   }
   attr.needsUpdate=true
  }
  neck.rotation.y=look*.46
  neck.rotation.z=.087+.096*sin(phase*.59)
  return stroke
 }}
}
function fishPaint(type){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
 const c=canvas.getContext('2d'),grad=c.createLinearGradient(0,0,0,256)
 const palette=[['#8c270a','#ff7113','#ffcf6f'],['#061334','#1674cc','#64eafd'],['#b06b15','#ffe21d','#fffd90'],['#096c8f','#6ed6e6','#defcfe']][type]
 grad.addColorStop(0,palette[0]);grad.addColorStop(.51,palette[1]);grad.addColorStop(1,palette[2])
 c.fillStyle=grad;c.fillRect(0,0,512,256)
 if(type===0){
  for(const [x,dir] of [[58,1],[249,-1],[397,1]])for(const border of [true,false]){
   c.lineWidth=border?17:1;c.strokeStyle='#17141c';c.fillStyle='#fff9ee'
   c.beginPath();c.moveTo(x-19,-10);c.bezierCurveTo(x-73*dir,89,x-15*dir,142,x-21,268)
   c.lineTo(x+23,268);c.bezierCurveTo(x+69*dir,139,x+26*dir,100,x+25,-10)
   c.closePath();if(border)c.stroke();else c.fill()
  }
 }else if(type===1){
  c.fillStyle='#10112b';c.beginPath();c.ellipse(148,109,212,62,-.23,0,tau);c.fill()
  c.fillStyle='#2273dc';c.beginPath();c.ellipse(246,111,60,31,.02,0,tau);c.fill()
 }
 for(let i=0;i<3200;i++){
  c.fillStyle=rand()>.5?'#ffffff19':'#0c061414'
  c.fillRect(512*rand(),256*rand(),2,2)
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return paint(0xffffff,{map})
}
function fish(type,mat){
 const root=new T.Group(),tail=group(root,-.48,0,0)
 const g=new T.SphereGeometry(1,22,15),p=g.attributes.position
 const height=[.334,.422,.35,.196][type]
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  g.attributes.uv.setXY(i,x*.5+.5,y*.5+.5)
  p.setXYZ(i,x*.69,y*height*(.88+.25*x),z*.174)
 }
 g.computeVertexNormals()
 mesh(root,g,mat)
 const original=p.array.slice()
 function bend(beat){
  for(let i=0;i<p.count;i++){
   const x=original[3*i]
   p.setZ(i,original[3*i+2]+.083*(.7-x)**2*sin(beat+x*2))
  }
  p.needsUpdate=true
  tail.position.z=.115*sin(beat-.96)
  tail.rotation.y=.44*sin(beat-1.45)
  for(const fin of fins)fin.rotation.y=fin.userData.side*(.47+.29*sin(beat*.56))
 }
 const fins=[]
 const dark=paint(0x141c26),rim=paint(0xffd679)
 const fin=paint([0xf45113,0xffdf1e,0xffd322,0x52aaba][type],{side:T.DoubleSide})
 const fan=new T.Shape()
 fan.moveTo(0,0);fan.bezierCurveTo(-.12,.018,-.29,.192,-.48,.214)
 fan.quadraticCurveTo(type===0?-.59:-.31,0,-.48,-.214)
 fan.quadraticCurveTo(-.21,-.134,0,0)
 const finGeo=new T.ExtrudeGeometry(fan,{depth:.021,bevelThickness:.01,bevelSize:.012,bevelSegments:1,curveSegments:6})
 mesh(tail,finGeo,fin)
 if(type===0){
  mesh(tail,finGeo,dark,0,0,-.006).scale.set(1.06,1.12,.96)
 }
 part(root,fin,-.135,height*.71,0,.31,.136,.028).rotation.z=-.052
 for(const s of [-1,1]){
  part(root,rim,.429,.054,s*.126,.065,.065,.031)
  part(root,dark,.44,.054,s*.142,.051,.051,.029)
  const finJoint=group(root,-.01,-.066,s*.177)
  part(finJoint,fin,-.107,0,0,.146,.084,.018)
  finJoint.userData.side=s
  fins.push(finJoint)
 }
 return {root,tail,bend}
}
export function marine(scene,clock,shade){
 const sea=group(scene)
 const skin=pattern(false),shell=pattern(true)
 const turtles=[turtle(skin,shell),turtle(skin,shell)]
 turtles.forEach(o=>sea.add(o.root))
 const mats=[0,1,2].map(fishPaint)
 const fishList=Array.from({length:15},(_,i)=>{
  const type=i%3,f=fish(type,mats[type]);sea.add(f.root)
  f.root.scale.setScalar(type===0?.58:.56+rand()*.35)
  return {...f,phase:rand()*6,id:i}
 })
 const school=new T.InstancedMesh(new T.SphereGeometry(1,9,6),paint(0x79dbee),108)
 school.frustumCulled=false;sea.add(school)
 const node=new T.Object3D()
 const coral=group(sea)
 const branches=[],tip=new T.CylinderGeometry(.022,.059,1,6),buds=new T.SphereGeometry(.039,7,5)
 function fork(origin,angle,len,depth){
  const dir=new V(sin(angle),cos(angle),rand()-.5).normalize()
  const dest=origin.clone().addScaledVector(dir,len)
  const m=new T.Matrix4().compose(origin.clone().lerp(dest,.5),new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir),new V(.49+depth*.32,len,.49+depth*.32))
  branches.push(tip.clone().applyMatrix4(m))
  if(depth>0){
   fork(dest,angle*.74+.24+rand()*.56,len*.71,depth-1)
   fork(dest,angle*.74-.28-rand()*.58,len*.76,depth-1)
  }else branches.push(buds.clone().translate(...dest.toArray()))
 }
 for(let j=0;j<4;j++)fork(new V(),j*.56-.84,1.1,3)
 const bush=new T.InstancedMesh(mergeGeometries(branches),paint(0xffffff),32)
 coral.add(bush)
 const reeds=new T.InstancedMesh(new T.SphereGeometry(1,7,9),paint(0xffffff),520)
 coral.add(reeds)
 let index=0
 for(let j=0;j<32;j++){
  const x=(j%2?-1:1)*(3.8+rand()*3.7),z=-9-rand()*50,y=-10+.15*z
  node.position.set(x,y-1,z);node.rotation.set(.08,rand()*1.5,.21*Math.sign(x));node.scale.setScalar(.79+rand()*.91)
  node.updateMatrix();bush.setMatrixAt(j,node.matrix);bush.setColorAt(j,new T.Color([0xff613b,0xffb13d,0xea4280,0xe784ff][j%4]))
  for(let i=0;i<16;i++){
   node.position.set(x+rand()-.5,y-.56,z+rand()-.5)
   node.rotation.set(rand()-.5,0,rand()-.5);node.scale.set(.072,.4+rand()*.89,.071)
   node.updateMatrix();reeds.setMatrixAt(index,node.matrix);reeds.setColorAt(index++,new T.Color(j%3?0x28aa8d:0xff8865))
  }
 }
 reeds.count=index
 reeds.material.onBeforeCompile=s=>{
  s.uniforms.u=clock
  s.vertexShader='uniform float u;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  transformed.x+=2.*sin(u*1.8+instanceMatrix[3].z*3.+position.y)*pow(position.y*.5+.5,2.);`)
 }
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 n;void main(){float k=pow(1.-abs(n.z),2.)+.8*smoothstep(.94,.99,dot(n,normalize(vec3(-.6,.52,.54))));gl_FragColor=vec4(.72,.97,1.,k);}`
 }),128)
 bubbles.frustumCulled=false;sea.add(bubbles)
 const dustGeo=new T.BufferGeometry(),xyz=[]
 for(let i=0;i<1800;i++)xyz.push(rand()*50-25,rand()*40-20,rand()*32-26)
 dustGeo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 const sparks=new T.Points(dustGeo,new T.PointsMaterial({map:shade,color:0x84fff9,transparent:true,depthWrite:false,size:.065,blending:T.AdditiveBlending}))
 sea.add(sparks)
 const medusae=[]
 for(let i=0;i<9;i++){
  const bell=group(sea)
  const material=new T.MeshBasicMaterial({color:i%2?0x3aefff:0xac99ff,transparent:true,opacity:.48,depthWrite:false,blending:T.AdditiveBlending})
  const cap=mesh(bell,new T.SphereGeometry(1,22,10,0,tau,0,1.63),material)
  cap.scale.y=.72
  mesh(bell,new T.TorusGeometry(.996,.023,5,38),material).rotation.x=PI/2
  for(let j=0;j<9;j++){
   const pts=Array.from({length:11},(_,k)=>new V(.66*sin(j*2.4)+.19*sin(k+j),-k*.27*(.6+rand()*.16),.6*cos(j*2.4)+.08*sin(k)))
   mesh(bell,new T.TubeGeometry(new T.CatmullRomCurve3(pts),21,.013,4),material)
  }
  medusae.push(bell)
 }
 return function move(p,t,cam){
  sea.visible=p>3.7
  sparks.visible=p>=4.08
  if(!sea.visible)return
  const deep=smooth(5.95,6.95,p)
  coral.visible=school.visible=p<6.31
  const dive=1-smooth(4.04,4.52,p)
  node.rotation.set(0,0,0)
  for(let j=0;j<128;j++){
   const u=(j*1.728+t*.143*(1+j%4*.23)+p*1.44)%1
   const d=1.65+(j*1.791%1)*8
   node.position.set(cam.position.x+(sin(j*43.7)*(.3+.7*(j*1.139%1))+.1*sin(t+j))*.53*d,cam.position.y+(u-.48)*d,cam.position.z-d)
   node.scale.setScalar((.005+.025*(j%8)/8)*d*(.36+dive*.38)*(1-deep*.95)*smooth(3.94,4.13,p)*smooth(0,.4,-node.position.y))
   node.updateMatrix();bubbles.setMatrixAt(j,node.matrix)
  }
  bubbles.instanceMatrix.needsUpdate=true
  sparks.position.set(0,cam.position.y+sin(t*.27),cam.position.z)
  sparks.rotation.z=t*.044
  sparks.material.size=.065+.094*deep;sparks.material.opacity=.6+.32*deep
  for(const [i,o] of turtles.entries()){
   const phase=t*(i?.92:1.28)+p*3.75
   const stroke=o.animate(phase,sin(.62*t+i))
   const pass=smooth(4.12,4.94,p)
   const dir=i?-1:1
   const lead=smooth(4.85,6.45,p)
   const x=i?3.3+2.7*sin(phase*.22):blend(-6.4,2.66,pass)-6.25*lead+sin(t*.47)*.71
   const depth=i?-48+sin(t*.27)*1.4:blend(-15,-21,pass)-35*lead-.32*stroke
   const height=i?-13+.47*sin(phase*.68):blend(-3.3,-9.75,pass)-4.81*lead+.31*sin(t*.67)
   const clearance=cam.position.z-depth
   o.root.position.set(x+(i?1:-1)*smooth(0,7,7-clearance)*6,height,depth)
   o.root.rotation.set(.34+.18*sin(phase*.42),i?2.81+.34*sin(t*.29):.22+1.33*smooth(5,6.16,p)+.16*sin(t*.37),.09*cos(phase*.63),'YXZ')
   o.root.scale.setScalar(i?.85:.73)
   o.root.visible=p<6.49&&clearance>0
  }
  fishList.forEach(({root,bend,phase,id})=>{
   const u=t*(.27+.022*(id%5))+phase+id
   const side=id%2?1:-1
   const clown=id%3===0
   const centerZ=-14-id*2.34
   const w=clown?1.36:4.9
   root.position.set(side*(clown?1.29:1.5)+w*sin(u)+.22*sin(3.23*u),-6.04+centerZ*.143+.66*sin(1.56*u)+.68*cos(id*4.9),centerZ+cos(u)*1.41)
   if(clown){
    root.position.y-=.76
    root.position.z-=.95
   }
   const distance=cam.position.z-root.position.z
   // Keep the closest trajectory outside the lens cone, even at the turn.
   const avoid=smooth(0,4.5,4.5-distance)
   root.position.x=blend(root.position.x,side*4.8,avoid)
   root.rotation.set(.16*cos(u),Math.atan2(1.4*sin(u),w*cos(u)),.22*cos(1.56*u),'YXZ')
   bend(t*(clown?10:7)+phase*2.3+.7*sin(3*u))
   root.visible=root.position.z<cam.position.z-.8&&root.position.z>cam.position.z-17
  })
  if(school.visible){
   for(let i=0;i<108;i++){
    const angle=t*.33+p*.73+.13*sin(i*3.27)+i*.006
    node.position.set(8*sin(angle)+2.6*cos(i*5.3),-6.4+.72*sin(i*1.72)+1.25*sin(angle*3+i*.014),-28-2.87*cos(angle)-i*.157)
    node.rotation.set(.18,Math.atan2(-.36*sin(angle),cos(angle))+.13*sin(t*7+i),.17*sin(angle+i))
    node.scale.set(.23,.063,.049);node.updateMatrix();school.setMatrixAt(i,node.matrix)
   }
   school.instanceMatrix.needsUpdate=true
  }
  medusae.forEach((m,j)=>{
   m.visible=p>5.92
   m.position.set(sin(3.82*j+1.3)*8+.76*sin(.37*t+j),-23-j*3.5+.84*sin(.59*t+j),-72-j*1.16)
   const s=.65+.38*sin(j)+.11*sin(1.84*t+j)
   m.scale.set(s,1.55-s*.6,s);m.rotation.z=.22*sin(t*.62+j)
  })
 }
}
