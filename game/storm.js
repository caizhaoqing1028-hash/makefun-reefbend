import { T, v, mesh, surface, group, rng, tau, sat, mix } from './model-kit.js'

const {sin,cos,PI}=Math
const mistNoise=`
float hash(vec2 p){
  vec3 t=fract(p.xyx*vec3(.1039,.1771,.0987));
  t+=dot(t,t.yzx+39.739);
  return fract((t.x+t.y)*t.z);
}
float waves(vec2 p){
  vec2 s=floor(p),q=fract(p);
  q=q*q*(3.-2.*q);
  return mix(mix(hash(s),hash(s+vec2(1.,0.)),q.x),mix(hash(s+vec2(0.,1.)),hash(s+1.),q.x),q.y);
}
float foam(vec2 p){
  float sum=0.,s=.57;
  for(int j=0;j<5;j++){
    sum+=s*waves(p);
    p=mat2(1.96,-1.093,1.093,1.96)*p+vec2(14.25,11.88);
    s*=.512;
  }
  return sum;
}`

// Gravity acts on a ring of ejecta. Vary azimuth, time and speed within each
// plume so the water separates into sheets, strands, mist and falling beads.
export function whitewater(scene){
  const base=group(scene)
  const rnd=rng(5977)
  const uniforms={clock:{value:0},kick:{value:0},push:{value:0},size:{value:1},gold:{value:0},gale:{value:0}}
  const N=11400
  const data=new Float32Array(N*4)
  for(let i=0;i<N;i++){
    data[i*4]=rnd()*tau
    data[i*4+1]=rnd()
    data[i*4+2]=rnd()
    data[i*4+3]=rnd()
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3))
  geometry.setAttribute('seed',new T.BufferAttribute(data,4))
  const spark=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 seed;
      uniform float clock,kick,push,size,gale;
      varying float alpha,tone,cloudiness;
      void main(){
        float theta=seed.x+.062*sin(clock*4.+seed.y);
        float intensity=seed.z*seed.z;
        float u=fract(seed.y+clock*(.98+seed.w*.47)/sqrt(size));
        float cloud=.61+.23*sin(theta*9.+.33*clock)+.24*sin(21.*theta-1.17);
        float r=.159+u*(.41+seed.w*1.86);
        cloudiness=step(.76,seed.w);
        float y=-.061+4.*u*(1.-u)*(.165+intensity*cloud*1.33)*kick;
        if(cloudiness>.5){
          y*=.81;
          r*=.32+.45*intensity;
        }
        float x=cos(theta)*r+u*(.55*push+gale*.546);
        vec3 disp=vec3(x,y,sin(theta)*r*.71)*size;
        vec4 pos=modelViewMatrix*vec4(disp,1.);
        gl_Position=projectionMatrix*pos;
        float scale=1120.*size/(-pos.z);
        gl_PointSize=mix(clamp((.004+.021*pow(seed.y,7.))*scale,.85,6.),
          clamp((.067+.14*seed.y)*scale*(1.21-intensity*.89),3.,72.),cloudiness);
        alpha=(.4+.54*seed.w)*smoothstep(.01,.16,u)*(1.-smoothstep(.63,1.,u))*min(1.,kick*2.);
        tone=mix(seed.w,.25+intensity*.71,cloudiness);
      }`,
    fragmentShader:mistNoise+`
      uniform float gold;
      varying float alpha,tone,cloudiness;
      void main(){
        float dist=length(gl_PointCoord-.5);
        vec3 bright=mix(vec3(.71,.93,1.),vec3(1.,.85,.66),gold*.63);
        float density=alpha*(1.-smoothstep(.17,.54,dist));
        if(cloudiness>.5){
          float ice=waves(gl_PointCoord*5.+tone*11.);
          float spray=waves(gl_PointCoord*16.+tone*2.);
          density=alpha*.38*smoothstep(.17,.85,spray+.51*ice)*(1.-smoothstep(.03,.49,dist));
          bright*=.38+ice*.43+spray*.46;
        }
        gl_FragColor=vec4(bright*(.43+tone),density);
        #include <colorspace_fragment>
      }`})
  const beads=new T.Points(geometry,spark)
  beads.frustumCulled=false
  beads.renderOrder=3
  base.add(beads)
  const sections=11
  const curtain=surface(28,sections*31,(u,f,i,j)=>{
    const sector=Math.min(sections-1,Math.floor(j/31))
    const y=(j-sector*31)/30
    return [u,y,sector]
  })
  // No triangles between two distinct jets.
  const idx=[]
  for(let j=0;j<sections*31;j++){
    if(j%31===30)continue
    for(let i=0;i<28;i++){
      const k=j*29+i
      idx.push(k,k+1,k+29,k+29,k+1,k+30)
    }
  }
  curtain.setIndex(idx)
  const jets=mesh(base,curtain,new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,depthWrite:false,transparent:true,
    vertexShader:`
      uniform float clock,kick,push,size,gale;
      varying vec3 st;
      varying float lit;
      void main(){
        float i=position.z;
        float a=i*2.398;
        float u=position.x-.5;
        float t=position.y;
        float angle=a+u*(.836+.216*cos(a*3.))*(1.+t*.51);
        float tm=clock/sqrt(size);
        float w=.69+.21*sin(a*4.+tm*6.)+.145*cos(tm*9.+i*7.);
        float h=(.52+.19*cos(a*3.8))*kick;
        float scatter=.17*sin(i+u*4.3+tm*5.6)*cos(u*21.+i*4.+tm*3.5)+.097*cos(46.*u+.51*tm);
        float r=.156+t*t*(.23+w*.38)+.147*t+w*scatter*t;
        float y=-.147+1.29*h*t*(1.44-.52*t)*(w+scatter);
        vec3 pt=vec3(cos(angle)*r+.26*t*push+gale*.31*t*t,y,sin(angle)*r*.74)*size;
        st=position;
        lit=.57+.27*cos(angle+1.)+.24*t+scatter;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
      }`,
    fragmentShader:mistNoise+`
      uniform float clock,gold,size,kick;
      varying vec3 st;
      varying float lit;
      void main(){
        float tm=clock/sqrt(size);
        vec2 p=st.xy*vec2(6.8,3.2)+vec2(8.15*st.z,st.z+tm*-3.3);
        float wash=foam(p);
        float flake=foam(p*4.);
        float threshold=.21+pow(st.y,1.3)*.72+.49*pow(abs(st.x*2.-1.),2.);
        float a=smoothstep(threshold-.07,threshold+.13,wash*.72+flake*.39);
        float edge=smoothstep(.0,.13,st.x)*(1.-smoothstep(.87,1.,st.x))*(1.-smoothstep(.73,1.,st.y));
        vec3 foamLight=mix(vec3(.67,.884,1.),vec3(1.,.836,.641),gold*.61);
        vec3 tint=mix(vec3(.037,.191,.21),foamLight,smoothstep(.26,.73,flake*.65+wash*.61));
        gl_FragColor=vec4(tint*lit,edge*a*.36*min(1.,kick*2.1));
        #include <colorspace_fragment>
      }`
  }))
  jets.castShadow=false
  jets.frustumCulled=false
  jets.renderOrder=1
  return function spray(point,amount,t,direction,size=1,day){
    base.visible=amount>.01
    if(!base.visible)return
    base.position.set(point.x,.02,point.z)
    uniforms.clock.value=t
    uniforms.kick.value=amount
    uniforms.push.value=direction
    uniforms.size.value=size
    uniforms.gale.value=day.sky===2?1:0
    uniforms.gold.value=day.tide===1?0:1
  }
}

// Precomputed vertical forks. The strokes are in the world, reflected by the
// water and obscured by the headlands. Their emission drives the deck light.
function discharge(root,seed){
  const r=rng(seed)
  const points=[]
  function fork(a,b,radius,depth){
    const k=Math.floor(a.distanceTo(b)/.29)+1
    let prev=a
    const wind=r()*21
    for(let i=1;i<=k;i++){
      const t=i/k
      const next=a.clone().lerp(b,t)
      const spread=Math.sqrt(k)*sin(t*PI)*.31
      next.x+=spread*(sin(t*9+wind)*.52+.19*cos(t*31)+.08*sin(t*73)+r()*.115)
      next.z+=spread*(.41*sin(t*16+wind)+r()*.13)
      const width=radius*(1-.37*t)
      const A=prev.toArray(),B=next.toArray()
      const C=[prev.x+width,prev.y,prev.z],D=[next.x+width,next.y,next.z]
      points.push(...A,...B,...C,...B,...D,...C)
      if(depth&&r()<.074&&t<.858){
        const end=next.clone().add(v((r()-.5)*15,-2-r()*6,r()*2))
        fork(next,end,radius*.36,depth-1)
      }
      prev=next
    }
  }
  fork(v(-4,24,0),v(2,0,0),.199,2)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  const crack=mesh(root,geo,new T.MeshBasicMaterial({color:0xe1f5ff,side:T.DoubleSide,transparent:true,depthWrite:false,fog:false}))
  crack.castShadow=false
  return crack
}
export function squall(scene){
  const r=rng(9704)
  const count=3200
  const place=new Float32Array(count*6)
  const offset=new Float32Array(count*2)
  for(let i=0;i<count;i++){
    const p=[r(),r(),r()]
    place.set(p,i*6);place.set(p,i*6+3)
    offset[2*i+1]=1
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(place,3))
  geo.setAttribute('end',new T.BufferAttribute(offset,1))
  const uniforms={clock:{value:0},flash:{value:0},origin:{value:v()},wind:{value:0}}
  const rain=new T.LineSegments(geo,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float clock,wind,flash;
      uniform vec3 origin;
      attribute float end;
      varying float opacity;
      void main(){
        float speed=12.+position.z*5.;
        vec3 p=position;
        float dt=end*(.013+.012*position.x);
        p.x=fract(p.x+clock*wind*speed*.013)+dt*wind*speed*.013;
        p.y=fract(p.y-clock*speed/15.)-dt*speed/15.;
        p.z=fract(p.z-.02*clock)-.02*dt;
        p=(p-.5)*vec3(31.,15.,28.)+origin;
        vec4 pos=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*pos;
        opacity=smoothstep(2.,7.,-pos.z)*(.07+.115*position.y+flash*.042)*(1.-end*.73)*smoothstep(0.,.51,p.y);
      }`,
    fragmentShader:`varying float opacity;void main(){gl_FragColor=vec4(.54,.81,1.,opacity);}`
  }))
  rain.frustumCulled=false
  rain.renderOrder=4
  scene.add(rain)
  const bolt=group(scene)
  const forks=[discharge(bolt,174),discharge(bolt,73),discharge(bolt,1338)]
  const flash=new T.DirectionalLight(0xb4dfff,0)
  flash.position.set(1.7,4,-8)
  scene.add(flash)
  return (day,t,cam,under,strike)=>{
    const wet=day.sky===2&&!under
    rain.visible=wet
    bolt.visible=wet
    flash.intensity=0
    if(!wet)return 0
    const period=t/9.6
    const which=Math.floor(period)%3
    const age=(period%1)*9.6
    const surge=Math.max(strike,.86*sat(1-age/.92))
    const light=surge**1.36
    flash.intensity=light*3.57
    bolt.position.set([-6.4,-4.8,-8.1][which],0,-51)
    forks.forEach((o,i)=>{
      o.visible=light>.025&&i===which
      o.material.opacity=sat(light*1.4)
    })
    uniforms.origin.value.copy(cam.position).add(v(0,3.5,-14))
    uniforms.clock.value=t
    uniforms.flash.value=light
    uniforms.wind.value=day.tide===2?-1:1
    return light
  }
}
