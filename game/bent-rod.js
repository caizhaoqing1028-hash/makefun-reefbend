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
  const rod=spline(arm,0x1c2831,30,.024,.012)
  const eyes=[]
  for(let i=0;i<8;i++){
    const ring=group(arm)
    const w=.024-i*.00195
    drum(ring,i%2?0xffbb34:0xe58932,0,0,0,w,.045)
    hoop(ring,0x2a3443,w*1.28,0,0,.024,.006).rotation.x=Math.PI/2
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
  curve(hook,0xfec952,[[0,.052,0],[0,-.069,0],[.066,-.094,0],[.088,-.046,0]],.014)
  ball(hook,0xff6430,0,.041,0,.038)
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
    lineCurve.getPoint(underwater?.35:.96,lure.position)
  }
  return {arm,lure,hook,line,lineCurve,flex,connect}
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
