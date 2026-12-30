import {movie} from './film'
import {surface} from "./water"
import {garden, land} from './backdrop'
import * as T from 'three'
import {character} from './character'
import {marine} from './marine'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const nav=$('nav'),menu=$('#menu'),sound=$('#sound'),world=$('#world')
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
const detail=$('dialog')
$('#case').onclick=()=>detail.showModal()
$('#dismiss').onclick=()=>detail.close()
detail.querySelector('a').onclick=()=>detail.close()
const labels=[['Try a refund request','Reset request'],['Connect sales to delivery','Disconnect tools']]
const examples=[
 'Example · Two orders match. The agent pauses for your review before issuing a refund.',
 'Example · A signed order creates a delivery task and alerts the team. Nobody retypes the brief.'
]
const flags=[0,0]
all('.play:not(#case)').forEach((btn,i)=>{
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
document.addEventListener('focusin',event=>{
 const section=event.target.closest('section')
 if(section&&event.target.matches(':focus-visible')&&Math.abs(section.getBoundingClientRect().top)>h*.18){
  section.scrollIntoView({behavior:'instant'})
 }
})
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
const mix=T.MathUtils.lerp
const base=$('.base'),title=$('h1'),meter=$('.progress')
const pin=$('.finish')
const labels3d=sections.map(s=>s.querySelector('article'))
function update(){
 let i=0
 while(i<6&&scrollY>=offsets[i+1])i++
 progress=i+clamp((scrollY-offsets[i])/(offsets[i+1]-offsets[i]))
 const now=performance.now()
 velocity=reduced.matches?0:T.MathUtils.clamp((scrollY-previousY)/Math.max(now-scrollTime,16)*.42,-1,1)
 previousY=scrollY;scrollTime=now
}
function compose(at){
 const still=reduced.matches
 document.body.classList.toggle('night',at>4.05||(at>.76&&at<2.75))
 title.style.opacity=1-smooth(at/.34)
 if(!still)title.style.transform='translate(-50%,'+(-at*79)+'%) scale('+(1+smooth(at/.5)*.89)+')'
 else title.style.transform=''
 base.style.opacity=1-smooth(at/.18)
 base.style.visibility=at>.3?'hidden':''
 labels3d.forEach((a,j)=>{
  if(!a)return
  const q=at-j
  const k=smooth((Math.abs(q)-.16)/.30)
  a.style.opacity=1-k
  a.style.transform=still?'':'translate3d(0,'+(q*h*.81-Math.sign(q)*k*h*.2)+'px,0) perspective(900px) rotateY('+(j%2?1:-1)*k*29+'deg)'
  a.style.pointerEvents=k<.7?'auto':'none'
 })
 meter.style.transform='scaleX('+at/7+')'
 pin.classList.toggle('joined',at>6.85)
}
let renderFilm
function playFilm(){
 renderFilm??=movie(world)
 document.body.classList.add('lite')
 renderFilm(progress,portrait,reduced.matches)
}
function start(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 world.append(renderer.domElement)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.05,210)
 scene.add(camera)
 const hero=character()
 scene.add(hero.root)
 const ambient=new T.HemisphereLight(0xeef5ff,0xffe8d6,1.71)
 scene.add(ambient)
 function light(c,p,x,y,z){
  const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);return l
 }
 const sun=light(0xfffaf0,1.67,-5,6,4)
 const edge=light(0xc4dfff,1.47,4,4,-4)
 light(0xfff0eb,.62,-5,0,-3)
 const time={value:0}
 const terrain=garden(scene,time),swim=marine(scene,time,terrain.shade),draw=surface(scene,renderer,time)
 scene.fog=new T.FogExp2(0xc2e4fa,.012)
 const label=new Image()
 const graphic=title.querySelector('svg').innerHTML
 const source='<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="713" viewBox="0 -6 963 286" fill="#fffef8">'+$('defs').outerHTML+graphic+'</svg>'
 const map=new T.Texture(label)
 map.colorSpace=T.SRGBColorSpace
 label.onload=()=>{map.needsUpdate=true;dirty=true}
 label.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source)
 T.DefaultLoadingManager.onLoad=()=>{dirty=true;window.loadedTextures=true}
 const name=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,fog:false,depthWrite:false}))
 name.renderOrder=-8
 camera.add(name)
 document.body.classList.add('live')
 // time, camera X/Y/Z, downward pitch, bank, subject horizontal framing, distance, bearing
 const shots=[
  [0,0,65,118,.04,0,0,5.09,-.17],
  [.26,1,61,106,.32,-.07,-.045,4.1,.48],
  [.55,2,41,93,.68,.14,.036,5.4,2.18],
  [.79,0,24,80,.45,.03,.19,6.4,5.05],
  [1,0,15,73,.08,0,.224,5.65,5.92],
  [1.39,-.6,14,65,.18,-.06,.063,4.2,5.01],
  [1.62,-1,11,55,.26,.02,-.04,5.8,3.25],
  [2,0,10,42,.18,0,-.231,5.3,.43],
  [2.39,1,7,29,.24,.07,-.03,5.8,1.59],
  [2.68,0,4,17,.14,-.04,.097,6,3.09],
  [3,0,2.4,8.75,.13,0,.225,5.5,5.73],
  [3.46,-.34,1.22,1.65,.1,.035,.07,5,4.62],
  [3.82,0,.47,-3.5,.017,-.04,-.12,5.65,3.76],
  [4,0,0,-6,0,0,-.19,5.9,4.46],
  [4.42,.3,-3.1,-10.3,.25,.07,.046,6.5,5.94],
  [5,0,-8.5,-16,-.06,0,.223,5.93,5.59],
  [5.46,1,-10.8,-24,.19,-.09,.06,6.4,4.28],
  [6,0,-13,-39,.06,0,-.22,5.02,7.11],
  [6.4,-1,-18,-52,.47,.094,-.04,6.18,8.62],
  [6.7,0,-31,-61,.58,-.052,.122,6.7,11.34],
  [7,0,-43,-71,.04,0,.225,4.48,12.28]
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
 let dpr=Math.min(devicePixelRatio,1.55),slow=0,last=-1,at=0,lost=false
 function resize(){
  measure()
  renderer.setPixelRatio(Math.min(dpr,2300/w))
  renderer.setSize(w,h,false)
 }
 resize();addEventListener('resize',resize)
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;document.body.classList.add('lite')})
 renderer.domElement.addEventListener('webglcontextrestored',()=>{lost=false;document.body.classList.remove('lite');dirty=true})
 const target=new T.Vector3(),cameraVector=new T.Vector3()
 function frame(now,capture){
  if(!capture) requestAnimationFrame(time=>frame(time))
  if(!capture&&(!nav.hidden||document.hidden||reduced.matches&&!dirty))return
  if(!capture&&!dirty&&now-last<14)return
  const dt=Math.min(.14,Math.max(0,now-last)/1000)
  if(dt>.035)slow++;else slow=Math.max(0,slow-1)
  if(!capture&&slow>8&&dpr>.67){dpr=Math.max(.67,dpr*.82);resize();slow=0}
  const still=reduced.matches,t=still?0:now*.001
  if(dirty)update()
  if(capture){progress=at=capture.pos;velocity=0}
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
  gazeX+=((still?0:x)-gazeX)*k;gazeY+=((still?0:y)-gazeY)*k
  velocity=still?0:velocity*Math.exp(-dt*5)

  const pos=still?Math.round(at):at
  const p=pos,ar=w/h
  const ease=(a,b)=>smooth((p-a)/(b-a))
  let [cx,cy,cz,pitch,bank,sx,d,bearing]=track(p)
  const landing=ease(.68,.97),ocean=ease(3.03,3.58),wet=ease(3.71,4.58),abyss=ease(6.25,7)
  const grounded=landing*(1-ocean),floating=1-grounded
  const cross=Math.sin(p*Math.PI)**2
  camera.aspect=ar
  camera.fov=48+cross*8
  camera.updateProjectionMatrix()
  const view=2*Math.tan(camera.fov*Math.PI/360)
  if(portrait){
   sx*=.18
   d*=1.26*Math.max(1,.43/ar)
  }else d*=Math.max(1,1.28/ar)**.56
  const foot=target.set(cx+sx*d*view*ar,0,cz-d)
  foot.y=land(foot.x,foot.z)
  const feet=portrait?.415:.335
  cy=mix(cy,foot.y+d*Math.tan(pitch+Math.atan(feet*view)),grounded)
  camera.position.set(cx+.101*gazeX,cy,cz)
  camera.rotation.set(-pitch+.011*gazeY,.013*gazeX,bank+.018*velocity,'YXZ')
  const size=Math.min(ar*(portrait?.92:.79),1.39)*view*10
  name.visible=p<.47
  name.position.set(0,(portrait?.2:.16)*view*10+p*8,-10+p*12)
  name.scale.set(size,size*286/963,1)
  name.material.opacity=1-ease(.08,.405)
  const night=ease(6,7)
  ambient.intensity=1.56-wet*.52-night*.51
  ambient.color.setRGB(.92-.65*wet, .96-.27*wet,1)
  ambient.groundColor.setRGB(1-wet*.95,.84-wet*.54,.78-wet*.19)
  sun.position.set(-5+Math.sin(p*3)*2.5,6,4)
  sun.intensity=1.81-.4*wet-.37*night
  edge.intensity=1.74+wet*1.31
  edge.color.setRGB(.67-.52*wet,.79,1)
  scene.fog.color.setRGB(.66-.65*wet,.844-wet*.51-night*.28,1-.43*wet-night*.45)
  scene.fog.density=.012+.025*wet-.017*night
  const r=hero.root
  const stroke=wet*(1-abyss),phase=t*2.15+p*7
  const stride=Math.sin(cz*3.26)*grounded*cross+.65*stroke*Math.sin(phase*1.4)
  const height=portrait?-.035:.147
  const headY=mix(portrait?.084:.071,height,ease(.05,.48))+.09*cross+ocean*(.12-.15*wet)+.025*abyss
  const float=cameraVector.set(sx*d*view*ar,headY*d*view+.085*Math.sin(t*1.43+p),-d).applyQuaternion(camera.quaternion).add(camera.position)
  foot.y+=2.32+.043*Math.abs(stride)-.14*Math.exp(-(((p-.969)*23)**2))
  r.position.copy(float).lerp(foot,grounded)
  r.scale.setScalar(.24)
  r.rotation.set(.08*grounded+.17*(1-landing)+stroke*(.45+.52*cross+.14*Math.sin(phase)),bearing,
    velocity*.05+floating*(.11*Math.sin(t*1.04+p*4)-.13)+stride*.038,'YXZ')
  const wave=still?0:smooth((t-greet)*2.8)*smooth((greet+2.6-t)*2)
  const right=Math.max(.95*(1-ease(.07,.5)),.94*abyss,wave)
  const sway=still?0:(.44+wave*.6)*Math.sin(t*2.15+wave*2.38)*right
  const blink=still?0:Math.exp(-Math.pow(((t%6.8)-5.18)*18,2))
  const reach=.1+.25*cross+.4*stroke
  const spread=.055+.45*cross+.33*ocean*(1-abyss)
  const paddle=stroke*.236*Math.sin(phase)
  hero.pose(t,.33*Math.sin(p*3)+.54*gazeX,.32*gazeY-.14*velocity-.24*stroke,
   -.11*Math.cos(p*3),blink,spread+paddle+.06*stride,Math.max(right,spread-paddle-.05*stride),reach,floating,sway,stride)
  time.value=t
  terrain.step(p,t,camera,foot)
  swim(p,t,camera)
  draw(p,camera)
 }
 if(import.meta.env.MODE==='capture'){
  window.renderStill=(pos,act=false)=>{
   frame(1200+pos*2800,{pos,act})
   return renderer.domElement.toDataURL('image/webp',.84)
  }
 }else frame(0)
}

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
