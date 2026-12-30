import * as T from 'three'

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

 const atlas=tex(new URL('./nature.webp',import.meta.url))
 // Native-resolution plates. Only the current two are bound. The next
 // composition decodes in advance and distant GPU textures can be evicted.
 const assets=[
  new URL('./altitude.webp',import.meta.url),
  new URL('./summit.webp',import.meta.url),
  new URL('./pine.webp',import.meta.url),
  new URL('./valley.webp',import.meta.url),
  new URL('./shore.webp',import.meta.url),
  new URL('./surface.webp',import.meta.url),
  new URL('./reef.webp',import.meta.url),
  new URL('./turtle.webp',import.meta.url)
 ]
 const specs=[[0,1.5,.5],[.51,1.5,.38],[1,1.778,.58],[2,1.5,.53],[3,1.505,.63],[4.27,1.333,.5],[5,1.333,.51],[6,1.6,.5]]
 const textures=new Map()
 function load(i){
  if(!textures.has(i))textures.set(i,tex(assets[i]))
  return textures.get(i)
 }
 if(import.meta.env.MODE==="capture")specs.forEach((_,i)=>load(i))
 const u={clock,beat:{value:0},aspect:{value:1},first:{value:load(0)},second:{value:load(1)},
  a:{value:new V()},b:{value:new V()},feet:{value:new V()},trans:{value:0}}
 const backdrop=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D first,second;uniform float beat,clock,aspect,trans;uniform vec3 a,b,feet;
  vec3 viewPlate(sampler2D plate,vec3 spec){
   float d=clamp(beat-spec.x,-.8,.88);
   float depth=pow(1.-v.y,2.);
   vec2 fit=min(vec2(1.),vec2(aspect/spec.y,spec.y/aspect));
   vec2 pos=v-.5;
   float zoom=.91-.088*d-.052*d*depth;
   vec2 uv=pos*fit*zoom+vec2(mix(spec.z,.5,fit.x),.5);
   uv.x+=.036*d*depth+.004*sin(clock*.26+spec.x);
   if(spec.x==0.)uv.y+=.043-d*.16;
   if(spec.x==1.||spec.x==2.){
    uv.x+=.0013*depth*sin(uv.y*53.+clock*1.1+uv.x*29.);
    uv.y-=d*.058;
    if(spec.x==1.)uv.y-=.037;
   }
   if(spec.x==3.){
    uv.y-=.041;
    float tide=smoothstep(.02,.16,uv.y)*(1.-smoothstep(.37,.474,uv.y));
    uv.y+=tide*(.005*sin(uv.y*52.+clock*1.32)+.002*sin(uv.x*40.+clock));
   }
   if(spec.x>4.){
    uv.y+=.009*sin(clock*.25)+.046*d;
    uv.x+=.008*sin(clock*.21+v.y*2.);
   }
   if(spec.x==6.){
    float small=1.-smoothstep(.8,1.2,aspect);
    float size=mix(.512,.75,small);
    vec2 origin=vec2(mix(.284,.52,small)+.055*sin(.18*clock)+d*.22,mix(.746,.51,small)+.014*sin(clock*.24)+.055*d);
    uv=(v-origin)*vec2(-1.,1.6/aspect)/size+.5;
   }
   vec3 c=texture2D(plate,clamp(uv,.001,.999)).rgb;
   if(spec.x==0.)c=mix(c,vec3(.043,.23,.58),smoothstep(.32,.72,v.y)*.80);
   if(spec.x==1.)c*=vec3(1.17,1.14,1.04);
   if(spec.x==2.)c=mix(c,c*vec3(.73,1.11,1.05),.72);
   if(spec.x==6.){
    vec2 k=smoothstep(vec2(0.),vec2(.111,.12),min(uv,1.-uv));
    vec3 water=mix(vec3(.001,.018,.056),vec3(.002,.121,.213),v.y);
    float sat=smoothstep(.02,.16,c.r+c.g-c.b*.81);
    c=mix(water,c*vec3(.58,.74,.91),k.x*k.y*mix(.14,1.,sat));
   }
   return c;
  }
  void main(){
   float p=beat;
   float veil=trans*(1.-trans)*4.;
   float edge=trans+veil*(.45-v.y+.05*sin(v.x*6.+p))*.68;
   if(a.x==3.) edge=.5+6.*(p-4.)+.018*sin(v.x*13.+clock*1.8)-v.y+.5;
   vec3 col=mix(viewPlate(first,a),viewPlate(second,b),smoothstep(.23,.77,edge));
   col+=vec3(.18,.21,.21)*veil*exp(-abs(edge-.5)*6.)*(1.-smoothstep(2.8,3.,p));
   vec2 q=(v-feet.xy)*vec2(aspect,1.)/feet.z;
   float shadow=exp(-dot(q*vec2(.63,3.),q*vec2(.63,3.)))*.45+exp(-dot(q*vec2(1.,7.),q*vec2(1.,7.)))*.46;
   col*=1.-shadow*smoothstep(.89,.98,p)*(1.-smoothstep(3.07,3.36,p));
   float deep=smoothstep(6.,6.87,p);
   vec3 night=mix(vec3(.0006,.002,.012),vec3(.001,.059,.12),pow(v.y,2.5));
   col=mix(col,night,deep);
   col*=1.-.19*smoothstep(.36,.76,length(v-.5));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 }))
 backdrop.frustumCulled=false;backdrop.renderOrder=-100
 const shade=softMap()
 const cloudGroup=new T.Group();scene.add(cloudGroup)
 const cloudGeo=new T.PlaneGeometry(1,1)
 const coords=cloudGeo.attributes.uv
 for(let j=0;j<4;j++)coords.setXY(j,.004+coords.getX(j)*.54,.561+coords.getY(j)*.418)
 const cover=new T.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false})
 for(const [x,y,z,w] of [[-9,59,108,11],[10,59.7,107,12],[-17,62,101,21],[2,54,94,22],[-3,48,87,25],[7,32,84,24],[-4,27,82,16]]){
  const cloud=mesh(cloudGroup,cloudGeo,cover,x,y,z)
  cloud.scale.set(w,w*.58,1)
 }
 const motes=new T.BufferGeometry(),positions=[]
 for(let j=0;j<460;j++)positions.push(22*sin(7.2*j),9*sin(9.1*j),-14+13*cos(j*3.71))
 motes.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 const pollen=new T.Points(motes,new T.PointsMaterial({color:0xfff1ac,transparent:true,opacity:.64,map:shade,depthWrite:false,size:.048}))
 scene.add(pollen)
 const projected=new V()
 function step(p,t,cam,root){
  const windows=[[.14,.35],[.695,.91],[1.31,1.68],[2.28,2.68],[3.9,4.1],[4.49,4.92],[5.36,5.82]]
  let i=0
  while(i<6&&p>windows[i][1])i++
  const [start,end]=windows[i]
  u.beat.value=p;u.aspect.value=cam.aspect

  const a=load(i),b=load(i+1)
  if(a.image&&b.image){
   u.a.value.fromArray(specs[i]);u.b.value.fromArray(specs[i+1])
   u.first.value=a;u.second.value=b
   u.trans.value=smooth(start,end,p)
  }
  if(p>.1&&i<6)load(i+2)
  if(i>0)load(i-1)
  if(import.meta.env.MODE!=="capture")for(const [key,texture] of textures)if(Math.abs(i-key)>2&&texture.image){
   texture.dispose();textures.delete(key)
  }
  root.updateMatrixWorld()
  projected.set(0,-9.66,0).applyMatrix4(root.matrixWorld).project(cam)
  u.feet.value.set(.5+projected.x*.5,.504+projected.y*.5,cam.aspect<.8?.085:.106)
  cloudGroup.visible=p<.92
  cover.opacity=.86-.84*smooth(.28,.4,p)*(1-smooth(.62,.71,p))
  cloudGroup.position.x=.31*sin(t*.24)
  pollen.visible=p<2.67
  pollen.position.copy(cam.position);pollen.position.x+=sin(t*.61)*1.8
  pollen.rotation.z=t*.051
 }
 return {step,shade}
}
