import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const {sin,cos,PI,abs,max,min}=Math
export const blend=(a,b,t)=>T.MathUtils.lerp(a,b,t)
export const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
export const V=T.Vector3
let seed=7198
export function rand(){seed=seed*16807%2147483647;return seed/2147483647}
export function mesh(parent,g,m,x=0,y=0,z=0){
 const obj=new T.Mesh(g,m);parent.add(obj);obj.position.set(x,y,z);return obj
}
export function tex(url){
 const map=new T.TextureLoader().load(url)
 map.colorSpace=T.SRGBColorSpace
 return map
}
export function softMap(){
 const el=document.createElement('canvas');el.width=el.height=128
 const ctx=el.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fff');g.addColorStop(.37,'#ffffffaa');g.addColorStop(1,'#ffffff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(el)
}
export function land(x,z){
 const d=z+.5*sin(x*.46)+.3*sin(x)
 const slope=7.8*smooth(12,62,d)+.16*d
 const hills=(sin(x*.23+z*.074)*1.6+cos(z*.25)*1.2+1.7)*smooth(23,43,z)
 const side=4.7*smooth(1,17,abs(x))*smooth(8,39,d)
 return blend(.14*d,slope*.53+3.05+hills+side,smooth(12,41,d))-.4*max(0,-d)
}
export function garden(scene,clock){
 const field=new T.Group();scene.add(field)
 const atlas=tex(new URL('./nature.webp',import.meta.url))
 const meadow=tex(new URL('./meadow.webp',import.meta.url))
 const sky=tex(new URL('./sky.webp',import.meta.url))
 const reef=tex(new URL('./canyon.webp',import.meta.url))
 const progress={value:0},aspect={value:1}
 const backdrop=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{sky:{value:sky},meadow:{value:meadow},reef:{value:reef},beat:progress,aspect,clock},
  depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D sky,meadow,reef;uniform float beat,clock,aspect;
  void main(){
   float p=beat;
   vec2 uv=(v-.5)*vec2(min(1.,aspect*.72),1.);
   vec2 air=uv*(.97-.18*smoothstep(.0,.8,p))+.5;
   vec3 col=texture2D(sky,air).rgb;
   col*=mix(vec3(.39,.7,.95),vec3(1.),smoothstep(.13,.68,1.-v.y));
   float m=smoothstep(.41,.93,p)*(1.-smoothstep(1.25,2.6,p));
   vec3 spring=texture2D(meadow,vec2(.5+uv.x*.95,.5+uv.y*.96)).rgb;
   col=mix(col,spring,m);
   col=mix(col,vec3(.32,.76,.98),.24*smoothstep(1.9,3.,p));
   float depth=smoothstep(5.55,7.,p);
   vec2 q=uv*(.97-.22*smoothstep(4.,6.2,p))+.5;
   q.x+=.009*sin(clock*.7+q.y*7.)+.07*sin(p*2.3);
   q.y+=.002*sin(clock+q.x*18.);
   vec3 below=texture2D(reef,q).rgb;
   vec3 night=mix(vec3(.001,.002,.017),vec3(.002,.087,.14),pow(v.y,3.));
   below=mix(below,night,depth);
   float water=smoothstep(4.,4.16,p);
   float line=.5+6.*(p-4.)+.018*sin(v.x*13.+clock*1.8);
   col=mix(col,below,max(water,1.-smoothstep(line-.02,line+.02,v.y)));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 }))
 backdrop.frustumCulled=false;backdrop.renderOrder=-100
 const geo=new T.PlaneGeometry(184,145,170,210).rotateX(-PI/2).translate(0,0,44)
 const pts=geo.attributes.position
 for(let i=0;i<pts.count;i++)pts.setY(i,land(pts.getX(i),pts.getZ(i)))
 geo.computeVertexNormals()
 const ground=mesh(field,geo,new T.ShaderMaterial({
  uniforms:{meadow:{value:meadow},clock},
  vertexShader:`varying vec3 pt,n;void main(){pt=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 pt,n;uniform sampler2D meadow;uniform float clock;
  float noise(vec2 p){return fract(sin(dot(p,vec2(41.42,77.63)))*48123.);}
  void main(){
   vec2 x=pt.xz;
   float distanceToEye=distance(cameraPosition,pt);
   vec2 uv=vec2(.21+.55*abs(fract(x.x*.045)*2.-1.),.005+.118*abs(fract(x.y*.19)*2.-1.));
   vec3 green=texture2D(meadow,uv).rgb*vec3(.7,.87,1.06);
   float path=abs(x.x+2.*sin(x.y*.24));
   float sand=1.-smoothstep(12.,19.,x.y+sin(x.x*.53)*1.6);
   sand=max(sand,(1.-smoothstep(.73,1.62,path+noise(x)*.21))*(1.-smoothstep(38.,54.,x.y))*.82);
   vec3 beach=vec3(1.,.875,.65)*(.94+noise(floor(x*89.))*.06+.022*sin(x.y*15.+sin(x.x*2.)));
   beach*=.74+.26*smoothstep(-.1,.46,pt.y);
   vec3 c=mix(green,beach,sand);
   c*=.69+.36*max(0.,dot(normalize(n),normalize(vec3(.5,1.,.4))));
   c*=.93+.07*sin(x.x*.98+sin(x.y*.8)*1.8+sin(clock*.41));
   gl_FragColor=vec4(mix(c,vec3(.63,.85,.99),smoothstep(8.,100.,distanceToEye)*.96),1.);
   #include <colorspace_fragment>
  }`
 }))
 // Light-catching cutouts bend around the vertical axis. Their surface
 // coordinates and wind response remain in world space as the camera moves.
 const maps=[[.001,.557,.55,.428],[.571,.502,.427,.497],[.001,.011,.496,.486],[.501,.005,.498,.494]]
 const cards=maps.map(([x,y,w,h],i)=>{
  const g=new T.PlaneGeometry(1,1,10,10)
  const a=g.attributes.position
  for(let j=0;j<a.count;j++)a.setZ(j,-1*a.getX(j)**2*.44)
  const uv=g.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,x+uv.getX(j)*w,y+uv.getY(j)*h)
  return g
 })
 const cardMat=maps.map((_,i)=>{
  const mat=new T.MeshBasicMaterial({map:atlas,transparent:i===0,depthWrite:i!==0,alphaTest:i===0?.018:.43,side:T.DoubleSide})
  mat.forceSinglePass=true
  mat.onBeforeCompile=shader=>{
   shader.uniforms.clock=clock
   shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     transformed.x+=sin(clock*${[.26,1.25,.88,.8][i]}+modelMatrix[3].x+position.y*3.1)*${[.029,.029,.013,.026][i]}*pow(position.y+.52,2.);
   `)
  }
  mat.customProgramCacheKey=()=>String(i)
  return mat
 })
 const shade=softMap()
 function shadow(parent,x,y,z,width,alpha){
  const obj=mesh(parent,new T.PlaneGeometry(width,width*.65),new T.MeshBasicMaterial({map:shade,color:0x27301d,transparent:true,opacity:alpha,depthWrite:false}),x,y,z)
  obj.rotation.x=-PI/2
  return obj
 }
 const baseShadow=shadow(scene,0,0,0,2.75,.67)
 const cloudGroup=new T.Group();scene.add(cloudGroup)
 function card(parent,i,x,y,z,w,h,angle=0){
  const b=mesh(parent,cards[i],cardMat[i],x,y,z);b.scale.set(w,h,1);b.rotation.y=angle
  return b
 }
 for(let i=0;i<44;i++){
  const x=(rand()-.5)*118,z=64+rand()*54,size=12+rand()*33
  card(cloudGroup,0,x,37+rand()*13,z,size,size*.55,.1)
 }
 for(const [x,y,z,w] of [[-8,59,108,11],[10,59.7,107,12],[-16,62,101,21],[2,54,94,22],[-3,48,87,25],[7,32,84,24],[-4,27,82,16]]){
  card(cloudGroup,0,x,y,z,w,w*.58)
 }
 for(let i=0;i<38;i++){
  const s=i%2?1:-1,x=s*(5+rand()*31),z=21+rand()*58,h=5+rand()*10
  card(field,2,x,land(x,z)+h*.41,z,-s*h,h,-s*.24)
 }
 for(const [x,z,h] of [[-4.9,62,8],[5.8,64,10],[-6,45,10],[7,44,11],[-4.6,33,8],[6,27,7],[-7,20,6]]){
  card(field,2,x,land(x,z)+h*.425,z,-Math.sign(x)*h,h)
 }
 for(const [x,z,h] of [[-5.6,1,8],[6.6,1,8],[-5,9,6],[8,9,10],[5.3,11,8],[-10,8,9],[-13,4,8],[12,1,11],[6,17,9],[-7,15,9]]){
  card(field,1,x,land(x,z)+h*.47,z,-Math.sign(x)*h*.79,h)
  shadow(field,x*.8,land(x,z)+.05,z,h*.95,.36)
 }
 const coast=new T.Group();scene.add(coast)
 for(let i=0;i<16;i++){
  const x=(i%2?1:-1)*(19+rand()*55),z=-32-rand()*20,H=3+rand()*7
  const isle=mesh(coast,new T.SphereGeometry(1,16,12),new T.MeshStandardMaterial({color:0x507a5e}),x,-1.9,z)
  isle.scale.set(9,H*.43,6)
  card(coast,2,x,H*.23,z,H,H*.6)
 }
 const grass=new T.Group();field.add(grass)
 const petal=new T.SphereGeometry(1,9,6),petals=[]
 for(let j=0;j<7;j++){
  const a=j*PI*2/7
  petals.push(petal.clone().scale(.37,.63,.14).translate(0,.56,0).rotateZ(a))
 }
 const stemMat=new T.MeshStandardMaterial({color:0x668321,side:T.DoubleSide})
 const blade=new T.ConeGeometry(.014,1,3).translate(0,.5,0)
 const stem=new T.InstancedMesh(blade,stemMat,6200)
 const flowers=new T.InstancedMesh(mergeGeometries(petals),new T.MeshStandardMaterial({side:T.DoubleSide}),510)
 const center=new T.InstancedMesh(petal,new T.MeshBasicMaterial({color:0xffbb18}),510)
 const place=new T.Object3D(),bases=[]
 const colors=[0xfffefa,0xfffee1,0xffb512,0xff4220,0xfffffa]
 for(let i=0;i<6200;i++){
  let z=18+rand()*56,x=(rand()-.5)*27
  if(i<2500){z=63+rand()*10;x=(rand()-.5)*16}
  if(i<510&&rand()<.55){z=66+rand()*7;x=(rand()-.5)*11}
  const y=land(x,z)-.05,H=(i<510?.24:.09)+rand()*.31
  place.position.set(x,y,z);place.rotation.set(.04,0,.08*sin(x));place.scale.set(1,H,1);place.updateMatrix()
  stem.setMatrixAt(i,place.matrix)
  if(i<510){
   bases.push([x,y+H,z,.032+.048*rand(),rand()*5])
   flowers.setColorAt(i,new T.Color(colors[i%5]))
  }
 }
 grass.add(stem,flowers,center)
 for(const g of [stem,flowers,center])g.frustumCulled=false
 stemMat.onBeforeCompile=shader=>{
  shader.uniforms.time=clock
  shader.vertexShader='uniform float time;\n'+shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
   transformed.x+=position.y*.081*sin(time*1.28+instanceMatrix[3].x*1.7+instanceMatrix[3].z);
  `)
 }
 const reefGroup=new T.Group();scene.add(reefGroup)
 for(let i=0;i<46;i++){
  const z=-8-rand()*53,x=(i%2?1:-1)*(4.3+rand()*10),size=4+rand()*9
  card(reefGroup,3,x,-12+z*.149+rand()*2,z,size,size*.87,-Math.sign(x)*.44)
 }
 // Folded pairs of forewings and hindwings. Their path follows the
 // elevation of the plants instead of a fixed screen position.
 const pollinators=new T.Group()
 scene.add(pollinators)
 const wings=[]
 const rim=new T.MeshBasicMaterial({color:0x241c15,side:T.DoubleSide})
 const wingGeo=new T.CircleGeometry(1,14)
 for(let i=0;i<8;i++){
  const insect=new T.Group();pollinators.add(insect)
  const silk=new T.MeshBasicMaterial({color:i%3?0xffac26:0xfffaec,side:T.DoubleSide})
  for(const sign of [-1,1]){
   const pivot=new T.Group();insect.add(pivot)
   wings.push({pivot,sign,i,insect})
   for(const k of [0,1]){
    const width=k?.065:.097
    for(const m of [rim,silk]){
     const g=mesh(pivot,wingGeo,m,sign*width,k?-.035:.024,m===rim?0:.002)
     g.scale.set(width,m===rim?.055:.044,1)
     g.rotation.z=sign*(k?-.12:.45)
    }
   }
  }
 }
 const motes=new T.BufferGeometry(),positions=[]
 for(let j=0;j<460;j++)positions.push(22*sin(7.2*j),9*sin(9.1*j),-14+13*cos(j*3.71))
 motes.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 const pollen=new T.Points(motes,new T.PointsMaterial({color:0xfff1ac,transparent:true,opacity:.64,map:shade,depthWrite:false,size:.048}))
 scene.add(pollen)
 function step(p,t,cam,foot){
  pollen.visible=p<2.67
  pollen.position.copy(cam.position);pollen.position.x+=sin(t*.81)*1.8
  pollen.rotation.z=t*.09
  pollinators.visible=p>.7&&p<2.4
  if(pollinators.visible)for(const {pivot,sign,i,insect} of wings){
   const u=t*.96+i*2.43,z=67-i*4.4+1.28*sin(u*.73),x=2.9*sin(u)+.47*cos(u*3.32)
   insect.position.set(x,land(x,z)+1.14+.44*sin(u*2.61),z)
   insect.rotation.set(-.47,cos(u)*.81,sin(3*u)*.41)
   pivot.rotation.y=sign*(.24+1.16*sin(t*24+i))
  }
  progress.value=p;aspect.value=cam.aspect
  field.visible=p>.23&&p<4.12
  coast.visible=p>1.43&&p<4.05
  cloudGroup.visible=p<.94
  cloudGroup.position.x=.44*sin(t*.32)
  reefGroup.visible=p>4&&p<6.65
  grass.visible=p>.65&&p<2.85
  if(grass.visible){
   let index=0
   for(const [x,y,z,s,r] of bases){
    if(z>cam.position.z-.85||z<cam.position.z-22)continue
    const swing=.08*sin(t*1.28+x*1.7+z)
    place.position.set(x+swing,y,z);place.rotation.set(-.48+.34*cos(r),.49*sin(r),r+swing*2.3)
    place.scale.setScalar(s);place.updateMatrix();flowers.setMatrixAt(index,place.matrix)
    place.scale.setScalar(s*.38);place.updateMatrix();center.setMatrixAt(index,place.matrix)
    index++
   }
   flowers.count=center.count=index
   flowers.instanceMatrix.needsUpdate=center.instanceMatrix.needsUpdate=true
  }
  baseShadow.visible=p>.8&&p<3.5
  if(baseShadow.visible){
   baseShadow.position.copy(foot);baseShadow.position.y=land(foot.x,foot.z)+.038
   baseShadow.rotation.x=-PI/2-Math.atan((land(foot.x,foot.z+.12)-land(foot.x,foot.z-.12))/.24)
   baseShadow.rotation.y=Math.atan((land(foot.x+.1,foot.z)-land(foot.x-.1,foot.z))/.2)
   baseShadow.material.opacity=.73*smooth(.83,1,p)
  }
 }
 return {step,shade}
}
