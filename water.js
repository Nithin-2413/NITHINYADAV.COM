import * as T from 'three'
import {mesh,smooth} from './backdrop'
const waves=`
float wave(vec2 p,float t){
 return .086*sin(p.x*.78+p.y*1.63-t*1.48)+.044*sin(p.y*2.5-p.x*1.4-t*2.27)+.026*sin(dot(p,vec2(2.2,3.3))+t*1.14);
}
float ripples(vec2 p,float t){
 return wave(p,t)+.014*sin(p.x*6.2+p.y*9.1+t)+.008*sin(p.y*19.+sin(p.x*9.+t*1.6)*2.-t*2.)+.004*sin(p.y*27.+sin(p.x*19.)*3.+t*3.);
}`
export function surface(scene,renderer,clock){
 const uniforms={clock,phase:{value:0},eye:{value:0},image:{value:null},resolution:{value:new T.Vector2()}}
 const water=mesh(scene,new T.PlaneGeometry(136,118,168,196).rotateX(-Math.PI/2).translate(0,0,-52),
  new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,forceSinglePass:true,
   vertexShader:`uniform float clock;varying vec3 world; ${waves}
    void main(){world=position;world.y+=wave(world.xz,clock);gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
   fragmentShader:`uniform float clock,phase;varying vec3 world;${waves}
   void main(){
    vec2 p=world.xz;
    float d=length(cameraPosition-world),w=ripples(p,clock);
    vec3 n=normalize(vec3(w-ripples(p+vec2(.03,0.),clock),.03,w-ripples(p+vec2(0.,.03),clock)));
    vec3 eye=normalize(cameraPosition-world);
    vec3 r=reflect(-eye,n);
    float fresnel=pow(1.-abs(dot(eye,n)),3.);
    float glitter=pow(max(0.,dot(r,normalize(vec3(.34,.43,-1.)))),175.);
    float edge=p.y+.5*sin(.46*p.x)+.3*sin(p.x)-world.y*6.8;
    float foam=smoothstep(-2.,.3,edge+sin(w*53.)*.32+sin(p.x*11.)*.12);
    float sun=pow(max(r.y,.0),2.);
    vec3 base=mix(vec3(.055,.77,.661),vec3(.002,.227,.406),smoothstep(.5,30.,-edge));
    vec3 c=mix(base,vec3(.91,.98,1.),.57*fresnel+sun*.26);
    c=mix(c,vec3(.93,1.,1.),foam)+vec3(glitter*2.6);
    if(!gl_FrontFacing)c=mix(vec3(.005,.24,.43),vec3(.32,.86,.99),.32+smoothstep(.22,.7,abs(r.y))*.51);
    c=mix(c,vec3(.587,.849,.975),smoothstep(34.,87.,d));
    gl_FragColor=vec4(c,(smoothstep(3.33,3.85,phase)*(1.-smoothstep(4.01,4.48,phase)))*smoothstep(.56,2.25,d));
    #include <colorspace_fragment>
   }`
  }))
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:true})
 target.texture.colorSpace=T.SRGBColorSpace
 const post=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const quad=mesh(post,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 v;uniform float clock,phase,eye;uniform sampler2D image;uniform vec2 resolution;
  ${waves}
  void main(){
   vec2 uv=v;
   float t=clock;
   float deep=smoothstep(5.96,6.95,phase);
   float crossing=1.-smoothstep(.01,.47,abs(phase-4.));
   float line=.5-eye*.58+crossing*(wave(vec2(uv.x*5.,t*.15),t)*.53+.013*sin(uv.x*30.+t*4.));
   float delta=uv.y-line;
   float underwater=1.-smoothstep(-.013,.004,delta);
   float meniscus=exp(-abs(delta)*49.)*crossing;
   float liquid=underwater*(1.-deep);
   vec2 drift=vec2(sin(uv.y*24.+t)+sin(uv.y*8.+uv.x*13.-t),cos(uv.x*13.+t)+sin(uv.y*7.-t));
   uv+=drift*(.0011*liquid+.011*meniscus)+vec2(.0,.048*meniscus);
   vec3 c=texture2D(image,clamp(uv,.001,.999)).rgb;
   c=mix(c,vec3(.01,.32,.45),.27*crossing*underwater);
   c+=vec3(.43,.8,.91)*meniscus*(.52+.28*sin(delta*181.));
   float s=(v.x-.74)/(1.37-v.y);
   float rays=pow(.5+.5*cos(s*54.+.57*sin(9.*s+t*.43)+.67*sin(s*16.-t*.51)),5.)*.47+pow(.5+.5*cos(91.*s+t*.27),3.)*.22;
   float l=rays*pow(v.y,.87)*(.4+.6*(1.-abs(v.x-.66)));
   c+=vec3(.24,.63,.84)*l*.16*liquid;
   vec2 p=vec2(v.x*resolution.x/resolution.y,v.y)*12.;
   float a=sin(p.x+sin(p.y+t*.69))+cos(p.y*1.23+sin(p.x-t*.77));
   float b=sin(p.x*.92+sin(p.y*.75-t*.65))+cos(p.y+sin(p.x+t*.49));
   float caustic=pow(max(0.,1.-.69*abs(a+b)),8.);
   c*=1.+liquid*caustic*.118;
   c+=vec3(.02,.19,.22)*deep*pow(max(.0,1.-distance(v,vec2(.24,.51))),6.);
   c*=1.-smoothstep(.3,.88,length(v-.5))*.38;
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }))
 quad.frustumCulled=false
 return function draw(p,camera){
  uniforms.phase.value=p;uniforms.eye.value=camera.position.y
  water.material.uniforms.phase.value=p;water.visible=p>3.33&&p<4.47
  if(p<3.52){renderer.render(scene,camera);return}
  renderer.getDrawingBufferSize(uniforms.resolution.value)
  const {x,y}=uniforms.resolution.value
  if(target.width!==x||target.height!==y)target.setSize(x,y)
  renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null)
  uniforms.image.value=target.texture;renderer.render(post,lens)
 }
}
