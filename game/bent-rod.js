import { T, v, mesh, group, ball, hoop, curve, beam, drum, surface, bake, sat, mix, tau } from './model-kit.js'
function spline(parent,color,n,radius,endRadius=radius){
  const sides=8
  const buffer=surface(sides,n,(u,t)=>[Math.cos(tau*u),t,Math.sin(tau*u)])
  const tube=mesh(parent,buffer,color)
  tube.frustumCulled=false
  const {position,normal}=buffer.attributes
  const x=v(),z=v(),tangent=v(),loc=v(),out=v()
  const forward=v(0,0,1)
  function update(path){
    for(let j=0;j<=n;j++){
      const y=j/n
      path.getPoint(y,loc)
      path.getTangent(y,tangent)
      x.crossVectors(tangent,forward)
      if(x.lengthSq()<.00001)x.set(1,0,0)
      x.normalize()
      z.crossVectors(tangent,x).normalize()
      const size=mix(radius,endRadius,y)
      for(let i=0;i<=sides;i++){
        const a=tau*i/sides
        out.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(z,Math.sin(a))
        const k=j*(sides+1)+i
        normal.setXYZ(k,out.x,out.y,out.z)
        out.multiplyScalar(size).add(loc)
        position.setXYZ(k,out.x,out.y,out.z)
      }
    }
    position.needsUpdate=true
    normal.needsUpdate=true
  }
  return {tube,update}
}
export function buildTackle(scene){
  const arm=group(scene)
  const cork=spline(arm,0x332a24,2,.037,.031)
  const graphite=new T.MeshPhongMaterial({color:0x1b3547,side:T.DoubleSide,specular:0xb8cbcc,shininess:47})
  const rod=spline(arm,graphite,40,.026,.014)
  const edge=spline(arm,new T.MeshBasicMaterial({color:0xa6c3cb}),35,.0047,.0021)
  const glossPath=new T.CubicBezierCurve3()
  const eyes=[]
  for(let i=0;i<8;i++){
    const ring=group(arm)
    const w=.031-i*.00173
    drum(ring,i%2?0xffbb34:0xe58932,0,0,0,w,.061)
    drum(ring,0x161a21,0,.032,0,w+.001,.013)
    hoop(ring,0x8ea2ac,w*1.28,0,0,.025,.007).rotation.x=Math.PI/2
    bake(ring)
    eyes.push(ring)
  }
  const lineMat=new T.MeshBasicMaterial({color:0xffed90})
  const line=spline(scene,lineMat,32,.014)
  const lure=group(scene)
  ball(lure,0xd93321,0,0,0,.068,.099,.068)
  drum(lure,0xfff8e6,0,.017,0,.069,.043,.069)
  drum(lure,0xffca3f,0,.121,0,.014,.156,.021)
  const hook=group(scene)
  const lureColors=[0xff9417,0xbbd4e1,0x4ec9c0,0xeadbd3,0xff5712,0x87efef]
  const shiny=new T.MeshPhongMaterial({color:0xdfaf5c,specular:0xf0fbff,shininess:44})
  curve(hook,shiny,[[0,.031,0],[0,-.058,0],[.034,-.074,0],[.057,-.046,0]],.0056)
  hoop(hook,0xffdfa1,0,.047,0,.011,.003)
  const bait=ball(hook,new T.MeshPhongMaterial({color:lureColors[0],shininess:38,specular:0xedd9d5}),0,0,0,.027,.038,.021)
  const fly=group(hook,0,.023,0)
  for(let i=0;i<7;i++){
    const s=(i-3)/3
    curve(fly,i%2?0xeca821:0xfff1c7,[[-.007,0,0],[-.063,s*.027,.003],[-.093+.033*Math.sin(i*2.3),.013+.022*s,.006]],.0021,7,4)
  }
  bake(fly)
  const lineCurve=new T.QuadraticBezierCurve3()
  const pole=new T.CubicBezierCurve3()
  const grip=new T.LineCurve3()
  const vertical=v(0,1,0)
  function flex(hands,tension,steer,bend,throwing,side=1){
    grip.v1.copy(hands.handle)
    grip.v2.copy(hands.forward)
    cork.update(grip)
    const direction=hands.forward.clone().sub(hands.grip).normalize()
    pole.v0.copy(hands.forward)
    const length=side===1?1:1.45
    side=Math.sign(side)
    pole.v1.copy(pole.v0).addScaledVector(direction,.774*length)
    pole.v2.copy(pole.v1).addScaledVector(direction,.565*length)
    pole.v2.x+=.365*side*length
    pole.v2.y-=tension*.322
    pole.v2.z+=steer*.352
    if(throwing)pole.v2.z-=.38
    pole.v3.copy(pole.v2).addScaledVector(direction,.139)
    pole.v3.x+=.579*side*length
    pole.v3.y-=.051+tension*(side<0?.451:.661)+bend
    pole.v3.z+=.21*steer
    rod.update(pole)
    glossPath.v0.copy(pole.v0).add(v(-.015,.003,.017))
    glossPath.v1.copy(pole.v1).add(v(-.011,.024,.014))
    glossPath.v2.copy(pole.v2).add(v(0,.019,.012))
    glossPath.v3.copy(pole.v3).add(v(.002,.011,.011))
    edge.update(glossPath)
    eyes.forEach((loop,i)=>{
      const u=1-(1-i/7)**1.385
      pole.getPoint(u,loop.position)
      loop.quaternion.setFromUnitVectors(vertical,pole.getTangent(u))
    })
    return pole.v3
  }
  function connect(start,end,tension,showFloat,underwater=false){
    lineMat.color.set(tension>.79?0xff5632:0xffed9e)
    lineCurve.v0.copy(start)
    lineCurve.v1.lerpVectors(start,end,.5)
    lineCurve.v1.y-=sat(1-tension*1.57)**2*Math.min(1.65,start.distanceTo(end)*.51)
    lineCurve.v2.copy(end)
    line.update(lineCurve)
    line.tube.visible=true
    hook.visible=true
    hook.position.copy(end)
    lure.visible=showFloat
    lineCurve.getPoint(underwater?.453:.96,lure.position)
  }
  function outfit(gear,t,large){
    bait.material.color.set(lureColors[gear])
    hook.scale.setScalar(large?2.59:1)
    fly.rotation.z=.336*Math.sin(7.16*t)+.19
    fly.rotation.y=.249*Math.cos(t*4.8)
    lure.rotation.z=.087*Math.sin(t*3.19)
    graphite.color.set([0x203340,0x543721,0x195765,0x565c61,0x822414,0x2c4b71][gear])
  }
  return {arm,lure,hook,line,lineCurve,pole,flex,connect,outfit}
}
export function netHoop(scene){
  const net=group(scene)
  hoop(net,0xffb342,0,0,0,1,.039).rotation.x=Math.PI/2
  beam(net,0xb04e2f,[-.97,0,0],[-3,0,0],.055)
  for(let i=0;i<26;i++){
    const a=tau*i/26
    for(const side of [-1,1]){
      const points=[]
      for(let j=0;j<=12;j++){
        const q=j/12
        const r=1-.81*q*q
        points.push([r*Math.cos(a+q*1.61*side),-q,r*Math.sin(a+q*1.61*side)])
      }
      curve(net,0xffecd0,points,.006,12,4)
    }
  }
  bake(net)
  net.scale.set(1.52,.85,1)
  return net
}

export function towingGear(scene){
  const root=group(scene)
  const cable=new T.CubicBezierCurve3()
  const line=spline(root,0xffc875,27,.018)
  const shadow=spline(root,0x312511,27,.028)
  const dark=new T.CubicBezierCurve3()
  const hitch=group(root)
  drum(hitch,0xba6a2d,0,0,0,.133,.24,.177)
  drum(hitch,0x30252c,0,.11,0,.163,.09,.169)
  hoop(hitch,0xb8bcc0,0,.179,0,.092,.019)
  bake(hitch)
  return {root,span(a,b,sag){
    root.visible=true
    hitch.position.copy(a)
    cable.v0.copy(a);cable.v0.y+=.15
    cable.v1.lerpVectors(a,b,.318);cable.v1.y-=sag
    cable.v2.lerpVectors(a,b,.693);cable.v2.y-=sag*.684
    cable.v3.copy(b)
    line.update(cable)
    for(const key of ['v0','v1','v2','v3']){
      dark[key].copy(cable[key])
      dark[key].y-=.027
    }
    shadow.update(dark)
  }}
}
