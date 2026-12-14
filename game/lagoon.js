import { T, mesh, v } from './model-kit.js'
import { filmPass } from './sunlight.js'

const skyVertex=`
varying vec3 ray;
void main(){
  ray=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const noise=`
float hash(vec2 q){
  vec3 p=fract(q.xyx*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float field(vec2 p){
  vec2 i=floor(p),s=fract(p);
  vec2 u=s*s*(3.-2.*s);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),
    mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
}`
const skyFragment=`
uniform vec3 sun,zenith,horizon,halo;
uniform float time,evening,storm,flash,aurora,ash;
varying vec3 ray;
`+noise+`
float billow(vec2 p){
  float f=0.,amplitude=.543;
  for(int i=0;i<7;i++){
    f+=field(p)*amplitude;
    p=mat2(1.7,1.26,-1.26,1.7)*p+vec2(21.22,-3.17);
    amplitude*=.52;
  }
  return f;
}
void main(){
  vec3 dir=normalize(ray);
  float radius=distance(dir,sun);
  float above=max(.001,dir.y);
  float air=1.-exp(-7.68*above);
  vec3 haze=mix(horizon,vec3(.42,.319,.355),.39*evening);
  vec3 color=mix(haze,zenith,air);
  color+=halo*exp(-radius*3.)*(.36+.32*evening);
  float angle=atan(dir.x,-dir.z);
  vec2 sky=vec2(angle*4.5,log(1.64+above*18.)*5.4);
  sky.x+=time*.005;
  float highCloud=billow(sky*vec2(1.4,3.8)+3.3);
  float wisp=smoothstep(.54,.69,highCloud)*smoothstep(.0,.18,above);
  color=mix(color,mix(vec3(.88,.91,1.),vec3(1.,.36,.19),evening),wisp*.34);
  vec2 pos=sky*vec2(1.35,1.94)+vec2(1.64,5.71);
  float humidity=.52-.075*storm+.08*exp(-radius*3.5);
  float cloud=billow(pos);
  float shadow=billow(pos+vec2(.053*sign(sun.x-dir.x),-.16));
  float mask=smoothstep(humidity-.037,humidity+.039,cloud)*smoothstep(.016,.085,above);
  float rim=clamp(5.5*(cloud-shadow),0.,1.);
  float light=clamp((.74-cloud)*2.1,0.,1.);
  vec3 cloudDark=mix(vec3(.138,.221,.368),vec3(.071,.077,.153),evening);
  vec3 cloudLit=mix(vec3(.963,.939,.827),vec3(.93,.279,.113),evening);
  vec3 cover=mix(cloudDark,cloudLit,light);
  cover+=halo*(.84*rim+.17)*exp(-2.3*radius);
  color=mix(color,cover,mask*.88);
  color+=halo*(.42*exp(-radius*8.)+1.33*exp(-radius*27.));
  color=mix(color,vec3(1.7,1.44,.97),1.-smoothstep(.037,.0386,radius));
  if(storm>.0){
    vec2 p=vec2(dir.x,dir.z)/(.125+max(.0,dir.y))*2.29+vec2(.038*time,0.);
    float banks=billow(p+vec2(3.17,0.));
    float layers=billow(p*2.4+vec2(banks+time*.034,.12));
    float channel=distance(vec2(dir.x,dir.y)*vec2(.55,1.),vec2(.04,.059));
    float thickness=smoothstep(.03,.33,above+.353*(banks-.5)+.26*(layers-.46));
    float flare=exp(-channel*5.7)*(.51+flash*.86);
    vec3 clouds=mix(vec3(.012,.031,.065),vec3(.202,.304,.34),1.-smoothstep(.29,.64,banks*.65+layers*.35));
    clouds*=1.-.72*thickness;
    clouds+=vec3(.14,.25,.31)*layers*flare;
    clouds+=vec3(.63,.8,.91)*flash*exp(-channel*8.5)*(1.-smoothstep(.38,.775,layers))*.85;
    vec3 shaft=mix(vec3(.074,.168,.213),vec3(.42,.671,.76),exp(-5.2*channel));
    shaft*=.57+flash*.61;
    clouds=mix(shaft,clouds,smoothstep(-.024,.083,above+(.48-layers)*.122+(.43-banks)*.048));
    clouds+=vec3(1.,.409,.125)*evening*exp(-channel*7.)*(1.-smoothstep(.06,.22,above))*.58;
    float anvil=smoothstep(.19,.38,above+(.54*layers+.46*banks-.5)*.25);
    clouds*=1.-anvil*.53;
    clouds+=vec3(.13,.23,.29)*flash*pow(max(0.,1.-abs(dir.x+.101)*4.),4.)*layers;
    color=mix(color,clouds,storm);
  }
  if(aurora>.01){
    float stars=pow(hash(floor(vec2(angle,dir.y)*901.)),399.)*smoothstep(.071,.25,above);
    float ripple=sin(7.*angle+time*.143)+.421*sin(13.*angle-time*.251);
    float arch=.128+.069*ripple;
    float veil=exp(-max(.0,above-arch)*10.)*smoothstep(arch-.031,arch+.016,above);
    float ray=field(vec2((angle+above*.19)*134.,time*.286));
    vec3 polar=mix(vec3(.026,.78,.46),vec3(.33,.1,.47),smoothstep(.061,.16,above-arch));
    vec3 night=mix(vec3(.012,.036,.135),vec3(.083,.254,.378),exp(-8.*above));
    night+=stars*vec3(.79,.891,1.)+polar*veil*(.16+.83*ray);
    night+=polar*exp(-abs(above-arch)*19.)*.136;
    night+=vec3(.461,.511,.852)*highCloud*.022;
    night+=vec3(.49,.761,.824)*exp(-radius*23.);
    night=mix(night,vec3(.91,.994,1.06),1.-smoothstep(.024,.026,radius));
    color=mix(color,night,aurora);
  }
  color=mix(color,color*vec3(1.37,.69,.44)+vec3(.13,.021,.012)*exp(-above*7.),ash);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`
const waterVertex=`
uniform float time,swell;
uniform vec3 impact;
varying vec3 wPos,nWave;
varying float crest;
void seaWave(inout vec3 p,inout vec3 a,inout vec3 b,vec2 dir,float len,float steep,float speed){
  float k=6.283185/len;
  vec2 d=normalize(dir);
  float angle=k*dot(d,position.xz)-time*speed*sqrt(9.81*k);
  float s=sin(angle),c=cos(angle);
  p+=steep/k*vec3(d.x*c,s,d.y*c);
  vec3 slope=steep*vec3(-d.x*s,c,-d.y*s);
  a+=slope*d.x;
  b+=slope*d.y;
  crest+=steep*s;
}
void main(){
  vec3 w=(modelMatrix*vec4(position,1.)).xyz;
  crest=0.;
  vec3 a=vec3(1.,0.,0.),b=vec3(0.,0.,1.);
  seaWave(w,a,b,vec2(.42,.91),7.94,.082*swell,.74);
  seaWave(w,a,b,vec2(-.92,.87),4.87,.081*swell,.82);
  seaWave(w,a,b,vec2(.91,.16),2.37,.084*swell,.78);
  seaWave(w,a,b,vec2(-.15,.96),1.67,.091*swell,.655);
  seaWave(w,a,b,vec2(.86,.48),.77,.055*swell,.69);
  seaWave(w,a,b,vec2(-.28,1.),16.91,.041*swell,.756);
  float r=distance(w.xz,impact.xz);
  w.y+=impact.y*.203*sin(r*9.-time*9.6)*exp(-.95*r);
  nWave=normalize(cross(b,a));
  wPos=w;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`
const waterFragment=`
uniform vec3 nearTint,deepTint,sun,halo,zenith,impact,keel;
uniform sampler2D coast,mirror,depthMap;
uniform vec2 screenSize;
uniform float time,swell,nearClip,farClip,evening,storm;
uniform mat4 reflector;
varying vec3 wPos,nWave;
varying float crest;
`+noise+`
float linearDepth(float d){
  return nearClip*farClip/(farClip-d*(farClip-nearClip));
}
float ridges(vec2 p,float tm){
  float n=field(p*vec2(1.6,2.6)+vec2(tm*.4,tm))-.5;
  n+=(field(p*vec2(3.6,7.35)-vec2(.14*tm,tm))-.5)*.48;
  n+=(field(p*vec2(8.,13.)+vec2(tm,-.12*tm))-.5)*.26;
  n+=(field(p*vec2(14.,25.)+vec2(.4*tm,.98*tm))-.5)*.132;
  n+=(field(p*vec2(39.,42.)-vec2(.41*tm,tm))-.5)*.076;
  return n;
}
void main(){
  vec2 uv=gl_FragCoord.xy/screenSize;
  vec2 point=wPos.xz;
  vec3 eye=cameraPosition-wPos;
  float dist=length(eye);
  vec3 V=eye/dist;
  float tm=time*.49;
  float local=ridges(point,tm);
  float r=distance(point,impact.xz);
  vec2 shift=vec2(local-ridges(point+vec2(.047,0.),tm),local-ridges(point+vec2(0.,.047),tm));
  shift*=vec2(.96,.67)*swell;
  shift+=impact.y*.28*cos(r*9.-time*9.6)*exp(-.81*r)*(point-impact.xz)/max(.1,r);
  vec3 N=normalize(nWave+vec3(shift.x,0.,shift.y)*min(1.,15./dist));
  float facing=abs(dot(N,V));
  vec4 projected=reflector*vec4(wPos,1.);
  vec2 refl=.5+.5*projected.xy/projected.w;
  refl+=vec2(.37,.53)*N.xz;
  vec3 sky=texture2D(mirror,clamp(refl,.001,.999)).rgb;
  float plane=linearDepth(gl_FragCoord.z);
  float path=max(0.,linearDepth(texture2D(depthMap,uv).x)-plane);
  vec2 bend=uv+vec2(.031,.042)*shift*min(3.,path);
  float warped=linearDepth(texture2D(depthMap,bend).x)-plane;
  if(warped<0.)bend=uv;
  vec3 floorColor=texture2D(coast,bend).rgb;
  vec3 water=mix(nearTint,deepTint,smoothstep(.35,11.,path+dist*.17+local*1.7));
  float shallow=exp(-.332*path);
  float facingSun=pow(max(.0,dot(normalize(-V.xz),normalize(sun.xz))),7.);
  float ridge=clamp(crest+local*.172+.27,0.,1.);
  vec3 under=mix(water,floorColor*vec3(.51,.91,.903),.71*shallow);
  under+=nearTint*ridge*(.39+.67*facingSun)*(.28+.72*shallow);
  float fresnel=.049+.667*pow(1.-facing,4.37);
  vec3 rgb=mix(under,sky,fresnel);
  vec3 bounce=reflect(-V,N);
  float glint=max(0.,dot(bounce,sun));
  rgb+=halo*(pow(glint,95.)*.158+pow(glint,1421.)*3.2);
  float detail=field(point*16.+local*2.+time*.2)+field(point*vec2(5.,9.)+tm);
  float foam=(1.-smoothstep(.036,.43,abs(path)+local*.32))*smoothstep(.48,1.02,detail);
  float splash=sin(12.*r-7.7*time+local*4.);
  float wake=(.31+smoothstep(.25,.89,splash))*impact.y*exp(-.76*r)*smoothstep(.47,1.2,detail);
  vec2 turn=mat2(.95,.31,-.31,.95)*(point-keel.xz);
  float contact=length(turn*vec2(.424,1.21));
  float bow=exp(-abs(contact-.99-.26*local)*5.)*keel.y*smoothstep(.41,1.14,detail);
  float wakeWidth=abs(turn.y)-1.2-.14*turn.x-.21*local;
  float ribbon=exp(-wakeWidth*wakeWidth*5.7);
  bow+=ribbon*smoothstep(-3.,.1,turn.x)*(1.-smoothstep(1.4,6.,turn.x))*.62*smoothstep(.89,1.41,detail)*keel.y;
  rgb*=1.-keel.y*.43*exp(-1.53*contact*contact);
  float chop=smoothstep(.46,.77,crest+.16*detail+.08*local)*.54;
  vec3 froth=mix(vec3(.71,.968,1.),vec3(1.,.642,.41),evening*.46);
  if(storm>0.){
    rgb=mix(rgb,rgb*vec3(.39,.55,.72)+vec3(.002,.01,.017),storm);
    rgb+=vec3(.007,.062,.071)*smoothstep(.08,.51,crest+.13*local)*storm;
    float silver=pow(max(0.,dot(bounce,normalize(vec3(-.19,.25,-1.)))),71.);
    rgb+=vec3(.168,.287,.351)*silver*storm;
    froth=mix(froth,vec3(.41,.632,.706),storm);
  }
  float windStreaks=field(point*vec2(1.3,10.)+vec2(2.*time,local));
  float crestFoam=smoothstep(.278,.62,crest)*smoothstep(.73,1.46,detail-.21+windStreaks);
  rgb=mix(rgb,froth,clamp(foam*.83+wake*1.41+bow*.918+chop+.366*crestFoam,0.,1.));
  rgb=mix(rgb,zenith,smoothstep(34.,85.,dist)*.65);
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
}`

const horizons=[
  [0x385d84,0xffba82,0xffa448,0x088782,0x073058],
  [0x156ca1,0xa6e0ff,0xffebbf,0x089f9f,0x04395b],
  [0x213b62,0xf8a063,0xff7b29,0x0b6d78,0x052041]
]
const swellFor=day=>day.sky===1?.84:day.sky===2?2.16:1.3
const oceanWaves=[
  [.42,.91,7.94,.082,.74],[-.92,.87,4.87,.081,.82],[.91,.16,2.37,.084,.78],
  [-.15,.96,1.67,.091,.655],[.86,.48,.77,.055,.69],[-.28,1,16.91,.041,.756]
]
// Recover the undisplaced horizontal position before sampling the same six
// Gerstner waves as the surface. Averaging keel stations damps wavelets.
export function seaHeight(x,z,day,t){
  const swell=swellFor(day)
  let a=x,b=z,y=0
  for(let i=0;i<2;i++){
    let ax=0,bz=0
    y=0
    for(const [u,w,len,steep,speed] of oceanWaves){
      const k=6.283185/len
      const magnitude=Math.hypot(u,w)
      const phase=k*(u*a+w*b)/magnitude-t*speed*Math.sqrt(9.81*k)
      const r=steep*swell/k
      const advance=r*Math.cos(phase)/magnitude
      ax+=u*advance
      bz+=w*advance
      y+=r*Math.sin(phase)
    }
    a=x-ax;b=z-bz
  }
  return y
}
export function floatHull(boat,day,t,heel){
  const x=boat.position.x,z=boat.position.z
  const u=Math.cos(boat.rotation.y),b=-Math.sin(boat.rotation.y)
  const h=(s,q)=>seaHeight(x+s*u-q*b,z+s*b+q*u,day,t-.125)
  const bow=h(-4.2,0),stern=h(.3,0)
  const left=h(-1.6,-.894),right=h(-1.6,.894)
  const pitch=Math.atan((stern-bow)/4.5)
  const roll=Math.atan((left-right)/1.788)
  boat.rotation.z=.74*pitch-heel+.011*Math.sin(1.937*t)
  boat.rotation.x=.57*roll+.017*Math.sin(1.464*t)
  boat.position.y=.37*stern+.11*bow+.235*(left+right)+1.24*boat.rotation.z-.012
}
function target(width,height,depth){
  const out=new T.WebGLRenderTarget(width,height,{depthBuffer:true})
  if(depth)out.depthTexture=new T.DepthTexture(width,height,T.UnsignedIntType)
  return out
}
export function lagoon(world,renderer){
  const finish=filmPass(renderer)
  const refraction=target(1024,576,true)
  const reflection=target(768,432,false)
  const mirrorEye=new T.PerspectiveCamera()
  const props={
    screenSize:new T.Vector2(1280,720),coast:refraction.texture,depthMap:refraction.depthTexture,
    mirror:reflection.texture,reflector:new T.Matrix4(),time:0,nearClip:.1,farClip:130,
    sun:v(0,.14,-1),halo:new T.Color(),zenith:new T.Color(),horizon:new T.Color(),
    nearTint:new T.Color(),deepTint:new T.Color(),impact:v(),keel:v(),swell:1,storm:0,evening:0,flash:0,aurora:0,ash:0
  }
  const uniforms=Object.fromEntries(Object.entries(props).map(([key,value])=>[key,{value}]))
  const sky=mesh(world,new T.SphereGeometry(108,42,20),new T.ShaderMaterial({
    uniforms,vertexShader:skyVertex,fragmentShader:skyFragment,side:T.BackSide,depthWrite:false
  }))
  sky.castShadow=false
  sky.frustumCulled=false
  sky.renderOrder=-10
  const grid=new T.PlaneGeometry(2,2,256,276).rotateX(-Math.PI/2)
  const position=grid.attributes.position
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i)
    position.setXYZ(i,12*x+92*x**5,0,14*z+93*z**5)
  }
  const water=mesh(world,grid,new T.ShaderMaterial({
    uniforms,vertexShader:waterVertex,fragmentShader:waterFragment,side:T.DoubleSide
  }))
  water.castShadow=false
  water.frustumCulled=false
  function light(day,t,cam,foam,boat,flash=0){
    const [skyColor,line,halo,shoal,deep]=horizons[day.tide]
    props.zenith.set(skyColor)
    props.horizon.set(line)
    props.halo.set(halo)
    props.nearTint.set(shoal)
    props.deepTint.set(deep)
    const ice=day.site===2
    const sunset=day.tide===2
    const casting=cam.fov===47
    const horizonX=casting?day.site===3?.29:day.site===2?.814:.645:-.081
    const sunY=casting?[.104,.19,.077][day.tide]:[.102,.297,.076][day.tide]
    props.sun.set(horizonX,sunY,-1).normalize()
    props.impact.copy(foam)
    props.keel.copy(boat)
    props.screenSize.set(renderer.domElement.width,renderer.domElement.height)
    uniforms.swell.value=swellFor(day)
    uniforms.evening.value=[.62,0,1][day.tide]
    uniforms.storm.value=day.sky===2?1:0
    uniforms.aurora.value=ice&&sunset?(day.sky===2?.34:1):0
    uniforms.ash.value=day.site===7?.884:0
    if(ice){
      props.nearTint.set(0x267b94)
      props.deepTint.set(0x0e304b)
      if(sunset){
        props.halo.set(0x6ce2ed)
        props.zenith.set(0x0b2e52)
      }
    }
    if(day.site===3){
      props.nearTint.set(0x029492)
      props.deepTint.set(0x044366)
    }
    if(day.site===6){
      props.nearTint.set(0x396852)
      props.deepTint.set(0x0c352e)
      props.horizon.set(0xe5a45c)
    }
    if(day.site===7){
      props.nearTint.set(0x6d4339)
      props.deepTint.set(0x31232c)
    }
    if(day.sky===2){
      props.zenith.set(0x42677c)
      props.nearTint.set(0x096072)
      props.deepTint.set(0x031e37)
      props.halo.set(0x386575).multiplyScalar(.48+flash)
    }
    uniforms.flash.value=flash
    uniforms.time.value=t
    uniforms.nearClip.value=cam.near
    uniforms.farClip.value=cam.far
    sky.position.copy(cam.position)
  }
  function draw(camera,seaFloor,underwater,depth=0){
    water.visible=false
    sky.visible=!underwater
    if(!underwater){
      renderer.setRenderTarget(refraction)
      renderer.render(world,camera)
      const dir=camera.getWorldDirection(v())
      mirrorEye.copy(camera)
      mirrorEye.position.y*=-1
      dir.y*=-1
      mirrorEye.up.set(0,-1,0)
      mirrorEye.lookAt(mirrorEye.position.clone().add(dir))
      mirrorEye.updateMatrixWorld()
      props.reflector.multiplyMatrices(mirrorEye.projectionMatrix,mirrorEye.matrixWorldInverse)
      seaFloor.visible=false
      renderer.setRenderTarget(reflection)
      renderer.render(world,mirrorEye)
      seaFloor.visible=true
      water.visible=true
    }
    finish(world,camera,uniforms.time.value,underwater,props.sun,props.halo.g<.8,depth)
  }
  return {draw,light}
}
