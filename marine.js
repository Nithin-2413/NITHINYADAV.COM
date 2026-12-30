import * as T from 'three'
import {rand,mesh,V,PI,sin,cos,smooth} from './backdrop'
const tau=PI*2
function group(parent,x=0,y=0,z=0){
 const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
}
export function marine(scene,clock,shade){
 const sea=group(scene),node=new T.Object3D()
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 n;void main(){float k=pow(1.-abs(n.z),2.)+.8*smoothstep(.94,.99,dot(n,normalize(vec3(-.6,.52,.54))));gl_FragColor=vec4(.72,.97,1.,k);}`
 }),128)
 bubbles.frustumCulled=false;sea.add(bubbles)
 const dustGeo=new T.BufferGeometry(),xyz=[]
 for(let i=0;i<1100;i++)xyz.push(rand()*50-25,rand()*40-20,rand()*32-26)
 dustGeo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 const sparks=new T.Points(dustGeo,new T.PointsMaterial({map:shade,color:0x84fff9,transparent:true,depthWrite:false,size:.065,blending:T.AdditiveBlending}))
 sea.add(sparks)
 const medusae=[]
 for(let i=0;i<9;i++){
  const bell=group(sea)
  const material=new T.MeshBasicMaterial({color:i%2?0x3aefff:0xac99ff,transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending})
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

  const dive=1-smooth(4.04,4.52,p)
  node.rotation.set(0,0,0)
  for(let j=0;j<128;j++){
   const u=(j*1.728+t*.143*(1+j%4*.23)+p*1.44)%1
   const d=1.65+(j*1.791%1)*8
   node.position.set(cam.position.x+(sin(j*43.7)*(.3+.7*(j*1.139%1))+.1*sin(t+j))*.53*d,cam.position.y+(u-.48)*d,cam.position.z-d)
   node.scale.setScalar((.005+.025*(j%8)/8)*d*(.19+dive*.5)*(1-deep*.95)*smooth(3.94,4.13,p)*smooth(0,.4,-node.position.y))
   node.updateMatrix();bubbles.setMatrixAt(j,node.matrix)
  }
  bubbles.instanceMatrix.needsUpdate=true
  sparks.position.set(0,cam.position.y+sin(t*.27),cam.position.z)
  sparks.rotation.z=t*.044
  sparks.material.size=.065+.094*deep;sparks.material.opacity=.6+.32*deep
  medusae.forEach((m,j)=>{
   m.visible=p>6.35
   m.position.set(sin(3.82*j+1.3)*8+.76*sin(.37*t+j),-23-j*3.5+.84*sin(.59*t+j),-72-j*1.16)
   const s=.65+.38*sin(j)+.11*sin(1.84*t+j)
   m.scale.set(s,1.55-s*.6,s);m.rotation.z=.22*sin(t*.62+j)
  })
 }
}
