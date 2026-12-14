import { T, v, tau, rng, sat, mix, mesh, ball, curve, group, bake, surface, canvasMap } from './model-kit.js'

const {sin,cos,PI,sqrt}=Math
const spine=[
  [-.248,.0003,.0003,.022],[-.07,.007,.006,.008],[-.009,.012,.011,.001],
  [.012,.022,.016,.002],[.047,.044,.034,.004],[.093,.062,.051,.008],
  [.174,.087,.066,.011],[.269,.103,.078,.012],[.393,.105,.077,.011],
  [.515,.092,.068,.01],[.644,.061,.048,.002],[.751,.033,.027,0],
  [.798,.021,.019,0],[.854,.015,.018,-.002],[.875,.006,.012,0]
]
function contour(x){
  let i=1
  while(i<spine.length-1&&x>spine[i][0])i++
  const a=spine[i-1],b=spine[i]
  const t=sat((x-a[0])/(b[0]-a[0]))
  const shape=[]
  for(let k=1;k<4;k++){
    const m=spine[Math.max(0,i-2)],n=spine[Math.min(spine.length-1,i+1)]
    const l=(b[k]-m[k])*(b[0]-a[0])/(b[0]-m[0])
    const h=(n[k]-a[k])*(b[0]-a[0])/(n[0]-a[0])
    shape.push(a[k]+l*t+((3-2*t)*(b[k]-a[k])+(t-2)*l+(t-1)*h)*t*t)
  }
  return shape
}
export function wetSkin(light,mask,pattern){
  // The blue back faces the sky, the belly picks up the sea. Fresnel highlights
  // follow the eye and the changing normal, including across the fin membrane.
  const material=new T.MeshPhongMaterial({color:light,map:pattern,shininess:117,specular:0x777e8a,side:T.DoubleSide})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 flank;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflank=position;')
    shader.fragmentShader=`varying vec3 flank;
      float wetDot(vec2 p){
        vec3 s=fract(vec3(p.xyx)*vec3(.1172,.173,.091));
        s+=dot(s,s.yzx+23.337);
        return fract((s.x+s.y)*s.z);
      }
      float wetNoise(vec2 uv){
        vec2 p=floor(uv),u=fract(uv);
        u=u*u*(3.-2.*u);
        return mix(mix(wetDot(p),wetDot(p+vec2(1.,0.)),u.x),
        mix(wetDot(p+vec2(0.,1.)),wetDot(p+1.),u.x),u.y);
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 N=normalize(normal);
      vec3 V=normalize(vViewPosition);
      vec2 coord=(flank.xy+flank.zz*vec2(.314,.436))*vec2(132.,160.);
      float grain=wetNoise(coord*.573)*.31+wetNoise(coord*1.34)*.284+wetNoise(coord*3.84)*.291+wetNoise(coord*9.85)*.114;
      float sheen=wetNoise(coord*vec2(1.04,3.46))*wetNoise(coord*vec2(.46,1.91));
      N=normalize(N+vec3((grain-.486)*.093,(sheen-.243)*.071,0.));
      vec3 R=reflect(-V,N);
      float facing=abs(dot(N,V));
      float rim=pow(1.-facing,2.9);
      float spec=max(0.,dot(R,normalize(vec3(-.456,.75,.51))));
      float grains=fract(sin(dot(floor(flank.xy*1467.+flank.zz*1511.),vec2(33.18,47.41)))*4875.);
      float gloss=pow(spec,16.)*.29+pow(spec,148.)*.71;
      vec3 stripe=vec3(.33,.56,.67)*smoothstep(.17,.31,R.y)*(1.-smoothstep(.43,.75,R.y));
      vec3 ambient=mix(vec3(.07,.17,.18),vec3(.014,.092,.26),R.y*.5+.5);
      vec3 reflectLight=stripe*.58+vec3(.81,1.,1.)*gloss+ambient*(.69-.31*N.y);
      reflectLight*=.42+grains*.33+.61*grain+.67*sheen;
      vec3 edge=mix(vec3(.045,.352,.414),vec3(.74,.87,.99),smoothstep(-.4,.27,N.y));
      float waterBeads=smoothstep(.69,.931,wetNoise(coord*3.864+21.)*wetNoise(coord*1.86));
      vec3 specularDrop=vec3(.71,.94,.98)*waterBeads*(.22+.76*gloss+.53*rim);
      outgoingLight=outgoingLight*(.57+.17*grains+.57*grain)+reflectLight*${mask.toFixed(2)}+rim*edge*.71+specularDrop;
      #include <opaque_fragment>
    `)
  }
  material.customProgramCacheKey=()=>String(mask)
  return material
}
function sailSkin(sail,trait){
  return canvasMap(2048,768,(c,w,h)=>{
    const r=rng(103)
    for(let side=0;side<2;side++){
      c.save()
      c.translate(0,side*h);c.scale(1,side?-1:1)
      const g=c.createLinearGradient(0,0,0,h/2)
      for(const [t,color] of [[0,'#020c22'],[.21,'#061d43'],[.34,'#084b79'],[.45,'#0289a0'],
        [.48,'#81b3bf'],[.53,'#d1d7c0'],[.62,'#e1edf1'],[.79,'#e8ebeb'],[1,'#7fa4b3']])g.addColorStop(t,color)
      c.fillStyle=g;c.fillRect(0,0,w,h/2)
      c.strokeStyle='#9ac6e857'
      for(let j=0;j<93;j++){
        const u=r()*1800,v=r()*272
        c.lineWidth=1+r()
        c.beginPath();c.moveTo(u,v);c.lineTo(u+r()*100,v-3);c.stroke()
      }
      for(let j=0;j<16;j++){
        const x=755+j*71
        const lean=j*2
        const end=181+sin(j*1.4)*19
        c.beginPath();c.moveTo(x,30)
        c.bezierCurveTo(x-12,58,x+lean,132,x+31+lean,end)
        c.bezierCurveTo(x+39+lean,150,x+23,50,x+16,30)
        c.fillStyle=trait==='rigid'?'#071830ae':trait==='blade'?'#5c828c23':sail?'#5cb7e8a4':'#24dfff9c';c.fill()
        c.strokeStyle=trait==='blade'?'#65808924':'#a1f4fd5b';c.lineWidth=3;c.stroke()
        for(let i=0;i<13;i++){
          c.fillStyle='#e3ecdd84'
          c.fillRect(x+r()*35,40+r()*127,1+r()*5,1+r()*4)
        }
      }
      for(let i=0;i<22000;i++){
        const x=711+r()*1280,y=40+r()*296
        c.fillStyle=i%3?'#e4fcff36':'#01162934'
        c.fillRect(x,y,1+r()*5,r()*2)
      }
      c.beginPath();c.moveTo(581,168);c.bezierCurveTo(947,160,1570,178,2019,168)
      c.strokeStyle='#f6e298a6';c.lineWidth=5;c.stroke()
      c.beginPath();c.moveTo(504,155);c.bezierCurveTo(581,152,644,176,747,151)
      c.strokeStyle='#000e2f';c.lineWidth=16;c.stroke()
      c.restore()
    }
  })
}
export function membrane(node,profile,leading,trailing,rays,palette){
  const edge=new T.CatmullRomCurve3(profile.map(p=>v(...p)))
  const base=new T.CatmullRomCurve3([v(...leading),v(...trailing)])
  const geo=surface(rays*2,7,(u,t)=>{
    const a=base.getPoint(u).lerp(edge.getPoint(u),t)
    a.z+=sin(PI*t)*(.003+.0013*cos(tau*u*rays))
    return a.toArray()
  })
  const tint=canvasMap(512,192,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,palette[0]);grad.addColorStop(.061,palette[1]);grad.addColorStop(1,palette[2])
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    for(let i=0;i<rays;i++){
      c.fillStyle='#d5ecff36';c.fillRect(w*i/rays,0,2,h)
      c.fillStyle='#0010248d';c.fillRect(w*i/rays+2,0,1.6,h)
    }
  })
  mesh(node,geo,wetSkin(0xffffff,.26,tint))
  curve(node,0x0c2939,edge.getPoints(40),.0018,40,4)
}
function mouth(h,sign){
  const cheek=(x,q,scale=1)=>{
    const [radius,w,y]=contour(x)
    return [x,y+radius*q,w*sign*sqrt(1-q*q)*scale]
  }
  const gill=Array.from({length:13},(_,i)=>{
    const a=i/12
    return cheek(.131+.042*sin(a*PI)+a*.014,.49-1.34*a,1.013)
  })
  curve(h,0x182530,gill,.003)
  curve(h,0xd6ecde,gill.map(([x,y,z])=>[x-.004,y,z]),.0021)
  curve(h,0x617283,[[.009,-.01,.011*sign],cheek(.041,-.214,1.04),cheek(.097,-.214,1.02)],.0031)
  const eye=group(h,...cheek(.098,.063,1.026))
  eye.rotation.y=sign===1?-.286:PI+.286
  ball(eye,0x001629,0,0,0,.021,.019,.0079)
  ball(eye,0x9cb2a1,0,.001,.004,.017,.017,.0066)
  ball(eye,0x193032,0,0,.007,.014,.014,.006)
  ball(eye,0xf4be5c,0,0,.008,.0125,.0126,.006)
  ball(eye,0x020811,-.001,0,.012,.0097,.01,.005)
  ball(eye,0xecfaff,-.004,.005,.016,.00293)
  ball(h,0x01132c,...cheek(.057,.167,1.011),.0034,.0024,.0022)
  const hinge=v(...cheek(.091,-.279))
  const outline=[[-.11,-.064,.004*sign],[-.036,-.059,.016*sign],[.033,-.047,.027*sign],hinge.toArray()]
  curve(h,0xc5b088,outline,.0062)
  curve(h,0xf3dfae,outline.map(([x,y,z])=>[x,y-.006,z]),.003)
  curve(h,0x80433c,[[-.102,-.059,.003*sign],[-.026,-.051,.018*sign],hinge.toArray()],.003)
  const web=surface(14,4,(u,w)=>[.001+u*.079,-.011-.046*w+u*w*.024,(.009+.023*u+.009*w)*sign])
  mesh(h,web,0x713337)
}
export function billfish(parent,fish){
  const pivot=group(parent)
  const sail=fish.name==='Sailfish'
  const sword=fish.trait==='blade',black=fish.trait==='rigid'
  const geom=surface(126,56,(u,t)=>{
    const x=-.248+u*1.123
    const [r,w,y]=contour(x)
    return [x*(x<0&&sword?1.56:1),y+r*cos(t*tau)*(black?1.14:1),-sin(t*tau)*w*(sword&&x<0?2.16:1)]
  })
  mesh(pivot,geom,wetSkin(black?0x95adae:sword?0xa5c1cb:0xffffff,.68,sailSkin(sail,fish.trait)))
  const details=group(pivot)
  const midnight=['#5fb4d7','#093876','#061831']
  const dusk=['#d6bc83','#2d505c','#0a1c2c']
  for(const s of [-1,1]){
    mouth(details,s)
    const tip=.244*s
    membrane(details,[[.765,.017*s,0],[.868,.083*s,0],[.972,.209*s,0],[1.016,tip,0],
      [.954,.165*s,0],[.912,.053*s,0],[.907,0,0]],[.737,.023*s,0],[.821,0,0],36,midnight)
    membrane(details,[[.191,-.005,s*.063],[.312,-.019,s*.154],[.463,black?-.169:-.079,s*(black?.248:.183)],
      [.389,-.089,s*.159],[.267,-.048,s*.102],[.234,-.03,s*.069]],
      [.184,-.006,.059*s],[.234,-.037,.062*s],17,dusk)
    membrane(details,[[.223,-.061,s*.021],[.417,-.152,s*.039],[.321,-.114,s*.042]],
      [.23,-.054,s*.02],[.314,-.06,s*.019],8,midnight)
    membrane(details,[[.651,s*.058,0],[.721,s*.099,0],[.702,s*.059,0],[.748,s*.046,0]],
      [.646,s*.037,0],[.727,s*.025,0],11,dusk)
    for(let j=0;j<2;j++){
      curve(details,0x195372,[[.714,j*.011-.006,s*.032],[.789,j*.011-.006,s*.029],[.864,j*.009-.005,s*.013]],.0041)
    }
  }
  const dorsal=sword?[[.142,.088,0],[.219,.206,0],[.302,.244,0],[.263,.163,0],[.308,.109,0]]:sail?
    [[.134,.084,0],[.2,.307,0],[.289,.334,0],[.468,.297,0],[.62,.216,0],[.682,.066,0]]:
    [[.142,.088,0],[.228,.211,0],[.267,.216,0],[.332,.159,0],[.477,.109,0],[.605,.086,0],[.682,.039,0]]
  if(black)dorsal.forEach((p,i)=>{if(i<4)p[1]*=.838})
  membrane(details,dorsal,[.149,.066,0],[sword?.311:.621,.036,0],54,midnight)
  membrane(details,[[.462,-.075,0],[.585,-.136,0],[.554,-.096,0],[.609,-.069,0]],[.468,-.065,0],[.611,-.042,0],18,dusk)
  bake(details)
  return animateSpine(pivot,fish)
}
export function animateSpine(pivot,fish,flex=1){
  const pieces=[]
  pivot.traverse(m=>{
    if(!m.isMesh||m.material.isMeshBasicMaterial)return
    const {position,normal}=m.geometry.attributes
    pieces.push({position,normal,p:position.array.slice(),n:normal.array.slice()})
    m.frustumCulled=false
  })
  // Integrate the spine from nose to caudal peduncle so a flex does not stretch the fish.
  const joints=Array.from({length:103},()=>({}))
  function swim(time,effort=.57,leap=0){
    let y=0,z=0,x=0
    for(let j=0;j<joints.length;j++){
      const d=Math.max(0,j*.01-.13)
      const f=d*d*1.14
      const pitch=-d*leap*.815+f*effort*.28*cos(time*6.36-d*4)
      const yaw=f*effort*1.18*flex*sin(time*7.12-d*5.91)
      const station=joints[j]
      station.x=x-j*.01
      station.y=y
      station.z=z
      station.cp=cos(pitch);station.sp=sin(pitch)
      station.cy=cos(yaw);station.sy=sin(yaw)
      x+=.01*station.cp*station.cy
      y+=.01*station.sp
      z+=.01*station.cp*station.sy
    }
    for(const part of pieces){
      const {position,normal,p,n}=part
      for(let i=0;i<p.length;i+=3){
        if(p[i]<.135)continue
        const u=Math.min(101,p[i]*100),idx=Math.floor(u)
        const a=joints[idx],b=joints[idx+1],k=u-idx
        position.array[i]=p[i]+mix(a.x,b.x,k)-p[i+1]*a.sp*a.cy-p[i+2]*a.sy
        position.array[i+1]=mix(a.y,b.y,k)+p[i+1]*a.cp
        position.array[i+2]=mix(a.z,b.z,k)+p[i+2]*a.cy-p[i+1]*a.sp*a.sy
        const normalX=n[i]*a.cp-n[i+1]*a.sp
        normal.array[i]=normalX*a.cy-n[i+2]*a.sy
        normal.array[i+1]=n[i]*a.sp+n[i+1]*a.cp
        normal.array[i+2]=normalX*a.sy+n[i+2]*a.cy
      }
      position.needsUpdate=normal.needsUpdate=true
    }
  }
  return {fish,pivot,swim}
}
