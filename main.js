import {makeBackdrop} from './backdrop'
import * as T from 'three'
import {character} from './character'
import {makeScenes} from './objects'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const nav=$('nav'),menu=$('#menu'),sound=$('#sound'),world=$('#world'),wash=$('#wash'),sky=$('#sky')
const preference=matchMedia('(prefers-reduced-motion:reduce)')
const reduced={matches:preference.matches}
const motion=$('#motion')
function setMotion(value){
 reduced.matches=value
 document.body.classList.toggle('still',value)
 document.documentElement.style.scrollBehavior=value?'auto':'smooth'
 motion.setAttribute('aria-pressed',value)
 motion.textContent=value?'Motion reduced · Enable motion':'Reduce motion'
 dirty=true
}
motion.onclick=()=>setMotion(!reduced.matches)
preference.onchange=()=>setMotion(preference.matches)
function toggle(){
 nav.hidden=!nav.hidden
 menu.setAttribute('aria-expanded',!nav.hidden)
 menu.firstChild.textContent=nav.hidden?'Menu':'Close'
 $('main').inert=!nav.hidden
 document.documentElement.style.overflow=nav.hidden?'':'hidden'
 nav.scrollTop=0
 if(nav.hidden)menu.focus({preventScroll:true})
 else nav.querySelector('a').focus({preventScroll:true})
 dirty=true
}
menu.onclick=toggle
nav.onclick=e=>{if(e.target.closest('a'))toggle()}
onkeydown=e=>{if(e.key==='Escape'&&!nav.hidden)toggle()
 if(e.key==='Tab'&&!nav.hidden){
  if(!e.shiftKey&&document.activeElement===motion){e.preventDefault();menu.focus()}
  else if(e.shiftKey&&document.activeElement===menu){e.preventDefault();motion.focus()}
 }}
function clock(){
 $('time').textContent=new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
}
clock();setInterval(clock,10000)
let audio
function sweep(){
 if(!audio||sound.ariaPressed!=='true')return
 const src=audio.createBufferSource(),buf=audio.createBuffer(1,audio.sampleRate*.38,audio.sampleRate)
 const data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*Math.sin(Math.PI*i/data.length)*.16
 src.buffer=buf
 const filter=audio.createBiquadFilter()
 filter.frequency.setValueAtTime(3200,audio.currentTime)
 filter.frequency.exponentialRampToValueAtTime(180,audio.currentTime+.36)
 src.connect(filter).connect(audio.destination);src.start()
}
sound.onclick=()=>{
 audio??=new AudioContext()
 audio.resume()
 sound.ariaPressed=String(sound.ariaPressed!=='true')
 $('#sound span').textContent=sound.ariaPressed==='true'?'Sound on':'Sound off'
}
document.addEventListener('click',e=>{if(e.target.closest('button,a'))sweep()})
$('#copy').onclick=async e=>{
 const button=e.currentTarget
 try{await navigator.clipboard.writeText('hello@nithinyadav.com');button.textContent='Copied ✓'}
 catch{window.prompt('Copy email address','hello@nithinyadav.com')}
 setTimeout(()=>button.textContent='Copy email',2000)
}
const labels=[['Simplify the layout','Restore layout'],['Try a refund request','Reset request'],['Connect sales to delivery','Disconnect tools'],['Untangle the thread','Tie the knot again']]
const examples=[
 'Three competing panels become one clear sequence. The next step is always in sight.',
 'Example · Two orders match. The agent pauses for your review before issuing a refund.',
 'Example · A signed order creates a delivery task and alerts the team. Nobody retypes the brief.',
 'One shared record. Enter a detail once and it’s available everywhere the team needs it.'
]
const flags=[0,0,0,0],actions=[0,0,0,0]
all('.play').forEach((btn,i)=>{
 const copy=btn.previousElementSibling,original=copy.textContent
 copy.setAttribute('aria-live','polite')
 btn.setAttribute('aria-pressed','false')
 btn.onclick=()=>{
  flags[i]=1-flags[i]
  btn.textContent=labels[i][flags[i]]
  copy.textContent=flags[i]?examples[i]:original
  btn.setAttribute('aria-pressed',!!flags[i]);dirty=true
 }
})
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
let w,h,portrait,offsets,dirty=true,x=0,y=0,gazeX=0,gazeY=0,greet=-100
let previousY=scrollY,progress=0,velocity=0,scrollTime=performance.now()
setMotion(preference.matches)
$('#wave').onclick=()=>{greet=performance.now()/1000;dirty=true}

