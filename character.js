import * as T from 'three'
export function character(){
 const group=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group()
  g.position.set(x,y,z);parent?.add(g);return g
 }
 const root=group(),head=group(root),body=group(root)
 const vinyl=new T.MeshStandardMaterial({color:0xf8f9ff,roughness:.48})
 const soft=new T.MeshStandardMaterial({color:0xd8dbe6,roughness:.65})
 const black=new T.MeshStandardMaterial({color:0x010102,roughness:.94,metalness:.85})
 const sphere=new T.SphereGeometry(1,32,20)
 function shape(parent,geo,mat,x,y,z,a,b,c){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(a,b,c);parent.add(m);return m
 }
 function ball(parent,x,y,z,a,b,c,mat=vinyl){
  return shape(parent,sphere,mat,x,y,z,a,b,c)
 }
 // Shape inflated panels with broad contact shading at the seams.
 function panel(parent,y,a,b,c,taper,isHead=false){
  const geo=new T.SphereGeometry(1,88,64),p=geo.attributes.position,colors=[]
  for(let j=0;j<p.count;j++){
   const h=p.getY(j),k=(1-taper*h)*(1+.045*h*h)
   p.setXYZ(j,p.getX(j)*k,h,p.getZ(j)*k)
   const occlusion=isHead?.18*Math.pow(Math.max(0,-h),6):.69*Math.exp((h-1)*20)+.22*Math.pow(Math.abs(p.getX(j)),6)
   colors.push(1-occlusion,1-occlusion,1-.93*occlusion)
  }
  geo.computeVertexNormals()
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const mat=vinyl.clone();mat.vertexColors=true
  return shape(parent,geo,mat,0,y,0,a,b,c)
 }
 panel(head,0,1,.666,.79,.058,true)
 panel(body,-3.55,2.18,2.98,1.78,.17)
 const eyes=[]
 for(const s of [-1,1]){
  const eye=ball(head,s*.457,.055,.704,.13,.127,.039,black)
  eye.rotation.y=s*.38;eyes.push(eye)
 }
 const path=new T.QuadraticBezierCurve3(new T.Vector3(-.465,.055,.706),new T.Vector3(0,.052,.885),new T.Vector3(.465,.055,.706))
 shape(head,new T.TubeGeometry(path,32,.012,8,false),black,0,0,0,1,1,1)
 const badge=group(body,.95,-1.81,1.12)
 badge.rotation.order='YXZ';badge.rotation.y=.38;badge.rotation.x=-.53
 ball(badge,0,0,0,.292,.278,.042,soft)
 ball(badge,0,0,.018,.278,.26,.04)
 const line=new T.CurvePath()
 const pts=[[-.27,0],[-.15,0],[-.1,.05],[.1,.05],[.15,0],[.27,0]]
 for(let i=1;i<pts.length;i++)line.add(new T.LineCurve3(new T.Vector3(...pts[i-1],.057),new T.Vector3(...pts[i],.057)))
 shape(badge,new T.TubeGeometry(line,30,.005,6,false),soft,0,0,0,1,1,1)
 const arms=[], target=new T.Quaternion(), neutral=new T.Quaternion(), axis=new T.Vector3(1,0,0)
 for(const s of [-1,1]){
  const arm=group(body,1.48*s,-1.73,0)
  const upper=ball(arm,0,-.8,0,.666,1.36,.73)
  const elbow=group(arm,0,-1.58,0)
  ball(elbow,0,-.77,0,.75,1.46,.8)
  const palm=group(elbow,0,-1.99,0)
  ball(palm,0,0,0,.66,.67,.46)
  for(let i=-1;i<=1;i++){
   const finger=group(palm,i*.37,-.4,0)
   finger.rotation.z=i*.16
   ball(finger,0,-.255,0,.19,.465-Math.abs(i)*.069,.214)
  }
  ball(palm,-s*.54,-.18,-.12,.234,.45,.26).rotation.z=-s*.56
  arms.push({arm,elbow,palm,s,upper})
  ball(body,s*.87,-6.22,0,.80,1.06,.96)
 }
 function pose(t,x,y,lift,focus,blink){
  const breath=Math.sin(t*1.8)
  head.rotation.set(-y*.21+.09*focus,x*.46,-.125+.064*x+.018*breath+.19*focus)
  head.position.set(x*.045,breath*.014,.46)
  body.scale.y=1+breath*.003
  for(const eye of eyes)eye.scale.y=.127*(1-blink*.94)
  for(const {s,arm,elbow,palm} of arms){
   const amount=s<0?lift:Math.max(0,lift-.12)*1.12
   arm.rotation.order='ZXY'
   arm.rotation.z=s*(.38+amount*.36)
   arm.rotation.x=-.03-.6*amount
   target.copy(arm.quaternion).invert().multiply(neutral.setFromAxisAngle(axis,-2.08))
   elbow.quaternion.setFromAxisAngle(axis,-.13).slerp(target,amount)
   palm.rotation.x=-.92*amount
   palm.rotation.z=s*amount*(.15+.14*Math.sin(t*3))
  }
 }
 return {root,pose}
}
