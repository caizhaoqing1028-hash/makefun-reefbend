import {T, v, group, mesh, ball, orb, beam, hoop, curve, surface, bake, rng, canvasMap, sat, mix, tau} from './model-kit.js'
import {wetSkin,membrane,animateSpine} from './billfish.js'
import {glowPoint} from './jaws.js'
const {PI,cos,sin,abs,sqrt}=Math

function mantleMap(fish){
  return canvasMap(1024,512,(c,w,h)=>{
    const [hide,main,light,mark]=fish.paint
    const rnd=rng(110+fish.id)
    const g=c.createLinearGradient(0,0,0,h)
    for(const [t,col] of [[0,hide],[.29,main],[.5,light],[.69,main],[1,hide]])g.addColorStop(t,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let j=0;j<23;j++){
      c.fillStyle=mark+'4c'
      c.beginPath()
      const y=h*j/22
      c.moveTo(0,y)
      c.bezierCurveTo(531,y-51,602,y+63,w,y-38)
      c.quadraticCurveTo(725,y,0,y+16);c.fill()
    }
    for(let j=0;j<4800;j++){
      const r=.44+7*rnd()**4
      const x=w*rnd(),y=h*rnd()
      c.beginPath();c.ellipse(x,y,r*1.6,r,0,0,tau)
      c.fillStyle=(j%3===0?light:hide)+(j%2?'6a':'46')
      c.fill()
      if(r>4){c.lineWidth=1;c.strokeStyle=light+'87';c.stroke()}
    }
  })
}
function watching(p,x,y,z,r,s,tone){
  const eye=group(p,x,y,z)
  eye.rotation.y=s===1?-.391:PI+.391
  ball(eye,0x110c16,0,0,0,r*1.25,r*1.16,r*.642)
  ball(eye,0x622c16,0,0,r*.022,r*1.12,r*1.06,r*.739)
  ball(eye,0x03080e,0,0,r*.315,r,r,r*.696)
  const light=new T.MeshBasicMaterial({color:tone})
  ball(eye,light,0,0,r*.582,r*.854,r*.794,r*.533)
  ball(eye,0x060409,0,0,r*.817,r*.797,r*.193,r*.421)
  ball(eye,0xfff7d9,-r*.32,r*.18,r*1.13,r*.123)
  const lid=[[-1.33,.1,.26],[-.63,.76,.764],[.33,.952,.588],[1.57,.818,0]]
  for(const sign of [-1,1]){
    curve(eye,0x462335,lid.map(([u,b,w])=>[u*r,sign*r*b,w*r]),r*.192)
    curve(eye,0xcd8763,lid.map(([u,b,w])=>[u*r,sign*r*b,(w+.149)*r]),r*.062)
  }
}
function shell(root){
  const shellPoint=(u,a)=>{
    const coil=u*PI*4.24+.32
    const angle=a*tau
    const r=.043+.201*u*u
    const radius=(.022+.123*u*u)*(1+.044*sin(u*243))
    return [.443+(r+radius*cos(angle))*cos(coil),.091+(r+radius*cos(angle))*sin(coil),radius*sin(angle)*1.57]
  }
  const skin=canvasMap(1024,256,(c,w,h)=>{
    c.fillStyle='#cea071';c.fillRect(0,0,w,h)
    for(let i=0;i<56;i++){
      const x=i*w/56
      c.beginPath();c.moveTo(x,0)
      c.bezierCurveTo(x+4,98,x+37,104,x+28,135)
      c.quadraticCurveTo(x-16,167,x+13,h)
      c.strokeStyle=i%2?'#401e1c':'#774938'
      c.lineWidth=11;c.stroke()
      c.strokeStyle='#e2cf97';c.lineWidth=1.81;c.stroke()
    }
  })
  mesh(root,surface(276,23,shellPoint),wetSkin(0xffffff,.22,skin))
  for(let j=0;j<47;j++){
    const u=.49+j/94
    const a=shellPoint(u,.027),b=[...a]
    b[0]+=(a[0]-.443)*.23;b[1]+=(a[1]-.091)*.23
    beam(root,0xaf7846,a,b,.014,.0007,6)
  }
}

