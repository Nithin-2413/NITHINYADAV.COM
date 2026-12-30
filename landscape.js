import * as T from 'three'

// Screen-space landscape behind the physical camera rig. Travel is driven
// by scroll distance, while the breeze runs independently through the grass.
export function landscape(scene){
 const loader=new T.TextureLoader()
 function photo(url){
  const map=loader.load(url)
  map.colorSpace=T.SRGBColorSpace
  return {value:map}
 }
 const uniforms={
  hill:photo(new URL('./meadow.webp',import.meta.url)),
  peak:photo(new URL('./himalaya.webp',import.meta.url)),
  sky:photo(new URL('./sky.webp',import.meta.url)),
  aspect:{value:1},p:{value:0},time:{value:0}
 }
 const vertexShader='varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,.99999,1.);}'
 const common=`varying vec2 v;
  uniform sampler2D hill,peak,sky;
  uniform float aspect,p,time;
  vec2 crop(float ratio){
   return (v-.5)*vec2(min(1.,aspect/ratio),min(1.,ratio/aspect))+.5;
  }
  float ridge(vec2 q){
   return .035*sin(9.*q.x+2.*q.y)+.029*sin(18.*q.x+q.y)+.014*sin(38.*q.x-2.*q.y);
  }
 `
 function layer(order,fragment){
  const mat=new T.ShaderMaterial({uniforms,vertexShader,transparent:true,depthWrite:false,depthTest:order<0,
    fragmentShader:common+fragment+'\n#include <colorspace_fragment>\n}'})
  const m=new T.Mesh(new T.PlaneGeometry(2,2),mat)
  m.renderOrder=order;m.frustumCulled=false;scene.add(m);return m
 }
 const scape=layer(-100,`
 void main(){
  float last=smoothstep(5.50,5.98,p);
  float progress=mix(p,1.,last);
  float x=v.x;
  float y=v.y+ridge(v);
  float reveal=smoothstep(.12,.37,progress-.12*(y-.5));
  float meadow=smoothstep(.66,.89,progress-.18*(y-.5));
  vec2 uv=crop(1.51);
  float push=clamp((progress-.15)*1.43,0.,1.);
  uv=(uv-.5)*(.976-.205*push)+.5;
  uv.x+=.065*(push-.25)+.008*sin(time*.13);
  uv.y+=.1-.21*push;
  vec3 summit=texture2D(peak,uv).rgb;
  float mist=1.-smoothstep(.02,.53,y+.022*sin(time*.25+v.x*13.));
  summit=mix(summit*vec3(1.05,1.04,1.02),vec3(.88,.94,1.),mist*.72);
  vec2 field=vec2((v.x-.5)*clamp(aspect/1.78,.68,1.)+.5,v.y);
  float sway=(sin(time*1.6+field.x*12.)+.46*sin(time*2.3+field.x*27.+field.y*5.));
  float grass=1.-smoothstep(.084,.172,field.y);
  float close=pow(abs(field.x-.5)*2.,4.)*(1.-smoothstep(.09,.32,field.y));
  float wind=.0028*grass+.008*close;
  field.x+=wind*sway+.0013*grass*sin(field.x*114.+time*3.);
  field.y+=wind*.24*sin(time*1.5+field.x*24.);
  field.y+=.097*(1.-meadow);
  vec3 flower=texture2D(hill,field).rgb;
  vec3 rgb=mix(summit,flower,meadow);
  float fog=4.*(reveal*(1.-reveal)+meadow*(1.-meadow));
  rgb=mix(rgb,vec3(.91,.965,1.),fog*.65);
  float alpha=max(reveal*(1.-smoothstep(1.19,1.58,p+.1*(y-.5))),smoothstep(5.50,5.89,p+.14*(.5-y)));
  gl_FragColor=vec4(rgb,alpha);
 `)
 // Near cloud bank obscures the feet, then passes across the lens on descent.
 const cloud=layer(100,`
 void main(){
  float lift=smoothstep(.035,.295,p)*(1.-smoothstep(.30,.44,p));
  vec2 q=vec2(.5+(v.x-.5)*(.96-.33*lift)+.008*sin(time*.18),v.y/(1.+1.83*lift));
  float h=v.y+ridge(v)-.82*lift-.11*smoothstep(.35,.46,p);
  float mask=1.-smoothstep(.119,.246,h);
  float alpha=mask*(1.-smoothstep(.68,.88,p))*(1.-.23*lift);
  vec3 col=texture2D(sky,vec2(q.x,q.y)).rgb;
  gl_FragColor=vec4(col,alpha);
 `)
 return (p,t,ar)=>{
  uniforms.p.value=p;uniforms.time.value=t;uniforms.aspect.value=ar
  scape.visible=(p>.03&&p<1.66)||p>5.39
  cloud.visible=p<.88
 }
}
