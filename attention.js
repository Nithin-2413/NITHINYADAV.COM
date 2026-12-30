import {MathUtils,Vector3} from 'three'

// Analytic critically damped response. Independent of frame rate, no overshoot
// when a trackpad changes direction and no simulation backlog on tab resume.
function spring(){
 let value=0,velocity=0
 return (goal,rate,dt)=>{
  const gap=value-goal,delta=velocity+rate*gap,decay=Math.exp(-dt*rate)
  value=goal+(gap+delta*dt)*decay
  velocity=(velocity-rate*delta*dt)*decay
  return value
 }
}

export function attention(position){
 const [eyeX,eyeY,yaw,pitch,tilt,lean,left,right,open]=Array.from({length:9},spring)
 const pivot=new Vector3()
 let x=0,y=0,last=-100,leave=-100,start=-100
 const smooth=(a,b,t)=>MathUtils.smoothstep(t,a,b)
 const now=()=>performance.now()/1000
 function track(e){
  if(position()>.24&&position()<5.76)return
  if(e.target.closest('a,button:not(#wave),dialog,nav,header'))return
  if(now()-last>1.8)start=now()
  x=e.clientX;y=e.clientY;last=now()
 }
 function release(){
  if(now()-last<2)leave=now()
  last=-100
 }
 document.addEventListener('pointermove',track,{passive:true})
 document.addEventListener('pointerdown',track,{passive:true})
 document.addEventListener('pointerleave',release)
 window.addEventListener('blur',release)
 return (root,cam,p,t,dt,still)=>{
  const gate=1-smooth(.044,.23,Math.min(p,6-p))
  if(!gate||still){
   if(last>-100){
    for(const channel of [eyeX,eyeY,yaw,pitch,tilt,lean,left,right,open])channel(0,30,2)
    last=-100
   }
   return null
  }
  cam.updateMatrixWorld()
  pivot.copy(root.position).project(cam)
  const dx=(x/innerWidth-.5-pivot.x*.5)*cam.aspect
  const dy=.5-y/innerHeight-pivot.y*.5

  const age=t-last,drift=t-leave
  const activity=(1-smooth(.88,2.64,age))*gate
  const a=still?0:activity
  const search=still?0:Math.sin(drift*3.6)*smooth(0,.4,drift)*(1-smooth(.44,1.55,drift))
  const h=Math.tanh(dx*4)*a+search*.24,v=Math.tanh(dy*4)*a
  const near=(1-smooth(.25,.54,Math.hypot(dx,dy+.14)))*smooth(.07,.52,t-start)

  const interest=near*a
  const level=interest*(.52+smooth(-.34,.09,dy)*.48)
  const step=dt
  return {
   gate,eye:eyeX(h,24,step),up:eyeY(v,21,step),
   yaw:yaw(h,10,step),pitch:pitch(v,9,step),
   tilt:tilt(h*(.6+near*.4),6,step),lean:lean(h,4.8,step),
   left:left(level*smooth(.01,.18,-dx),6.1,step),
   right:right(level*smooth(.01,.18,dx),6.1,step),
   open:open(interest,4.4,step)
  }
 }
}