// Parallel-transported rings wrap around a moving centreline. Both rows of
// suckers take the same positions and normals as the living arm under them.
function arms(root,fish,num,seed){
  const r=rng(seed)
  const shell=fish.form==='shell',medusa=fish.form==='orb'
  const width=shell?.028:medusa?.019:.047
  const bones=36,sides=9
  const row=12
  const suckerMesh=new T.InstancedMesh(new T.TorusGeometry(1,.316,4,8),
    new T.MeshPhongMaterial({color:medusa?0xf0acfc:shell?0xf2d9ad:0xffbc91,shininess:53}),num*row*2)
  root.add(suckerMesh)
  suckerMesh.frustumCulled=false
  const pose=new T.Object3D(),normal=v(),side=v(),along=v(),place=v()
  const zAxis=v(0,0,1),tangent=v(),radiusVec=v()
  const armSkin=wetSkin(0xffffff,.22,mantleMap(fish))
  const limbList=[]
  for(let j=0;j<num;j++){
    const geo=surface(sides,bones,()=>[0,0,0])
    const ribbon=mesh(root,geo,armSkin)
    ribbon.frustumCulled=false
    const length=(j%2?.413:.671)*(.92+.19*r())*(shell?.68:1)
    const theta=tau*(j+.36)/num
    const q=.81+r()*.39
    const extra=j===0||j===5
    const points=Array.from({length:bones+1},()=>v())
    const {position,normal:ns}=geo.attributes
    limbList.push((time,stress)=>{
      const phase=time*q*1.21+j*2.594
      const drift=.38*sin(phase)
      for(let i=0;i<=bones;i++){
        const u=i/bones
        const s=u*length
        const bend=theta+.51*u*cos(u*4+phase)+drift*u
        const curl=sin(6.67*u+phase)*.083*u
        const radial=.072+s*(.889+.114*cos(phase+9*u))+.029*sin(u*8+phase)*u+stress*.048*u
        let x=.113-s*(.806-.57*u)+curl+u*.108*cos(5*u+phase)
        let y=sin(bend)*radial-.183*u*u
        let z=cos(bend)*radial
        if(extra&&!shell&&!medusa){
          const side=j===0?1:-1
          x=.127-.36*u+.113*u*sin(6*u+phase)
          y=.024+.42*u-.18*u*cos(6*u+phase)
          z=side*(.112+.23*u+.22*sin(4*u))
        }
        if(medusa){
          x=.081+.661*u+.073*u*cos(7*u+phase)
          y=.142*sin(bend)-.165*u+.094*u*sin(phase+11*u)
          z=.18*cos(bend)+.091*u*cos(phase*1.73+10*u)
        }
        if(shell)x-=.054
        points[i].set(x,y,z)
      }
      let inst=j*row*2
      for(let i=0;i<=bones;i++){
        const u=i/bones,p=points[i]
        along.subVectors(points[Math.min(bones,i+1)],points[Math.max(0,i-1)]).normalize()
        if(i===0)side.set(.1,cos(theta),-sin(theta))
        side.addScaledVector(along,-side.dot(along)).normalize()
        normal.crossVectors(side,along).normalize()
        const club=extra?.63*Math.exp(-((u-.873)**2)/.0032):0
        const radius=width*(.049+1.13*(1-u)**1.141+club)
        for(let k=0;k<=sides;k++){
          const b=k*tau/sides
          radiusVec.copy(normal).multiplyScalar(cos(b)).addScaledVector(side,sin(b))
          place.copy(p).addScaledVector(radiusVec,radius)
          const idx=i*(sides+1)+k
          position.setXYZ(idx,place.x,place.y,place.z)
          ns.setXYZ(idx,radiusVec.x,radiusVec.y,radiusVec.z)
        }
        if(i%3===2)for(const sign of [-1,1]){
          tangent.copy(normal).multiplyScalar(.86).addScaledVector(side,.51*sign).normalize()
          pose.position.copy(p).addScaledVector(tangent,radius*.975)
          pose.quaternion.setFromUnitVectors(zAxis,tangent)
          pose.scale.setScalar(radius*.31)
          pose.updateMatrix()
          suckerMesh.setMatrixAt(inst++,pose.matrix)
        }
      }
      position.needsUpdate=ns.needsUpdate=true
    })
  }
  return (t,stress)=>{
    for(const bend of limbList)bend(t,stress)
    suckerMesh.instanceMatrix.needsUpdate=true
  }
}
function widowLegs(root){
  const legs=[]
  const random=rng(816)
  for(const s of [1,-1])for(let i=0;i<5;i++){
    const claw=i===0
    const hip=group(root,.116+i*.081,-.031,s*.112)
    const x=claw?-.191:(i-2)*.092
    const z=s*(.242+random()*.064)
    const y=claw?.023:.113+random()*.126
    const elbow=[x,y,z]
    const tip=[x*1.76,claw?.107:-.197-random()*.168,s*.511]
    beam(hip,0x4b3226,[0,0,0],elbow,.037,.021)
    ball(hip,0xb77649,...elbow,.036)
    beam(hip,0x8f4a27,elbow,tip,.031,.009,9)
    for(let j=0;j<8;j++){
      const u=j/9
      const p=elbow.map((a,k)=>mix(a,tip[k],u))
      beam(hip,0xb68754,p,[p[0]+.036,p[1]+.047,p[2]+.011],.009,.0003,5)
    }
    if(claw){
      const p=group(hip,...tip)
      ball(p,0x9e482c,-.042,0,0,.122,.086,.053)
      for(const k of [1,-1]){
        beam(p,0xb34d24,[-.1,0,0],[-.186,k*.074,0],.054,.021)
        beam(p,0xeab584,[-.186,k*.074,0],[-.249,k*.027,0],.024,.001)
      }
    }else beam(hip,0x231919,tip,[tip[0]-.046,tip[1]-.093,tip[2]-.018*s],.019,.0003)
    bake(hip)
    legs.push({hip,i,s})
  }
  return (t,k)=>{
    for(const {hip,i,s} of legs){
      hip.rotation.set(s*sin(t*2.14+i*1.2)*.31,.241*cos(2.73*t+i),k*.129)
    }
  }
}
export function leviathan(parent,fish){
  const pivot=group(parent),head=group(pivot)
  const {form,paint}=fish
  const octopus=form==='squid',medusa=form==='orb',widow=form==='spider'
  const tone=medusa?0x94ffff:widow?0xff4624:0xffb335
  const skin=mantleMap(fish)
  const dome=surface(79,39,(u,t)=>{
    const a=tau*t,cc=cos(a),s=sin(a)
    if(medusa){
      const r=sin(PI*u)**.63*(.263+.013*cos(13*a))*(1-.16*u)
      return [.014+u*.379,r*cc,r*s]
    }
    if(widow){
      const r=sin(PI*u)**.572
      return [.071+.473*u,r*cc*.188,r*s*.295]
    }
    const r=sin(PI*u)**.84*(.218-.054*u)+.0055*cos(19*a)*sin(PI*u)
    return [.128+u*(octopus?.715:.281),r*cc+.052*u,r*s]
  })
  mesh(head,dome,wetSkin(0xffffff,.452,skin))
  ball(head,paint[0],.146,0,0,.144,.148,.154)
  ball(head,0x340e16,.055,0,0,.053,.088,.09)
  for(let j=0;j<24;j++){
    const a=tau*j/24
    beam(head,0xdca689,[.025,cos(a)*.075,sin(a)*.075],[-.021,.048*cos(a+.1),.048*sin(a+.1)],.011,.0002)
  }
  for(const side of [-1,1]){
    watching(head,.117,.057,.133*side,.062,side,tone)
    if(octopus){
      membrane(head,[[.376,.053,.127*side],[.58,.073,.315*side],[.733,.07,.276*side],[.824,.069,.104*side],[.843,.044,0]],
        [.351,.065,.106*side],[.821,.036,0],37,[paint[2],paint[1],paint[0]])
      for(let j=0;j<14;j++){
        const u=j/14
        const a=[.271+j*.027,.116+.081*sin(PI*u),side*(.048+.042*sin(PI*u))]
        beam(head,0x4a1c2d,a,[a[0]+.085,a[1]+.086*(1-u),a[2]*1.09],.023,.002)
      }
    }
    if(medusa||widow)for(let j=0;j<(medusa?12:4);j++){
      const a=j*2.419
      watching(head,.198+.074*cos(a),.127*sin(a),side*(medusa?.201:.214),.022+.013*sin(j*1.27)**2,side,tone)
    }
    glowPoint(head,[.091,.071,side*.178],tone,.012,.84)
  }
  if(form==='shell')shell(head)
  bake(head)
  const curl=widow?widowLegs(pivot):arms(pivot,fish,medusa?19:octopus?10:14,481)
  return {pivot,fish,swim(t,effort=.46,leap=0){
    head.scale.y=1+sin(t*2.74)*.046*(1+effort)
    head.scale.z=1+sin(t*2.74-.21)*.061
    head.rotation.x=.119*sin(t*1.863)+.18*leap
    curl(t,effort)
  }}
}

