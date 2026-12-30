import * as T from 'three'

// Nested, pitched hoops carry the aperture between the different rooms.
export function makeBackdrop(scene){
 const count=26
 const rings=new T.InstancedMesh(new T.TorusGeometry(1,.018,8,88),new T.MeshStandardMaterial({roughness:.43}),count)
 const rotor=new T.Object3D(),color=new T.Color()
 const swatches=[0xffffff,0xfff2db,0x80baff,0xb6acf9,0xffb778,0x75c9b6,0xffffff].map(n=>new T.Color(n))
 rings.frustumCulled=false
 scene.add(rings)
 return (at,t,transfer,anchor,a,portrait)=>{
  const phase=Math.min(5,Math.floor(at)),f=at-phase
  const gate=Math.min(1,at*1.7,(6-at)*1.7)
  rings.visible=gate>.01
  if(!rings.visible)return
  const scale=a*(portrait?1.01:1.15)
  rings.position.set(anchor.x,anchor.y-.45*a,-7*a)
  rings.scale.setScalar(scale)
  const rotation=.1*Math.sin(.4*t)+at*.87
  for(let i=0;i<count;i++){
   const u=i/(count-1)
   const radius=1.86+1.24*u+transfer*1.6+6*(1-gate)
   rotor.position.set(.33*Math.cos(u*4+rotation),.29*Math.sin(u*4+rotation),-u*1.8)
   rotor.rotation.set(.26*Math.sin(at*2.2+u*3),.46*Math.cos(at*1.63+u*2),rotation+u*.88)
   rotor.scale.set(radius,radius*(.95+.13*Math.sin(u*4+at)),radius)
   rotor.updateMatrix()
   rings.setMatrixAt(i,rotor.matrix)
   color.copy(swatches[phase]).lerp(swatches[phase+1],f).multiplyScalar(.84+u*.24)
   rings.setColorAt(i,color)
  }
  rings.instanceMatrix.needsUpdate=true
  rings.instanceColor.needsUpdate=true
 }
}
