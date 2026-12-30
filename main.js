import {landscape} from './landscape'
import {attention} from './attention'
import {movie} from './film'
import {flight} from "./flight"
import {makeBackdrop} from './backdrop'
import * as T from 'three'
import {character} from './character'
import {makeScenes} from './objects'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const nav=$('nav'),menu=$('#menu'),sound=$('#sound'),world=$('#world'),wash=$('#wash'),sky=$('#sky')
const preference=matchMedia('(prefers-reduced-motion:reduce)')
const reduced={matches:preference.matches}
const motion=$('#motion'),quality=$('#quality')
let lightMode=false
quality.onclick=()=>{
 lightMode=!lightMode
 quality.textContent=lightMode?'Use live rendering':'Use lighter animation'
 quality.setAttribute('aria-pressed',String(lightMode))
 document.body.classList.toggle('lite',lightMode)
 dirty=true
}
$('#enable').onclick=()=>setMotion(false)
function setMotion(value){
 reduced.matches=value
 document.body.classList.toggle('still',value)
 document.documentElement.style.scrollBehavior=value?'auto':'smooth'
 motion.setAttribute('aria-pressed',value)
 motion.textContent=value?'Enable motion':'Reduce motion'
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
let w,h,portrait,offsets,dirty=true,greet=-100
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
onpointerdown=e=>{
 if(progress>5.83&&!e.target.closest('button,a')&&e.clientY>h*.43){
 greet=performance.now()/1000;sweep()
 }
}
const tints=['#b7e1ff','#f9eee2','#96cafe','#10102f','#ffd994','#ade0d5','#c9e8ff'].map(n=>new T.Color(n))
const tint=new T.Color()
const mix=T.MathUtils.lerp
const base=$('.base'),title=$('h1'),meter=$('.progress')
const pin=$('.finish')
const labels3d=sections.map(s=>s.querySelector('article'))
function update(){
 let i=0
 while(i<5&&scrollY>=offsets[i+1])i++
 progress=i+clamp((scrollY-offsets[i])/(offsets[i+1]-offsets[i]))
 const now=performance.now()
 velocity=reduced.matches?0:T.MathUtils.clamp((scrollY-previousY)/Math.max(now-scrollTime,16)*.42,-1,1)
 previousY=scrollY;scrollTime=now
}
function compose(at){
 const still=reduced.matches
 const i=Math.min(5,Math.floor(at)),u=at-i
 const f=smooth((u-.25)/.5)
 const flight=smooth(at*1.7)*smooth((6-at)*1.9)
 const night=Math.abs(3-at)<.447
 document.body.classList.toggle('night',night)
 wash.style.backgroundColor=tint.copy(tints[i]).lerp(tints[i+1],f).getStyle()
 wash.style.opacity=flight*smooth((at-.77)/.28)
 sky.style.setProperty('--climb',smooth(at/.77)*(1-smooth((at-5.25)/.75)))
 title.style.opacity=1-smooth(at/.39)
 if(!still)title.style.transform='translate(-50%,'+(-at*79)+'%) scale('+(1+smooth(at/.5)*.89)+')'
 else title.style.transform=''
 base.style.opacity=1-smooth(at/.18)
 base.style.visibility=at>.3?'hidden':''
 labels3d.forEach((a,j)=>{
  if(!a)return
  const q=at-j
  const k=smooth((Math.abs(q)-.122)/.217)
  a.style.opacity=still?1:1-k
  a.style.transform=still?'':'translate3d(0,'+(q*h*.81-Math.sign(q)*k*h*.2)+'px,0) perspective(900px) rotateY('+(j%2?1:-1)*k*29+'deg)'
  a.style.pointerEvents=still||k<.7?'auto':'none'
 })
 meter.style.transform='scaleX('+at/6+')'
 pin.classList.toggle('joined',at>5.85)
}
let renderFilm
function playFilm(){
 renderFilm??=movie(world)
 document.body.classList.add('lite')
 renderFilm(progress,portrait,flags,reduced.matches)
}
function start(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 world.append(renderer.domElement)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.12,175)
 scene.add(camera)
 const hero=character(),observe=attention(()=>progress),terrain=landscape(scene)
 T.DefaultLoadingManager.onLoad=()=>{dirty=true;window.readyForStills=true}
 scene.add(hero.root)
 const ambient=new T.HemisphereLight(0xeef5ff,0xffe8d6,1.71)
 scene.add(ambient)
 function light(c,p,x,y,z){
  const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);return l
 }
 const sun=light(0xfffaf0,1.67,-5,6,4)
 const edge=light(0xc4dfff,1.47,4,4,-4)
 light(0xfff0eb,.62,-5,0,-3)
 const red=new T.MeshStandardMaterial({color:0xfc3216,roughness:.31})
 const white=new T.MeshStandardMaterial({color:0xf7f8fc,roughness:.5})
 const ink=new T.MeshStandardMaterial({color:0x141628,roughness:.31})
 const props=makeScenes(scene,red,white,ink)
 const backdrop=makeBackdrop(scene),fly=flight(scene,camera)
 // Camera keyframes are focus height, viewing span, azimuth, elevation,
 // normalized lateral and vertical lens shifts, bank, then body bearing.
 const shots=[
  [0,0,22.8,.035,.075,0,.06,0,0],
  [.21,-1.15,12.8,.51,.15,.05,.04,-.022,-.05],
  [.49,-3.52,18.5,2.58,.092,.255,.045,-.02,.04],
  [.68,-3.29,16.3,2.98,.08,.287,.027,0,.05],
  [.84,-2.5,13.8,.92,.138,.251,.027,.015,-.09],
  [1,-4.2,17.5,-.16,.19,.235,-.077,0,-.34],
  [1.36,-3.2,12.2,-1.57,.32,.1,-.04,.18,-.34],
  [1.62,-3.5,17.5,-3.89,.73,-.054,0,-.16,-.47],
  [2,-3.84,17.7,-6.65,.1,-.233,0,-.024,-.12],
  [2.4,-3.46,12.84,-7.46,-.38,-.09,.027,-.17,-.46],
  [2.65,-1.23,6.7,-6.19,-.18,.06,.01,.18,-.28],
  [3,-2.16,10.23,-5.88,.07,.24,-.045,.027,.15],
  [3.46,-3.98,16.3,-5.24,.91,0,0,-.26,.32],
  [3.68,-4.4,13.5,-5.96,1.09,-.083,0,-.04,.1],
  [4,-4.6,16.25,-6.75,.18,-.25,.012,0,-.21],
  [4.38,-4.36,12.6,-7.54,.18,-.077,0,-.19,.14],
  [4.6,-4,15.82,-8.27,.06,.054,0,.21,.28],
  [5,-4.09,16.75,-12.32,.14,.227,-.017,.01,.07],
  [5.36,-3.8,19.2,-12.1,-.47,.11,.09,.19,.56],
  [5.62,-.65,5.38,-11.58,.27,0,-.03,.09,.54],
  [6,-4.2,17.5,-12.46,.19,-.237,-.089,0,.25]
 ]
 const values=[]
 function track(at){
  let j=0
  while(j<shots.length-2 && shots[j+1][0]<at)j++
  const a=shots[j],b=shots[j+1],d=shots[Math.max(j-1,0)],e=shots[Math.min(j+2,shots.length-1)]
  const len=b[0]-a[0],v=(at-a[0])/len
  // Monotone Hermite interpolation prevents the camera crossing an object
  // when an adjacent shot reverses direction.
  for(let k=1;k<a.length;k++){
   const delta=b[k]-a[k]
   const from=(a[k]-d[k])*delta>0?(b[k]-d[k])*len/(b[0]-d[0]):0
   const to=(e[k]-b[k])*delta>0?(e[k]-a[k])*len/(e[0]-a[0]):0
   values[k-1]=mix(a[k],b[k],smooth(v))+v*(1-v)*((1-v)*from-v*to)
  }
  return values
 }
 let dpr=Math.min(devicePixelRatio,1.85),slow=0,last=-1,at=0,lost=false
 function resize(){
  measure()
  renderer.setPixelRatio(Math.min(dpr,3200/w))
  renderer.setSize(w,h,false)
 }
 resize();addEventListener('resize',resize)
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;document.body.classList.add('lite')})
 renderer.domElement.addEventListener('webglcontextrestored',()=>{lost=false;document.body.classList.remove('lite');dirty=true})
 let finalGesture=false
 const target=new T.Vector3(),cameraVector=new T.Vector3()
 function frame(now,capture){
  if(!capture) requestAnimationFrame(time=>frame(time))
  if(!nav.hidden||document.hidden||reduced.matches&&!dirty)return
  if(!capture&&!dirty&&now-last<14)return
  const dt=Math.min(.14,Math.max(0,now-last)/1000)
  if(dt>.035)slow++;else slow=Math.max(0,slow-1)
  if(!capture&&slow>10&&dpr>.95){dpr=Math.max(.95,dpr*.82);resize();slow=0}
  const still=reduced.matches,t=still?0:now*.001
  if(dirty)update()
  if(capture){progress=at=capture.pos;velocity=0;flags.fill(+capture.act);actions.fill(+capture.act)}
  const diff=progress-at
  at=still||last<0||Math.abs(diff)<.001?progress:at+diff*(1-Math.exp(-dt*24))
  if(dirty||diff!==0)compose(at)
  last=now
  if(lost||lightMode){
   if(dirty||diff!==0||!renderFilm)playFilm()
   dirty=false
   return
  }
  dirty=false
  const k=still?1:1-Math.exp(-dt*7.8)

  velocity=still?0:velocity*Math.exp(-dt*5)
  actions.forEach((v,i)=>actions[i]+=(flags[i]-v)*k)
  const pos=still?(at>.31&&at<.72?.5:Math.round(at)):at
  const j=Math.min(5,Math.floor(pos)),f=smooth(pos-j)
  const blend=a=>mix(a[j],a[j+1],f)
  let [height,span,theta,pitch,dx,dy,bank,yaw]=track(pos)
  const ar=w/h
  const crossing=sinPI(f)
  const approach=smooth(pos*1.78)

  if(portrait){
   const px=blend([1,1.82,1.98,1.95,2.03,2.05,1.56])
   span*=mix(1,px*Math.max(1,.456/ar),1-.48*crossing)
   dx*=.07
   span*=1+.088*(1-approach)
   dy=mix(.029,blend([0,-.21,-.22,-.24,-.215,-.219,-.25]),approach)*(1-.86*crossing)
  }else{
   span*=Math.max(1,1.49/ar)**(.78*approach)
   dx*=1+.04*(ar<1.3)
  }
  const fieldShot=smooth((pos-.83)/.17)*(1-smooth((pos-1)/.31))+smooth((pos-5.68)/.32)
  if(portrait){
   const landSpan=26*Math.max(1,.43/ar)
   span=mix(span,landSpan,fieldShot)
   dy=mix(dy,-.164,fieldShot)
   const alpine=smooth((pos-.23)/.2)*(1-smooth((pos-.66)/.18))
   span=mix(span,25,alpine)
   dy=mix(dy,-.124,alpine)
  }
  camera.aspect=ar
  camera.fov=blend([25,31,47,38,45,41,33])+crossing*9
  const view=2*Math.tan(camera.fov*Math.PI/360)
  const distance=span/view
  target.set(0,height,0)
  cameraVector.set(Math.sin(theta)*Math.cos(pitch),Math.sin(pitch),Math.cos(theta)*Math.cos(pitch))
  camera.position.copy(target).addScaledVector(cameraVector,distance)
  camera.lookAt(target)
  camera.rotateZ(bank+.023*velocity)
  camera.setViewOffset(w,h,-dx*w,dy*h,w,h)
  const night=1-smooth((Math.abs(pos-3)-.21)/.65)
  ambient.intensity=1.67-night*.63
  sun.position.set(-5+Math.sin(pos*3)*2.5,6,4)
  edge.intensity=1.58+night*2.3
  edge.color.setRGB(.53+night*.25,.73-night*.29,1)
  const r=hero.root
  const focus=observe(r,camera,pos,t,dt,still||capture)
  const weight=focus?.gate||0
  const shift=(focus?.lean||0)*weight*.041
  r.rotation.set(0,yaw+shift,velocity*.014-shift)
  r.position.set(9.68*shift,0,0)
  if(pos<5.68)finalGesture=false
  if(pos>5.965&&!finalGesture){
   finalGesture=true
   if(!still&&!capture)greet=t
  }
  const wave=still?0:smooth((t-greet)*1.6)*smooth((greet+2.9-t)*1.35)
  const goodbye=smooth((pos-5.68)/.32)
  const right=blend([1,.01,.48,.21,.05,.36,.04])*(1-goodbye)+goodbye*.06
  const sway=still?0:wave*.28*Math.sin((t-greet)*3.7)
  const blink=still||capture?0:Math.exp(-Math.pow((((t+.32*Math.sin(t*.59))%6.8)-5.18)*16,2))
  const look=blend([.06,-.085,.54,-.36,.46,-.55,.02])+.51*(focus?.yaw||0)*weight
  const lean=blend([-.102,-.087,.15,-.13,.08,.2,-.085])-.086*(focus?.tilt||0)*weight
  const left=blend([.01,0,.42+.12*actions[0],.34,0,.3+.32*actions[3],1])
  hero.pose(t,look,.44*(focus?.pitch||0)*weight-.068*velocity+blend([0,.07,.1,.45,-.46,-.04,.08]),lean,blink,
   left,right,blend([.02,.02,.7,.37+.28*actions[1],.6+.3*actions[2],.54,.04]),sway,focus)
  terrain(pos,t,ar)
  backdrop(pos,t,crossing)
  props(pos,t,actions,r,1)
  fly(t,pos,view,ar,portrait,velocity,dx,dy)
  renderer.render(scene,camera)
 }
 if(import.meta.env.MODE==='capture'){
  window.renderStill=(pos,act=false)=>{
   frame(1200+pos*2800,{pos,act})
   return renderer.domElement.toDataURL('image/webp',.84)
  }
 }else frame(0)
}
function sinPI(f){return Math.sin(f*Math.PI)}
try{start()}catch(e){
 console.warn(e)
 quality.hidden=true
 function flat(){
  if(dirty&&nav.hidden){update();compose(progress);playFilm();dirty=false}
  requestAnimationFrame(flat)
 }
 addEventListener('resize',measure)
 flat()
}
