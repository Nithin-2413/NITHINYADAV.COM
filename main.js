import * as T from 'three'
const $=s=>document.querySelector(s)
const menu=$('#menu'), nav=$('nav'), sound=$('#sound')
function toggle(){
 nav.hidden=!nav.hidden
 menu.setAttribute('aria-expanded',!nav.hidden)
 menu.firstChild.data=nav.hidden?'Menu ':'Close '
 $('main').inert=!nav.hidden
 if(!nav.hidden) scrollTo({top:0,behavior:'instant'})
}
menu.onclick=toggle
nav.onclick=e=>{if(e.target.closest('a'))toggle()}
onkeydown=e=>{if(e.key==='Escape'&&!nav.hidden){toggle();menu.focus()}}
function clock(){
 $('#time').textContent='India, '+new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
}
clock();setInterval(clock,10000)
let audio
function sweep(){
 if(!audio||sound.ariaPressed!=='true')return
 const src=audio.createBufferSource(),buf=audio.createBuffer(1,audio.sampleRate*.45,audio.sampleRate)
 const data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*Math.sin(Math.PI*i/data.length)*.15
 src.buffer=buf
 const filter=audio.createBiquadFilter()
 filter.frequency.setValueAtTime(2400,audio.currentTime)
 filter.frequency.exponentialRampToValueAtTime(150,audio.currentTime+.45)
 src.connect(filter).connect(audio.destination);src.start()
}
sound.onclick=()=>{
 audio??=new AudioContext()
 sound.ariaPressed=String(sound.ariaPressed!=='true')
 $('#sound span').textContent=sound.ariaPressed==='true'?'Sound on':'Sound off'
}
document.addEventListener('click',e=>{if(e.target.closest('button,a,summary'))sweep()})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let target=0,x=0,y=0
document.querySelectorAll('.controls button').forEach((el,i)=>el.onclick=()=>{
 target=(target+(i?1:2))%3
 $('output').value='0'+(target+1)+' / 03'
})
onpointermove=e=>{x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5}
let drag=0,start=null,initial=0
const home=$('#home')
home.onpointerdown=e=>{
 if(e.target.closest('button,a')||e.button!==0)return
 start=e.clientX
 initial=drag
 home.setPointerCapture(e.pointerId)
}
home.onpointermove=e=>{
 if(start!==null)drag=initial+(e.clientX-start)*5/innerWidth
}
home.onlostpointercapture=()=>{start=null}
function create(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 $('#art').append(renderer.domElement)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
 camera.position.z=4
 const label=document.createElement('canvas'),ctx=label.getContext('2d')
 label.width=3500;label.height=800
 ctx.fillStyle='#141412';ctx.font='900 940px Arial';ctx.letterSpacing='-34px'
 const w=ctx.measureText('NITHIN').width
 ctx.scale(3370/w,1);ctx.fillText('NITHIN',0,735)
 const texture=new T.CanvasTexture(label)
 texture.colorSpace=T.SRGBColorSpace
 const title=new T.Mesh(new T.PlaneGeometry(1.87,.427),new T.MeshBasicMaterial({map:texture,alphaTest:.45}))
 scene.add(title)
 const count=160,disc=new T.SphereGeometry(1,40,16)
 const metal=new T.ShaderMaterial({
 vertexShader:`varying vec3 N; varying float r;
 void main(){
 mat3 m=mat3(instanceMatrix);
 N=normalMatrix*m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
 r=length(position.xy);
 gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`,
 fragmentShader:`varying vec3 N; varying float r;
 void main(){
 vec3 n=normalize(N),v=reflect(vec3(0.,0.,-1.),n);
 float a=v.y+.37*v.x+.22*sin(v.z*4.+v.x*2.);
 float l=.08+.73*smoothstep(-.1,.16,a)+.55*exp(-pow(abs(a+.54)*7.,2.));
 l+=.4*exp(-pow(abs(a-.13)*28.,2.))-.58*smoothstep(.7,1.,a);
 l+=.16*cos(v.x*9.+v.z*4.);
 l*=.24+.78*smoothstep(.72,1.,r);
 l+=.46*pow(1.-abs(n.z),3.);
 gl_FragColor=vec4(vec3(.99,1.,1.035)*max(.045,l),1.);
 }`
 })
 const ring=new T.InstancedMesh(disc,metal,count)
 ring.frustumCulled=false
 scene.add(ring)
 function resize(){
 const h=$('#home').offsetHeight,w=innerWidth
 camera.top=h/w;camera.bottom=-h/w;camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
 renderer.setSize(w,h)
 }
 resize();addEventListener('resize',resize)
 const obj=new T.Object3D(),p=new T.Vector3(),q=p.clone(),weights=[1,0,0]
 const {sin,cos}=Math
 let t=0,last=0,rendered=''
 function curve(a,out){
 const [u,v,w]=weights
 return out.set(
 u*.55*cos(a)+v*.45*sin(2*a)+w*(.33+.12*cos(3*a))*cos(a),
 u*(.235*sin(a)+.05*sin(2*a+t))+v*.29*sin(a)+w*(.33+.12*cos(3*a))*sin(a),
 u*(-.26*sin(a)+.09*cos(2*a+t))+v*.26*cos(a)+w*.23*sin(3*a))
 }
 function draw(now){
 requestAnimationFrame(draw)
 if(scrollY>$('#home').offsetHeight||!nav.hidden)return
 const state=[target,drag,camera.top,innerWidth].join()
 if(reduced.matches&&state===rendered)return
 rendered=state
 const dt=Math.min(.05,(now-last)/1000);last=now
 const k=reduced.matches?1:1-Math.exp(-dt*6)
 if(!reduced.matches)t+=dt*.43
 weights.forEach((n,i)=>weights[i]+=((target===i?1:0)-n)*k)
 const scroll=reduced.matches?0:scrollY/innerHeight
 ring.rotation.z=.53+.065*sin(t)+scroll*2
 ring.rotation.y+=((reduced.matches?0:x*.48)+drag-ring.rotation.y)*k
 ring.rotation.x+=((reduced.matches?0:y*.55)-ring.rotation.x)*k
 ring.scale.setScalar(Math.min(1.04,camera.top*1.7)*(1+scroll*.7))
 if(camera.top>1)ring.scale.y*=Math.min(2.1,camera.top)
 ring.position.y=-scroll*camera.top*.84
 title.position.y=scroll*.3
 for(let i=0;i<count;i++){
 const a=i/count*Math.PI*2+t*.042
 curve(a,p);curve(a+.001,q)
 obj.position.copy(p);obj.lookAt(q)
 const radius=.106+.028*cos(3*a+t)+.016*sin(a*2-t)
 obj.scale.set(radius,radius,.0068)
 obj.updateMatrix();ring.setMatrixAt(i,obj.matrix)
 }
 ring.instanceMatrix.needsUpdate=true
 renderer.render(scene,camera)
 }
 draw(0)
 $('h1').style.opacity=0
}
try{create()}catch(e){console.warn(e);$('.controls').hidden=true;$('.controls').style.display='none'}
