import * as T from 'three'

const V = T.Vector3
const {sin,cos,PI,pow,exp}=Math
const tau=2*PI
export function character(){
 const root=new T.Group()
 const group=(parent,x=0,y=0,z=0)=>{
  const node=new T.Group(); node.position.set(x,y,z);parent.add(node);return node
 }
 // Inclined head and body share a neckline. The limb surfaces are continuous
 // through the elbow so the profile stays inflated at any bend angle.
 const body=group(root),head=group(root,0,0,.34)
 const white=new T.MeshStandardMaterial({color:0xf8f9ff,roughness:.45})
 const skin=white.clone();skin.vertexColors=true
 const inlay=new T.MeshStandardMaterial({color:0xc6c6d2,roughness:.6})
 const ink=new T.MeshStandardMaterial({color:0x010101,roughness:.85,metalness:.77})
 const small=new T.SphereGeometry(1,28,18)
 function mesh(parent,geo,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat)
  m.position.set(x,y,z);parent.add(m);return m
 }
 function oval(parent,x,y,z,a,b,c,mat=white){
  const m=mesh(parent,small,mat,x,y,z);m.scale.set(a,b,c);return m
 }
 function wire(parent,pts,radius,mat){
  const path=new T.CatmullRomCurve3(pts.map(p=>new V(...p)))
  return mesh(parent,new T.TubeGeometry(path,32,radius,7),mat)
 }
 // Cross sections measured in half-head widths, from crown to sole.
 function form(parent,sections,shade){
  const profile=new T.CatmullRomCurve3(sections.map(p=>new V(...p)))
  const geo=new T.BufferGeometry(),xyz=[],ao=[],faces=[]
  const M=64,N=48
  for(let i=0;i<=N;i++){
   const {x:r,y,z}=profile.getPoint(i/N)
   for(let k=0;k<M;k++){
    const a=k*tau/M,x=r*sin(a),depth=z*cos(a)
    xyz.push(x,y,depth)
    const value=shade(x,y,depth)
    ao.push(value,value,value*.996)
    if(i<N){
     const n=i*M+k,b=i*M+(k+1)%M
     faces.push(n,n+M,b,b,n+M,b+M)
    }
   }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(ao,3))
  geo.setIndex(faces);geo.computeVertexNormals()
  return mesh(parent,geo,skin)
 }
 form(head,[[0,.67,0],[.42,.618,.317],[.75,.46,.56],[.95,.21,.736],[1,-.035,.788],[.947,-.29,.75],[.768,-.49,.59],[.48,-.611,.38],[0,-.661,0]],
  (x,y)=>1-.2*pow(Math.max(0,-y/.66),4))
 const eyes=[],mask=group(head)
 for(const s of [-1,1]){
  const eye=oval(mask,s*.451,.062,.705,.129,.129,.034,ink)
  eye.rotation.y=s*.36;eyes.push(eye)
 }
 wire(mask,[[-.46,.062,.702],[-.21,.06,.774],[0,.06,.791],[.21,.06,.774],[.46,.062,.702]],.011,ink)
 form(body,[[0,-.365,0],[.74,-.54,.63],[1.29,-.96,1.05],[1.67,-1.58,1.41],[1.9,-2.48,1.71],[1.99,-3.42,1.855],[2.25,-4.57,2.04],[2.48,-5.78,2.21],[2.34,-6.63,2.126],[2,-7.14,1.89],[1.45,-7.56,1.41],[.78,-7.811,.78],[0,-7.91,0]],
  (x,y,z)=>1-.85*exp((y+.365)*2.75)-.39*exp(-pow((Math.abs(x)-2.15)/.7,2)-pow(z/1.18,2)-pow((y+3.8)/3.9,2)))
 const seam=new T.MeshStandardMaterial({color:0xe3e3ef,roughness:.9})
 const waist=mesh(body,new T.TorusGeometry(1.995,.004,6,80),seam,0,-3.426,0)
 waist.rotation.x=PI/2;waist.scale.y=.932
 const badge=group(body,.92,-1.71,1.245)
 badge.rotation.order='YXZ';badge.rotation.y=.477;badge.rotation.x=-.385
 oval(badge,0,0,0,.302,.294,.064,inlay)
 oval(badge,0,0,.021,.285,.28,.054)
 wire(badge,[[-.281,0,.038],[-.17,0,.066],[-.11,.065,.073],[.11,.065,.073],[.17,0,.066],[.28,0,.038]],.009,inlay)
 const legs=[],arms=[]
 for(const s of [-1,1]){
  const leg=group(body,s*.976,-6.52,0)
  form(leg,[[0,.4,0],[.84,.11,.86],[1.018,-.72,1.03],[1.015,-1.62,1.068],[.9,-2.42,1.023],[.69,-3,.889],[.48,-3.168,.66],[0,-3.18,0]],
   (x,y,z)=>1-.59*exp(-pow((y+.56)/1.15,2))-.28*exp(-pow((x+s)/.31,2))-.42*exp(-pow((y+3.18)/.29,2)))
  legs.push({s,leg})
  // Three softly creased fingers with rounded knuckles, and a lower
  // thumb rooted in the palm. Local -Y points towards the fingertips.
  const hand=group(body)
  oval(hand,0,0,0,.638,.617,.478)
  const fingers=[]
  for(let j=-1;j<=1;j++){
   const finger=group(hand,j*.352,-.312+.059*Math.abs(j),0)
   finger.rotation.z=j*.082
   finger.scale.y=1-.13*Math.abs(j)
   form(finger,[[0,.19,0],[.164,.08,.17],[.196,-.11,.194],[.185,-.27,.18],
      [.173,-.304,.169],[.181,-.332,.174],[.17,-.486,.167],[.154,-.514,.152],
      [.16,-.551,.148],[.134,-.692,.132],[.091,-.739,.09],[0,-.763,0]],
     (x,y,z)=>.99-.2*exp(-pow((y+.30)*60,2))-.153*exp(-pow((y+.513)*58,2)))
   fingers.push(finger)
  }
  const thumb=group(hand,-s*.465,-.075,-.192)
  oval(thumb,0,0,0,.249,.308,.243)
  oval(thumb,0,-.242,-.026,.193,.368,.202)
  const geo=new T.BufferGeometry(),M=26,N=32
  const points=new T.BufferAttribute(new Float32Array((N+1)*M*3),3)
  const colors=[],faces=[]
  for(let i=0;i<=N;i++){
   for(let j=0;j<M;j++){
    const c=(.98-.31*Math.max(0,-s*sin(j*tau/M)))*(i===15?.889:1)
    colors.push(c,c,c)
    if(i<N){
     const k=i*M+j,b=i*M+(j+1)%M
     faces.push(k,k+M,b,b,k+M,b+M)
    }
   }
  }
  geo.setIndex(faces);geo.setAttribute('position',points)
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh(body,geo,skin).frustumCulled=false
  const spine=new T.CatmullRomCurve3(Array.from({length:6},()=>new V()))
  const axis=new V(),side=new V(),front=new V(),pos=new V()
  const radii=[0,.481,.629,.719,.778,.809,.817,.793,.69,.437]
  function bend(lift,reach,wave,follow,up){
   const p=spine.points,raise=T.MathUtils.smoothstep(lift,.45,1)
   const spread=Math.min(.48,lift)*(1-raise)
   const a=raise*2.73+.13+follow*(1.12-1.33*raise+.16*up)+reach*.72
   const elbow=3.17+.53*spread+.22*follow
   const swing=wave+.31*follow
   p[0].set(s*1.18,-1.17,0)
   p[1].set(s*(2.06+.32*spread),-2.11,.055+.24*raise)
   p[2].set(s*(2.64+.48*spread),-3.34+.22*raise,.15+.32*reach+.71*raise)
   p[3].set(s*(elbow-.24),-4.66+raise*1.14+.45*spread,.21+.96*reach+1.54*raise)
   p[4].set(s*(elbow+.52*spread+.075*follow+.16*swing),p[3].y-1.09*cos(a*.83),p[3].z+1.09*sin(a*.83))
   p[5].set(s*(elbow-.18+.66*spread+.34*follow+swing*.68),p[4].y-1.1*cos(a),p[4].z+1.1*sin(a))
   hand.position.copy(p[5])
   hand.rotation.set(-a-.159+.14*up,s*(1.18*(1-raise)-.19*reach),s*(-.26*(1-raise)+swing*.46),'ZXY')
   thumb.rotation.set(.32+.18*raise,0,-s*.46)
   for(const digit of fingers)digit.rotation.x=.225*(1-raise)+.047+.082*follow
   // Transport a perpendicular axis down the arm, including the elbow fold.
   side.set(1,0,0)
   for(let i=0;i<=N;i++){
    const u=i/N,ri=u*(radii.length-1),j=Math.min(radii.length-2,Math.floor(ri))
    const r=T.MathUtils.lerp(radii[j],radii[j+1],ri-j)
    spine.getPoint(u,pos);spine.getTangent(u,axis)
    // Local frame rotates with the arm without pinching at the wrist.

    front.crossVectors(axis,side).normalize()
    side.crossVectors(front,axis).normalize()
    for(let k=0;k<M;k++){
     const a=tau*k/M,v=sin(a)*r,z=cos(a)*r
     points.setXYZ(i*M+k,pos.x+side.x*v+front.x*z,pos.y+side.y*v+front.y*z,pos.z+side.z*v+front.z*z)
    }
   }
   points.needsUpdate=true;geo.computeVertexNormals()
  }
  arms.push(bend)
 }
 function pose(t,x,y,lean,blink,left,right,reach,wave,focus){
  const gate=focus?.gate||0
  mask.rotation.set(-.04*gate*(focus?.up||0),.041*gate*(focus?.eye||0),0)
  head.rotation.set(-y*.39,x*.7,lean+.012*sin(t*1.22),'YXZ')
  head.position.set(.037*x,.01*sin(t*1.37),.34)
  body.scale.x=body.scale.z=1+.0035*sin(t*1.37)
  for(const eye of eyes)eye.scale.y=.129*(1-.97*blink)
  const up=(focus?.pitch||0)*gate
  arms[0](left,reach*(1-left),wave*left,(focus?.left||0)*gate,up)
  arms[1](right,reach*(1-right),wave*right,(focus?.right||0)*gate,up)
 }
 return {root,pose}
}
