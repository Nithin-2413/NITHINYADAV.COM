// Scroll-scrubbable stills, rendered directly from the perspective scene.
// Fetch a neighborhood only. Direction changes and chapter jumps need no replay.
export function movie(host){
 const cache=new Map()
 const image=new Image()
 image.alt=''
 image.className='film'
 host.append(image)
 const embedded=window.__nithinFilm
 let wanted='',applied='',previous=0
 function load(key,immediate){
  if(cache.has(key))return cache.get(key)
  const frame=new Image()
  frame.fetchPriority=immediate?'high':'low'
  frame.onload=()=>{
   if(key===wanted||!applied)show(frame,key)
  }
  frame.src=embedded?.[key]||'./frames/'+key+'.webp'
  if(cache.size>18)cache.delete(cache.keys().next().value)
  cache.set(key,frame)
  return frame
 }
 function show(frame,key){
  if(key===applied)return
  applied=key
  image.src=frame.src
 }
 return (at,portrait,actions,still)=>{
  const folder=portrait?'tall/':'wide/'
  const anchor=Math.round(at)
  const active=Math.abs(at-anchor)<.1&&actions[anchor-2]
  const n=active?120+anchor:still?(at>.31&&at<.72?10:20*anchor):Math.round(at*20)
  if(wanted===folder+n)return
  wanted=folder+n
  const frame=load(wanted,true)
  if(frame.complete&&frame.naturalWidth)show(frame,wanted)
  if(!still&&!active){
   const dir=n>=previous?1:-1
   for(const ahead of [dir,2*dir,-dir,3*dir,4*dir]){
    if(n+ahead>=0&&n+ahead<=120)load(folder+(n+ahead),false)
   }
  }
  previous=n
 }
}
