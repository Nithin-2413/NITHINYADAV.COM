import * as T from 'three'
const {cos,sin,PI}=Math
const V=T.Vector3
function plane(){
 const airplane=new T.Group()
 const pts=[[1.32,0,0],[-1,.045,1.06],[-.74,0,.056],[-.72,-.43,0],[-.74,0,-.056],[-1,.045,-1.06]]
 for(const [a,b,c] of [[1,2,0xff4020],[2,3,0xa71c0a],[3,4,0xc7220d],[4,5,0xff6648]]){
  const geo=new T.BufferGeometry().setFromPoints([0,a,b].map(j=>new V(...pts[j])))
  geo.computeVertexNormals()
  airplane.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:c,side:T.DoubleSide})))
 }
 return airplane
}
export function flight(scene,camera){
 const bird=plane()
 camera.add(bird)
 const path=new T.CatmullRomCurve3(Array.from({length:16},()=>new V()))
 const strip=new T.BufferGeometry(),N=170
 const pos=new T.BufferAttribute(new Float32Array(6*(N+1)),3)
 const indices=[]
 for(let j=0;j<2*N;j+=2)indices.push(j,j+1,j+2,j+2,j+1,j+3)
 strip.setIndex(indices)
 strip.setAttribute('position',pos)
 const trail=new T.Mesh(strip,new T.MeshBasicMaterial({color:0xe73215,side:T.DoubleSide}))
 trail.frustumCulled=false;camera.add(trail)
 const previous=new V(),point=new V()
 const initial=[[-.57,-.22],[-.415,-.187],[-.34,-.116],[-.303,-.124],[-.326,-.193],[-.396,-.158],[-.365,-.062],[-.30,-.043],[-.19,-.116],[-.054,-.21],[.087,-.188],[.175,-.102],[.225,.021],[.253,.114],[.30,.158],[.377,.13]]
 return function fly(t,beat,f,ar,mobile,swing,lensX,lensY){
  const enter=T.MathUtils.smoothstep(beat,0,.87)
  const frame=Math.floor(beat),k=beat-frame
  const arc=Math.sin(PI*k)
  const stops=[[.38,.13],[.407,.276],[-.42,.176],[.401,-.255],[-.131,.263],[.376,-.264],[-.121,.238]]
  function sample(v,factor=1){
   const j=Math.min(5,Math.max(0,Math.floor(v))),u=T.MathUtils.smoothstep(v-j,0,1)
   return T.MathUtils.lerp(stops[j][factor],stops[j+1][factor],u)
  }
  const tail=path.points
  const bx=mobile?.34:.38,by=mobile?.104:.13
  for(let j=0;j<tail.length;j++){
   const m=j/15,lag=(1-m)*.89
   const dx=sample(beat-lag*.19,0),dy=sample(beat-lag*.19)
   const bearing=Math.tanh(sample(beat,0)*14)
   let px=T.MathUtils.lerp(j===15?bx:initial[j][0],dx+bearing*.88*lag*lag-.16*bearing*sin(lag*5.3),enter)
   let py=T.MathUtils.lerp(mobile?initial[j][1]*.55:initial[j][1],(mobile?-.196+dy*.64:dy)+.17*sin(lag*8)*sin(lag*4+beat*3),enter)
   if(j===0)py+=enter*.84*(1-Math.abs(bearing))
   if(mobile&&beat>0)px*=1-.23*enter
   if(mobile&&enter>.2)py=Math.min(py,.021)
   if(mobile){
    const home=T.MathUtils.smoothstep(beat,5.35,5.91)
    px+=.43*home
    py+=.082*home
   }
   if(!mobile)py-=.065*T.MathUtils.smoothstep(beat,5.5,6.)
   const depth=62
   const height=depth*f
   tail[j].set((px-lensX)*height*ar, (py+.06*(1-enter)-lensY+.011*sin(t*1.25+m*4))*height,-depth)
  }
  bird.position.copy(tail[15]).multiplyScalar(.128*(1-.54*arc))
  bird.scale.setScalar(f*-bird.position.z*(mobile?.043:.067)*(1+.24*arc*arc))
  bird.rotation.set(-.52+.23*sin(beat*7+t*.86),-.54+beat*PI,.32+.18*cos(t*.95)+.51*sin(beat*PI*2)+swing*.13,'ZYX')
  previous.copy(tail[0])
  for(let j=0;j<=N;j++){
   path.getPoint(j/N,point)
   const x=point.x-previous.x,y=point.y-previous.y
   const r=-point.z*f*.00152/(Math.hypot(x,y)||1)
   pos.setXYZ(j*2,point.x-y*r,point.y+x*r,point.z)
   pos.setXYZ(j*2+1,point.x+y*r,point.y-x*r,point.z)
   previous.copy(point)
  }
  pos.needsUpdate=true
 }
}
