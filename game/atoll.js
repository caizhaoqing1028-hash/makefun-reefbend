import {T, v, group, mesh, drum, hoop, beam, curve, stone, ball, cube, bake, rng, tau, surface, sat, mix,canvasMap} from './model-kit.js'
const {PI,sin,cos,abs,pow}=Math
const slate=0x243038,iron=0x19232b,clay=0x674234,glass=0xc1d8d9,snow=0xa4d5e1
const lamp=new T.MeshBasicMaterial({color:0xffc061,fog:false})

function lighthouse(root,x,y,z){
  const p=group(root,x,y,z)
  const stone=0x9e9885
  for(let i=0;i<8;i++){
    const w=.901-.057*i,h=i*.634
    drum(p,i===5||i===6?0x89301d:stone,0,h,0,w,.64,w+.061)
    drum(p,slate,0,h+.317,0,w+.021,.046)
    for(const s of [-1,1]){
      cube(p,iron,s*.24,h,w-.02,.131,.271,.102)
      if(i%3===1)cube(p,lamp,s*.24,h,w+.041,.083,.184,.021)
    }
  }
  drum(p,iron,0,0,0,.95,.54,1.17)
  drum(p,iron,0,4.981,0,.84,.19)
  drum(p,stone,0,5.09,0,.822,.061)
  drum(p,lamp,0,5.456,0,.411,.598)
  for(let j=0;j<12;j++){
    const a=tau*j/12
    drum(p,iron,.447*sin(a),5.46,.447*cos(a),.026,.681,.026,6)
    drum(p,iron,.757*sin(a),5.32,.757*cos(a),.015,.4,.015,5)
  }
  for(const y of [5.29,5.52])hoop(p,iron,0,y,0,.762,.022).rotation.x=PI/2
  drum(p,iron,0,5.81,0,.61,.17)
  drum(p,0x753429,0,6.11,0,.045,.493,.67)
  beam(p,iron,[0,6.3,0],[0,7.24,0],.038,.014)
  ball(p,lamp,0,7.24,0,.075)
  const sweep=mesh(p,new T.CylinderGeometry(.1,14,56,36,1,true),
    new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 st;void main(){gl_FragColor=vec4(1.,.69,.34,.245*pow(st.y,8.));}`
    }),0,-28,0)
  sweep.castShadow=false
  const axle=group(p,0,5.48,0)
  axle.add(sweep)
  return axle
}
function wreck(p,x,y,z,size,under=false){
  const hull=group(p,x,y,z)
  hull.rotation.set(-.1,.51,under?-.318:-.191)
  hull.scale.setScalar(size)
  for(const side of [-1,1]){
    const edge=(u,t)=>[(u-.5)*10+t*t*(u-.5),t*2.43-.848+pow(abs(u-.5)*2,4)*.51,side*(t+.571)*sin((u*.924+.04)*PI)]
    for(let i=0;i<11;i++){
      if(i===8||i===2&&side===1)continue
      mesh(hull,surface(22,2,(u,t)=>edge(u,(i+t)/11)),i%2?0x4c322c:0x382927)
    }
    for(let j=0;j<28;j++){
      const a=j/28
      const h=j%5===1?1.16:.93
      curve(hull,slate,[edge(a,0),edge(a,.433),edge(a,h)],.056,7,4)
    }
  }
  for(let i=0;i<3;i++){
    const xo=(i-1)*2.94,top=9.39-i*.87
    const x=xo-.93
    beam(hull,slate,[xo,.42,0],[x,top,0],.135,.046)
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)beam(hull,iron,[x,top-j*.271,0],[xo+s*(1+j*.3),1.4,s],.018)
    }
    for(let j=0;j<3;j++){
      const a=top-1-j*1.9
      beam(hull,iron,[x-.7+j*.17,a,-1.6],[x+.91+j*.38,a,1.29],.061)
      if(j===2)continue
      mesh(hull,surface(14,7,(u,t)=>[x-.7+j*.17+(1.61+.21*j)*u+.46*sin(t*PI),
        a-t*(1.63+.32*sin(u*66.)+.22*cos(u*13)),3*u-1.6]),under?0x4c4a42:i===1?0x6a2d20:0xa89f83)
    }
    if(!under)mesh(hull,surface(8,4,(u,t)=>[x+u*2.123,top-.406*t*(1-u)+sin(u*7.34)*.13,.28*sin(8*u)]),0x8a241c)
  }
  if(!under){
    for(let k=0;k<2;k++){
      const s=k?1:-1
      for(let j=0;j<17;j++)cube(hull,j%3?iron:lamp,-4.51+.556*j,.659,s*(.721+sin(PI*j/16)*.324),.235,.194,.227)
      beam(hull,iron,[5.21,1.61,0],[8.4,2.48,0],.116,.07)
      beam(hull,iron,[2.212,6.34,0],[8.38,2.48,0],.023)
      beam(hull,iron,[-3.707,8.142,0],[-5.26,1.212,s*.325],.021)
    }
    cube(hull,clay,-3.911,2.144,0,2.9,1.626,2.015)
    cube(hull,iron,-3.907,2.924,0,3.04,.18,2.173)
    for(let j=0;j<7;j++)cube(hull,lamp,-5.113+.398*j,2.51,1.033,.201,.334,.089)
  }
}
function cathedral(p,x,y,z){
  const city=group(p,x,y,z)
  for(let i=-3;i<=3;i++){
    const xx=i*1.47,h=6.131-abs(i)*1.08+(abs(i)===2?1.63:0)
    cube(city,slate,xx,h*.5,0,1.36,h,1.9)
    drum(city,iron,xx,h+h*.28,0,.01,h*.566,.968,4)
    beam(city,iron,[xx,h*1.37,0],[xx,h*1.67,0],.043)
    for(const side of [-1,1]){
      const u=xx+side*.541
      drum(city,iron,u,h*.464,.936,.122,h)
      drum(city,slate,u,h*1.073,.936,.001,h*.29,.18,6)
      for(let j=0;j<4;j++)cube(city,(j+i)%3===0?lamp:iron,xx+.23*side,h*(.28+.191*j),.979,.079,h*.134,.09)
    }
  }
  cube(city,slate,0,2.064,1.314,3.73,4.41,2.06)
  for(const s of [-1,1]){
    cube(city,iron,s*.926,4.81,1.425,2.311,.149,2.66).rotation.z=-s*.659
    for(let j=0;j<6;j++){
      const x=s*(1.8+j*.444)
      curve(city,slate,[[x,-.9,2.534],[x,1.661,2.44],[x-.511*s,2.89,2.129]],.084,8,4)
    }
    drum(city,iron,1.853*s,2.021,2.313,.11,4.39,.241,8)
    drum(city,slate,1.853*s,4.772,2.313,.001,1.51,.33,8)
  }
  const window=drum(city,lamp,0,3.315,2.391,.746,.036,.746,32)
  window.rotation.x=PI/2
  for(let j=0;j<12;j++){
    const a=j*PI/6
    beam(city,iron,[0,3.315,2.47],[.804*cos(a),3.315+.804*sin(a),2.47],.041)
  }
  for(const r of [.279,.75,.914])hoop(city,iron,0,3.315,2.461,r,.061,36)
  cube(city,iron,0,.851,2.362,1.181,1.963,.112)
  for(let i=0;i<7;i++)cube(city,lamp,-.44+i*.148,1.035,2.439,.033,1.753,.031)
}
function platform(p,x,z){
  const rig=group(p,x,0,z)
  for(const s of [-1,1])for(const k of [-1,1]){
    beam(rig,slate,[s*5.6,-.8,k*3.5],[s*4.91,5,k*3],.4)
    beam(rig,iron,[s*5.6,.01,k*3.5],[-s*4.91,5,k*3],.133)
    beam(rig,iron,[s*5.6,.01,k*3.5],[s*4.91,5,-k*3],.133)
    beam(rig,0x74251c,[s*2,5,k*2],[s*.47,16,k*.47],.133,.051)
    for(let j=0;j<6;j++){
      const w=2-.24*j
      beam(rig,0x934737,[s*w,5+j*1.73,k*w],[-s*(w-.24),6.73+j*1.73,k*(w-.24)],.082)
    }
  }
  cube(rig,clay,0,5,0,14,.81,8)
  cube(rig,0x574d40,3,6.74,0,6,2.84,4)
  for(let j=0;j<22;j++)cube(rig,lamp,j*.61-6.4,5.36,4.02,.129,.112,.131)
  for(const s of [-1,1])beam(rig,slate,[s*5,7,0],[s*11.31,11.97,0],.251,.091)
  for(const s of [-1,1]){
    beam(rig,iron,[s*11.31,11.97,0],[s*11.31,6.41,0],.034)
    cube(rig,0xc5702c,s*11.31,6.37,0,.53,.447,.615)
    for(let j=0;j<12;j++){
      const a=5+6.31*j/12,b=7+4.97*j/12
      beam(rig,0xb3782c,[a*s,b,0],[(a+.69)*s,b-.31,0],.086)
      beam(rig,0x5a4636,[a*s,b-.753,0],[(a+.57)*s,b-.31,0],.058)
    }
    for(let j=0;j<4;j++)drum(rig,0x85523b,s*(j*.446+3.5),7.9,-.244,.143,2.3+j*.169,.187)
  }
  for(let j=0;j<4;j++)drum(rig,iron,1.1+j*1.074,8.271,0,.39,1.29,.412)
  cube(rig,lamp,0,16,0,.26,.241,.265)
}
function caldera(root,x,z,r){
  const origin=group(root,x,0,z)
  const profile=(u,t)=>{
    const a=u*tau
    const q=1-t
    const power=.93+.08*sin(a*7+.31*t)+.077*cos(a*13-.4*t)+.061*sin(a*31+.13*t)
    const radius=(1.496+9.172*q**1.514)*power
    const elevation=9.31*t-.41+.214*sin(a*11+3*t)+.146*sin(a*37+4.61*t)+.489*cos(a*4)
    return [cos(a)*radius,elevation,sin(a)*radius]
  }
  const peak=surface(114,36,profile).toNonIndexed()
  peak.computeVertexNormals()
  mesh(origin,peak,0x3f2524)
  const lava=new T.MeshBasicMaterial({color:0xff4a13})
  const core=new T.MeshBasicMaterial({color:0xffcc74})
  for(let i=0;i<27;i++){
    const p=[]
    const from=r(),limit=.312+.69*r()
    const bias=r()-.5
    for(let j=0;j<=44;j++){
      const u=j/44
      const loc=profile(from+sin(j*.72)*.0013+sin(j*.184)*.0021+bias*u*.037,1-u*limit)
      loc[0]*=1.021;loc[2]*=1.021
      loc[1]+=.034
      p.push(loc)
    }
    curve(origin,lava,p,.024+.048*r(),44,5)
    if(i%2)curve(origin,core,p.slice(0,18),.024,21,4)
  }
  drum(origin,core,0,8.96,0,1.416,.246,1.34)
  const cinderMap=canvasMap(144,144,c=>{
    const g=c.createRadialGradient(72,72,0,72,72,72)
    g.addColorStop(0,'#ffffff');g.addColorStop(.56,'#eeeeee58');g.addColorStop(1,'#aaaaaa00')
    c.fillStyle=g;c.fillRect(0,0,144,144)
  })
  const plume=[]
  for(let j=0;j<28;j++){
    const f=new T.Sprite(new T.SpriteMaterial({map:cinderMap,transparent:true,depthWrite:false,color:0x472522}))
    origin.add(f);plume.push(f)
  }
  return time=>{
    plume.forEach((o,j)=>{
      const u=(time*.167+j/plume.length)%1
      o.position.set(.51*sin(j*2.34)+u*u*9.74,8.89+u*9.14,.71*cos(j*2.41)+u)
      o.scale.setScalar(3.9+u*7.4)
      o.material.opacity=.93*(1-u)
      o.material.rotation=1.3*j+time*.43
      o.material.color.set(u<.21?0xff5114:0x2c2432)
    })
  }
}
function mangroves(p,r,x,z){
  const island=group(p,x,0,z)
  for(let j=0;j<22;j++){
    const u=(r()-.5)*25,w=(r()-.5)*8,h=2+4*r()
    if(abs(u)<3.8)continue
    const tilt=.96*(r()-.5)
    const a=v(u,.73,w),b=v(u+tilt,h*.51,w),tip=v(u+.71*tilt,h,w+.25)
    curve(island,0x201c1a,[a,b,tip],.153,10,6)
    for(let i=0;i<6;i++){
      const out=2.43*i
      const root=v(u+cos(out),-.16,w+sin(out))
      curve(island,0x322b21,[b,root.clone().add(v(.12,.923,.13)),root],.091,8,5)
      const crown=tip.clone().add(v(r()*3.61-1.81,r()-.7,r()*3.41-1.714))
      curve(island,0x151f1a,[b,b.clone().lerp(crown,.611).add(v(0,.59,.11)),crown],.071,8,4)
      if((i+j)%4!==0){
        const patch=stone(island,[0x223b28,0x39533d,0x162f2b][i%3],...crown.toArray(),1.13+r(),.384+.44*r(),1.517)
        patch.rotation.set(r()*.27,r(),.14*r())
        for(let k=0;k<4;k++){
          const xx=crown.x+.99*r()-.471
          curve(island,0x314735,[[xx,crown.y,crown.z],[xx-.117,crown.y-.881,crown.z+.14],[xx+.07,crown.y-r()*1.79-1,crown.z+.19]],.026,5,3)
        }
      }
    }
  }
}
function basaltArch(root,x,z,r){
  const ring=surface(134,28,(u,t)=>{
    const a=PI*u,b=t*tau
    const strata=1.6+.4*sin(19*a+.68*sin(b))+.246*sin(39*a+2*b)+.178*sin(9*b+1.2*a)
    const radial=7.016+cos(b)*strata+.17*sin(24*a)
    return [x+cos(a)*radial,-.343+sin(a)*radial*.886+.34*sin(a*4),z+sin(b)*strata*1.44]
  }).toNonIndexed()
  ring.computeVertexNormals()
  mesh(root,ring,0x7a4438)
  for(const sign of [-1,1]){
    for(let j=0;j<37;j++){
      const a=r()*tau
      crag(root,r,x+sign*7.31+cos(a)*1.806,-.82,z+sin(a)*2.84,1.11,1.37+r()*3.13,.977,j%2?0x61443f:0x684135)
    }
  }
  for(let j=0;j<44;j++){
    const a=r()*PI
    const y=sin(a)*7.12-.13
    const width=r()*.67+.356
    stone(root,j%3===0?0x374b33:0x455235,x+8*cos(a),y,z-.13,width,.183+.22*r(),width*.87)
  }
}
function crag(root,r,x,y,z,w,h,d,shade=slate,close=false){
  const seed=r()*49
  const lean=(r()-.5)*.71
  const face=surface(close?39:19,close?22:11,(u,q)=>{
    const a=u*tau
    const b=cos(a),c=sin(a)
    const ridge=.85+sin(a*5+seed)*.127+.13*cos(3*a+.46*q+2*seed)+.044*sin(13*a-4*q)+.099*cos(q*26+a*3.0+seed)
    const p=(1-pow(q,3.7))*(1-.55*q)
    const jag=.036*sin(seed+23*a+15*q)*cos(33*q+1.93*c)
    return [x+w*(b*p*ridge+q*lean),y+h*(q+jag*p+.088*sin(4*a+seed)*p),z+d*c*p*ridge]
  })
  // Keep genuinely flat facets on the broken basalt.
  const shape=mesh(root,face.toNonIndexed(),shade)
  shape.geometry.computeVertexNormals()
  face.dispose()
  return shape
}
export function reef(parent,site,x,z,side){
  const p=group(parent,x,0,z)
  const r=rng(44138+side*91+site)
  for(let j=0;j<22;j++){
    const u=(r()-.22)*side*1.88,h=.31+r()**2*.86
    crag(p,r,u,-.224,(r()-.5)*1.13,.29+r()*.51,h,.62,[0x09202c,0x152e38,0x263639,0x141f21][j%4],j<4)
  }
  bake(p)
  beam(p,0x423831,[.29*side,0,.47],[.29*side,1.135,.47],.028)
  cube(p,0xdf5827,.29*side,.982,.47,.151,.21,.122).rotation.z=.763
  ball(p,lamp,.29*side,1.144,.47,.064)
  return p
}

function mountains(root,r,site){
  const icy=site===2
  for(let band=0;band<3;band++){
    const peaks=Array.from({length:8},(_,i)=>r()*9+i*3.459)
    const length=94-12*band
    const ridge=surface(460,6,(u,t)=>{
      const a=u*3.78-1.531
      let f=0
      for(let j=0;j<7;j++)f+=Math.abs(sin(a*6*2**j+peaks[j]))/(1.74**j)
      const fall=sat(Math.abs(a-.046)*1.63+.11*(2-band))
      const h=length*(.008+fall*(.049*f+.027*sin(a*26+peaks[6])+.038))
      const d=length*(1-.042*t*sin(a*53)-.034*sin(a*87)*sin(PI*t))
      return [sin(a)*d,h*t-1,-cos(a)*d]
    })
    mesh(root,ridge,icy?[0x8cbdd6,0x6191b8,0xb1dce7][band]:[0x456174,0x25374a,0x152732][band])
  }
}
function darkWater(floor,r,site){
  mesh(floor,surface(74,45,(u,t)=>{
    const x=(u-.5)*59,z=(t-.68)*56
    return [x,-4.903-.63*sin(x*1.182+z)-.41*cos(z*1.92),z]
  }),0x324047)
  wreck(floor,-2.09,-4.11,-7.733,.426,true)
  for(let j=0;j<52;j++){
    const x=r()*28-14,z=r()*19-16
    if(abs(x)<2.6&&z>-3)continue
    const h=1+r()*(z>0?1.56:3.157)
    crag(floor,r,x,-5,z,1.037,h,1.02,0x1b3642)
    if(j%2)continue
    for(let i=0;i<8;i++){
      const a=x+r(),b=z+r()-.5,q=.541+r()*1.412
      mesh(floor,surface(2,13,(u,t)=>[
        a+(u-.5)*.172*sin(t*PI)+.137*sin(6*t+i)-t*t*.35,
        -4.365+q*t+.17*sin(i*3+u),b+.311*cos(t*4+i)
      ]),i%2?0x275445:0x183e38)
    }
  }
  bake(floor,false)
}

export function makeIsland(root,site){
  const shore=group(root)
  const distant=group(shore)
  const r=rng(88+431*site)
  const floor=group(root)
  mountains(distant,r,site)
  for(let i=0;i<37;i++){
    const a=(i%2?1:-1)*(.398+r()*.924)
    const d=49+r()*28
    crag(distant,r,d*sin(a),-1,-d*cos(a),3+r()*9,2+r()*9.6,6,site===2?snow:slate)
  }
  let light,plume
  const x=-11.36,z=-33
  if(site===0||site===4){
    for(let j=0;j<54;j++){
      const a=tau*r(),d=r()*8.59,main=1-d/8.59
      const h=.91+main*(2.41+r()*1.11)
      crag(distant,r,x+d*sin(a),-.42,z+d*cos(a)*.54,1+r()*2,h,1+r()*1.73,[slate,iron,0x344145][j%3])
    }
    if(site===0)light=lighthouse(distant,x,3.16,z)
    if(site===4)cathedral(distant,x,1.69,z)
  }
  if(site===3)basaltArch(distant,x,z,r)
  if(site===7)plume=caldera(distant,x,z,r)
  if(site===1){
    wreck(distant,x,-.19,z,1.06)
    wreck(distant,x+9,-.61,z-6,.585)
    wreck(distant,x-7,-.46,z-3,.57)
  }
  if(site===5)platform(distant,x,z)
  if(site===2){
    for(let j=0;j<23;j++)crag(distant,r,x+r()*11-6,-1,z+r()*7,2.45,2+r()*8,3,j%2?0x5098af:snow)
  }
  if(site===6){
    mangroves(distant,r,x,z)
    wreck(distant,x,-.86,z+2,.65)
  }
  bake(distant,false)
  const gulls=[]
  for(let j=0;j<13;j++){
    const p=group(shore)
    const wings=[-1,1].map(s=>curve(p,iron,[[0,0,0],[.21*s,.16,0],[.52*s,.19,.08]],.023,7,4))
    gulls.push([p,wings])
  }
  darkWater(floor,r,site)
  return {floor,shore,update(t){
    if(light)light.rotation.set(0,t*.627,1.48)
    if(plume)plume(t)
    gulls.forEach(([p,wings],i)=>{
      p.position.set(-13+9*sin(i*2+t*.077),4.1+sin(i*57+t*.514)*1.94,-16+i*.327)
      p.scale.setScalar(.323+.079*(i%4))
      for(let s=0;s<2;s++)wings[s].rotation.z=(2*s-1)*sin(t*3.9+i)*.51
    })
  }}
}