const sections=all('section')
function measure(){
 w=innerWidth;h=innerHeight;portrait=w/h<=.8
 offsets=sections.map(s=>s.offsetTop)
 dirty=true
}
measure()
new ResizeObserver(measure).observe(document.body)
addEventListener('scroll',()=>dirty=true,{passive:true})
onpointermove=e=>{x=e.clientX/w*2-1;y=1-2*e.clientY/h}
onpointerdown=e=>{
 if(!e.target.closest('button,a')&&e.clientY>h*.43){
 greet=performance.now()/1000;sweep()
 }
}
const colors=['#bbd9ee','#f6efe3','#a9cbfa','#cabcf3','#f8c9a1','#bfe4d8','#bfddff'].map(c=>new T.Color(c))
const tint=new T.Color()
function update(){
 let i=0
 while(i<5&&scrollY>=offsets[i+1])i++
 progress=i+clamp((scrollY-offsets[i])/(offsets[i+1]-offsets[i]))
 const f=smooth(progress-i)
 if(!reduced.matches){
  const now=performance.now()
  velocity=T.MathUtils.clamp((scrollY-previousY)/Math.max(now-scrollTime,16)*.32,-1,1)
  previousY=scrollY
  scrollTime=now
 }
 sections.forEach((section,j)=>{
  const dist=progress-j
  const out=reduced.matches?0:smooth((Math.abs(dist)-.16)/.37)
  section.style.setProperty('--cut',out*100+'%')
  section.style.setProperty('--out',out)
  if(!j)section.querySelector('h1').style.opacity=1-smooth(progress*3.25)
  section.style.setProperty('--turn',(dist<0?1:-1)*out*5+'deg')
  section.style.setProperty('--lift',(dist<0?1:-1)*out*45+'px')
 })
 wash.style.backgroundColor=tint.copy(colors[i]).lerp(colors[i+1],f).getStyle()
 wash.style.opacity=Math.min(smooth(progress*1.35),smooth((6-progress)*1.3))
 $('.progress').style.transform='scaleX('+progress/6+')'
}
function start(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 world.append(renderer.domElement)
 renderer.domElement.addEventListener('webglcontextlost',()=>document.body.classList.add('lite'))
 renderer.domElement.addEventListener('webglcontextrestored',()=>{document.body.classList.remove('lite');dirty=true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,10000)
 camera.position.z=4800
 const hero=character()
 scene.add(hero.root,new T.HemisphereLight(0xfffaff,0xe3e4f4,1.83))
 function light(c,strength,x,y,z){
  const lamp=new T.DirectionalLight(c,strength)
  lamp.position.set(x,y,z);scene.add(lamp);return lamp
 }
 light(0xfffcf5,1.33,-3,5,5)
 light(0xd3e8ff,.84,4,2,-2)
 light(0xfff9f6,.94,-4,2,-3)
 const coral=new T.MeshStandardMaterial({color:0xff3614,roughness:.39})
 const white=new T.MeshStandardMaterial({color:0xf8faff})
 const dark=new T.MeshStandardMaterial({color:0x20243d})
 const backdrop=makeBackdrop(scene)
 const renderProps=makeScenes(scene,coral,white,dark)
 const threadPath=new T.CatmullRomCurve3(Array.from({length:13},()=>new T.Vector3()))
 const p=threadPath.points
 const tubing=new T.BufferGeometry(),N=192
 const positions=new T.BufferAttribute(new Float32Array((N+1)*6),3)
 tubing.setAttribute('position',positions)
 const triangles=[]
 for(let j=0;j<2*N;j+=2)triangles.push(j,j+1,j+2,j+2,j+1,j+3)
 tubing.setIndex(triangles)
 const thread=new T.Mesh(tubing,new T.MeshBasicMaterial({color:0xfc3e20,side:T.DoubleSide}))
 thread.frustumCulled=false;scene.add(thread)
 const dot=new T.Mesh(new T.SphereGeometry(1,32,22),dark)
 scene.add(dot)
 const mark=$('h1 circle'),contact=$('.finish')
 const v=new T.Vector3(),prev=new T.Vector3()
 function drawThread(t,side,a){
  const stillMix=smooth(reduced.matches?Math.round(progress):progress)
  const desktop=[[-.56,-.13],[-.43,.015],[-.258,.065],[-.12,.07],[.027,.025],[.205,-.047],[.346,.014],[.431,.164],[.383,.192],[.35,.118],[.387,.003],[.46,-.035],[.58,.034]]
  for(let i=0;i<p.length;i++){
   const [px,py]=desktop[i],u=i/12
   let bx=hero.root.position.x+Math.cos(6*u+1.5)*(portrait?1:side)*a*(portrait?3:2.63)
   let by=hero.root.position.y+a*((portrait?1.54:1.82)-4.8*u)+(i===0?h*.5:0)
   if(portrait&&i===0){bx=w*.62;by=hero.root.position.y+a*1.81}
   const mix=stillMix
   p[i].set(px*w*(1-mix)+bx*mix,(-h*(portrait?.161:.245)+py*Math.min(w,h)*1.21+Math.sin(t+i)*6)*(1-mix)+by*mix,(-2+Math.sin(6*u)*.5)*a)
  }
  if(!portrait){
   p[0].x-=w*.36*(1-stillMix)
   p[0].y+=h*.56*stillMix
  }
  prev.copy(p[0])
  const r=Math.max(1.2,.00122*w)
  for(let j=0;j<=N;j++){
   threadPath.getPoint(j/N,v)
   const dx=v.x-prev.x,dy=v.y-prev.y,len=Math.hypot(dx,dy)||1
   positions.setXYZ(2*j,v.x-r*dy/len,v.y+r*dx/len,v.z)
   positions.setXYZ(2*j+1,v.x+r*dy/len,v.y-r*dx/len,v.z)
   prev.copy(v)
  }
  positions.needsUpdate=true
  const at=reduced.matches?Math.round(progress):progress
  const start=smooth(at*2.6),end=smooth((at-5.55)/.45)
  const j=Math.min(5,Math.floor(at))
  const d=[.29,.39,.37,.32,.35,.3,.34]
  const u=d[j]+(d[j+1]-d[j])*smooth(at-j)
  threadPath.getPoint(u,dot.position)
  mark.style.visibility=at>.002?'hidden':'visible'
  dot.visible=at>.002
  let size=Math.max(6,Math.min(w*.011,15))
  if(at>.002&&at<.4){
   const bb=mark.getBoundingClientRect()
   dot.position.x=dot.position.x*start+(bb.x+bb.width/2-w/2)*(1-start)
   dot.position.y=dot.position.y*start+(h/2-bb.y-bb.height/2)*(1-start)
   size=size*start+bb.width*.5*(1-start)
  }
  contact.classList.toggle('joined',end>.95)
  if(end>0){
   const bb=contact.getBoundingClientRect()
   dot.position.lerp(v.set(bb.left-w/2+bb.width/2,h/2-bb.top-bb.height*.229,50),end)
   size=size*(1-end)+bb.height*.067*end
  }
  // The travelling dot follows the depth of the thread behind the face.
  if(start<1||end>0)dot.position.z=a*1.9
  dot.scale.setScalar(size)
  dot.material=at>.3?coral:dark
 }
 let dpr=Math.min(devicePixelRatio,1.55),last=0,slow=0
 function resize(){
  measure()
  camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(dpr,2100/w))
  renderer.setSize(w,h,false)
 }
 resize();addEventListener('resize',resize)

 function frame(now){
  requestAnimationFrame(frame)
  if(!nav.hidden||document.hidden||reduced.matches&&!dirty||renderer.getContext().isContextLost())return
  if(!dirty&&!reduced.matches&&now-last<14)return
  const dt=Math.min(.15,(now-last)/1000)
  if(last&&dt>.033)slow++;else slow=Math.max(0,slow-1)
  if(slow>7&&dpr>.64){dpr=Math.max(.64,dpr*.8);resize();slow=0}
  last=now
  if(dirty){update();dirty=false}
  const still=reduced.matches,t=still?0:now/1000
  velocity=still?0:velocity*Math.exp(-dt*6)
  const k=still?1:1-Math.exp(-dt*7)
  gazeX+=((still?0:x)-gazeX)*k;gazeY+=((still?0:y)-gazeY)*k
  actions.forEach((n,i)=>actions[i]+=(flags[i]-n)*k)
  sky.style.transform='translate('+gazeX*-.6+'%,'+gazeY*.5+'%)'
  const at=still?Math.round(progress):progress,i=Math.min(5,Math.floor(at)),f=smooth((at-i-.12)/.76)
  const blend=arr=>arr[i]*(1-f)+arr[i+1]*f
  const side=blend([0,1,-1,1,-1,1,-1])
  const transfer=still?0:Math.sin(f*Math.PI)**2
  const a0=portrait?Math.min(.267*w,.155*h):Math.min(w*.127,h*.205)
  const a1=portrait?Math.min(w*.164,h*.085):Math.min(.083*w,.128*h)
  const a=blend([a0,a1*1.18,a1,a1,a1,a1,a1*1.04])*(1+transfer*.43)
  const r=hero.root
  r.scale.setScalar(a)
  const cy=portrait?Math.min(-.015,.26-.273*w/h-.4*a0/h):.07-Math.min(.235,.125*w/h)
  r.position.set(portrait?0:side*w*.26,-transfer*h*.14+h*blend([cy,...(portrait?[-.16,-.19,-.19,-.19,-.19,-.16]:[.145,.094,.094,.094,.094,.075])]),0)
  r.rotation.z=velocity*.056
  r.rotation.y=-.22*side+.31*transfer*(i%2?1:-1)
  const wave=still?0:smooth((t-greet)*2.3)*smooth((greet+2.4-t)*2)
  const lift=Math.max(wave,blend([0,1,.32+.25*actions[0],.68+.26*actions[1],.32+.44*actions[2],.4+.53*actions[3],1]))
  const blink=still?0:Math.exp(-1*(((t%6.35)-4.5)*18)**2)
  hero.pose(t,.68*gazeX-.29*side,.6*gazeY-.62*velocity,lift,blend([0,.87,actions[0],1-actions[1],actions[2],.8*actions[3],.85]),blink)
  drawThread(t,side,a)
  renderProps(at,t,actions,r,a)
  backdrop(at,t,transfer,r.position,a,portrait)
  renderer.render(scene,camera)
 }
 frame(0)
}
try{start()}catch(e){console.warn(e);document.body.classList.add('lite');onresize=measure;addEventListener('scroll',update);update()}