function serpentHead(p,fish,scale){
  const {form,paint}=fish
  const skull=group(p)
  const mouth=group(skull,.109,-.017,0)
  const deep=form==='eel'
  const ice=form==='wyrm'
  const light=ice?0x55ffff:form==='dragon'?0xff8a06:0xe5ff66
  skull.scale.setScalar(scale)
  ball(skull,paint[1],.103,.012,0,.107,.065,.077)
  ball(skull,paint[0],.124,.027,0,.084,.064,.079)
  ball(skull,0x562025,.058,-.014,0,.067,.022,.062)
  ball(mouth,paint[2],-.061,-.037,0,.078,.018,.054)
  ball(mouth,0x8d2931,-.061,-.024,0,.069,.009,.053)
  for(const s of [1,-1]){
    watching(skull,.074,.034,.065*s,.016,s,light)
    if(!deep)glowPoint(skull,[.07,.036,s*.079],light,.0064,1.25)
    for(let j=0;j<13;j++){
      const z=s*(.014+sqrt(j/12)*.042)
      const x=j*.0077
      const h=.018+.011*cos(j*2)**4
      beam(skull,0xe7d8b9,[x,.011,z],[x+.008,-h,z*.88],.0047,.0001,6)
      beam(mouth,0xe1e4d1,[x-.124,-.031,z],[x-.116,-.028+h,z*.91],.004,.0001,6)
    }
    curve(skull,paint[2],[[.012,.022,.02*s],[.047,.058,.052*s],[.144,.075,.08*s]],.008)
    if(!deep){
      for(let i=0;i<5;i++){
        const x=.091+i*.012
        beam(skull,paint[2],[x,.061-.008*i,s*.039],[x+.098,.139-i*.023,s*(.121+.016*i)],.018,.0004)
      }
      curve(skull,paint[2],[[.021,.011,.021*s],[.012,-.098,.134*s],[.17,-.131,.133*s],[.261,-.106,.145*s]],.003)
    }
    if(form==='dragon'){
      curve(skull,0xf3da93,[[.012,.022,0],[-.062,.033,0],[-.109,.108,0],[-.049,.144,0]],.027)
      beam(skull,0xffebad,[.01,.003,.037*s],[-.084,.084,s*.064],.016,.0001)
    }
  }
  mouth.removeFromParent()
  bake(skull);bake(mouth)
  skull.add(mouth)
  return {skull,mouth}
}
export function serpent(parent,fish){
  const pivot=group(parent)
  const hydra=fish.form==='hydra',eel=fish.form==='eel'
  const {paint}=fish
  const bodies=[]
  const colors=[paint[2],paint[1],paint[0]]
  const map=mantleMap(fish)
  for(const k of hydra?[0,1,-1]:[0]){
    const neck=group(pivot)
    const {skull,mouth}=serpentHead(pivot,fish,k?.771:1)
    const size=eel?.72:k?.69:1
    const center=u=>[.106+u*.894,.084*sin(PI*u*2.27)+k*.263*(1-u)**2,k*.17*(1-u)]
    const path=surface(91,34,(u,t)=>{
      const [x,y,z]=center(u)
      const r=size*(.081+.023*sin(u*PI))*(1-u**1.642)
      const ridges=.002*sin(44*t*tau+u*21)
      return [x,y+(r+ridges)*cos(t*tau),z-.87*r*sin(t*tau)]
    })
    mesh(neck,path,wetSkin(0xffffff,.52,map))
    const comb=group(neck)
    const points=[]
    for(let j=0;j<26;j++){
      const u=j/26
      const [x,y,z]=center(u)
      const r=size*(.081+.023*sin(u*PI))*(1-u**1.642)
      const h=r*(eel?1.39:1.97)+.006
      const tip=[x+.061,y+h,z]
      points.push(tip)
      beam(comb,j%2?paint[1]:paint[2],[x,y+.66*r,z],tip,Math.max(r*.182,.002),.0001,7)
      for(const s of [-1,1]){
        orb(comb,paint[3],x,y+.022,s*r*.84+z,.011,r*.32,.006)
        if(j%3===0&&!eel)beam(comb,paint[2],[x,y,z+s*r*.62],[x+.049,y+.033,z+s*r*1.49],r*.111,.0002)
      }
    }
    if(!k){
      for(const s of [-1,1])membrane(comb,[[.169,.033,s*.041],[.262,.052,s*.139],[.452,-.043,s*.218],
        [.417,-.086,s*.132],[.33,-.016,s*.036]],[.127,.026,s*.034],[.329,.016,s*.017],24,colors)
    }
    bake(comb)
    const motion=animateSpine(neck,fish,2.36)
    bodies.push({k,neck,motion,mouth,skull})
  }
  return {fish,pivot,swim(t,effort=.5,leap=0){
    for(const {k,neck,motion,mouth,skull} of bodies){
      motion.swim(t*.714+k,.72+effort*.47,leap)
      mouth.rotation.z=.298+.241*sin(6*t+k*2)+leap*.003
      if(!k)continue
      const yaw=k*.21*sin(t*2.3+k)
      const bob=.026*cos(t*2.64+k)
      neck.rotation.z=yaw
      neck.position.y=bob
      skull.rotation.set(0,.21*k,yaw)
      skull.position.set(.026-k*.263*sin(yaw),k*.263*cos(yaw)+bob,k*.17)
    }
  }}
}
