import * as T from 'three'
const {PI,sin,cos}=Math
const tau=PI*2
export function makeBackdrop(scene){
 const stage=new T.Group()
 scene.add(stage)
 const texture=document.createElement('canvas');texture.width=texture.height=128
 const ctx=texture.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#ffffffff');g.addColorStop(.38,'#ffffffbb');g.addColorStop(1,'#ffffff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(texture)
 const ground=new T.Group();stage.add(ground)
 for(const [x,z,w,d,opacity] of [[.65,.15,4.7,2.4,.46],[-.94,.16,2.8,2.1,.63],[.94,.16,2.8,2.1,.63]]){
  const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0x152303,opacity}))
  m.rotation.x=-PI/2;m.position.set(x,-9.688,z)
  ground.add(m)
 }
 // The flight passes through different depths of a circular paper installation.
 const rails=new T.Group();scene.add(rails)
 const strip=new T.BoxGeometry(.19,.54,3.1)
 const material=new T.MeshStandardMaterial({roughness:.36})
 const arch=new T.InstancedMesh(strip,material,132)
 rails.add(arch);arch.frustumCulled=false
 const pivot=new T.Object3D(),color=new T.Color()
 for(let j=0;j<132;j++){
  const a=j/132*tau
  pivot.position.set(6*cos(a),6*sin(a),sin(3*a)*.62)
  pivot.rotation.set(a*.5,0,a,'ZXY')
  pivot.updateMatrix()
  arch.setMatrixAt(j,pivot.matrix)
  arch.setColorAt(j,color.setHSL(.583+.046*sin(4*a),.68,.76+.11*cos(a)))
 }
 const dust=new T.BufferGeometry(),stars=[]
 for(let i=0;i<640;i++){
  const a=i*2.39995,r=5+(i%31)
  stars.push(r*sin(a),r*cos(a)-3,Math.sin(i*1.378)*18)
 }
 dust.setAttribute('position',new T.Float32BufferAttribute(stars,3))
 const sparks=new T.Points(dust,new T.PointsMaterial({size:.15,map,opacity:.95,transparent:true,depthWrite:false}))
 scene.add(sparks)
 const planet=new T.Group()
 scene.add(planet)
 const paths=[]
 for(let i=0;i<4;i++){
  const orbit=new T.Group()
  const mat=new T.MeshBasicMaterial({color:0xbad1ff,transparent:true,opacity:.65})
  const ring=new T.Mesh(new T.TorusGeometry(5+i*.26,.008,5,140),mat)
  orbit.add(ring)
  const satellite=new T.Mesh(new T.SphereGeometry(.138,20,16),new T.MeshBasicMaterial({color:i%2?0xffffff:0xff6640}))
  orbit.add(satellite)
  orbit.rotation.set(.45+i*.72,.23+i*.42,.5*i)
  paths.push(satellite);planet.add(orbit)
 }
 planet.position.y=-3.3
 return (at,t,trans)=>{
  const range=(x,w)=>1-T.MathUtils.smoothstep(Math.abs(at-x),w*.58,w)
  ground.visible=Math.abs(at-1)<.28||at>5.82
  ground.children.forEach((m,i)=>m.material.opacity=(i?.6:.47)*(range(1,.28)+range(6,.16)))
  sparks.visible=at>1.26&&at<5.87
  sparks.material.opacity=Math.min(1,range(3,1.1)+trans*.82)
  sparks.rotation.set(.051*t+at,at*1.2,.3*t*.1)
  rails.visible=at>1.16&&at<2.84
  if(rails.visible){
   rails.position.set(0,-3.75,-1.6)
   rails.rotation.set(sin(at*3.1)*.41,.51*cos(at*3.77),at*2+t*.035)
   rails.scale.setScalar(1+5*(1-range(2,.84)))
  }
  planet.visible=at>2.33&&at<3.73
  if(planet.visible){
   planet.rotation.y=at*2.2+t*.18
   paths.forEach((obj,i)=>{
    const a=t*(i%2?.46:-.37)+3*i+at*7
    obj.position.set((5+.26*i)*cos(a),(5+.26*i)*sin(a),0)
   })
   planet.scale.setScalar(1+4*(1-range(3,.67)))
  }
 }
}
