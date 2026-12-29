import * as T from './three.js'
const spot=document.querySelector('#shine'), cv=document.querySelector('#webgl')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
async function start(){
 const res=await fetch('assets/bloom.json')
 const {v,n,i}=await res.json()
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1.04,1.04,1.04,-1.04,.05,10)
 camera.position.z=3
 const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'})
 renderer.setSize(Math.min(1100,Math.max(480,Math.round(innerWidth*.63))),Math.min(1100,Math.max(480,Math.round(innerWidth*.63))),false)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 geo.setIndex(i)
 const mat=new T.ShaderMaterial({
 vertexShader:'varying vec3 N; void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 N;
 float strip(float x,float w){return exp(-x*x/(w*w));}
 void main(){
 vec3 n=normalize(N); vec3 r=reflect(vec3(0.,0.,-1.),n);
 float h=r.y+.14*sin(6.*n.x+n.y)*sin(4.*n.x);
 float m=mix(.69-.46*exp(3.6*min(h,0.)),.36+.61*max(h,0.),smoothstep(.00,.12,h));
 m+=.43*strip(n.x+.47*n.y-.43,.125)+.36*strip(n.x+.48,.117)+.44*strip(n.y-.27*n.x+.64,.088)+.39*pow(1.-max(n.z,0.),3.);
 m-=.22*strip(h+.048,.084);
 vec3 silver=mix(vec3(.1,.08,.145),vec3(.97,.965,1.),clamp(m,.0,1.))+.04*strip(h-.52,.19)*vec3(.6,.8,1.);
 gl_FragColor=vec4(silver,1.);}`})
 const mesh=new T.Mesh(geo,mat);scene.add(mesh)
 let dx=.09,dy=.12,tx=dx,ty=dy,frame
 function draw(){
   frame=0
   dx+=(tx-dx)*.135;dy+=(ty-dy)*.135
   mesh.rotation.set(dy,dx,dx*.38)
   renderer.render(scene,camera)
   if(Math.abs(dx-tx)+Math.abs(dy-ty)>.0005) frame=requestAnimationFrame(draw)
 }
 draw();spot.classList.add('ready')
 cv.addEventListener('webglcontextlost',()=>spot.classList.remove('ready'))
 cv.addEventListener('webglcontextrestored',()=>{draw();spot.classList.add('ready')})
 window.addEventListener('pointermove',e=>{
  if(motion.matches||document.body.dataset.view!=='cover')return
  tx=(e.clientX/innerWidth-.51)*.67;ty=(e.clientY/innerHeight-.51)*.47
  if(!frame)frame=requestAnimationFrame(draw)
 },{passive:true})
}
if(cv.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))start().catch(()=>spot.classList.remove('ready'))
