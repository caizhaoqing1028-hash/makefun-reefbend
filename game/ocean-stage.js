import {T,v,group,retire,sat,smooth,mix,ball,beam,curve,bake,hoop,tau} from './model-kit.js'
import {buildTackle,netHoop} from './bent-rod.js'
import {launchBoat} from './skipper.js'
import {buildFish} from './reef-fish.js'
import {makeIsland,reef} from './atoll.js'
import {lagoon} from './lagoon.js'
import {whitewater,squall} from './storm.js'
import {diveLife} from './deep-water.js'
import {burst,clamp,surge} from './line-fight.js'
import {charge,readFloat} from './angler.js'
import {rods,castPath,shoals} from './tidewater.js'
const {PI,sin,cos,abs}=Math
const wide=new Set(['ray','squid','spider','orb','shell','hydra'])
const serpentine=new Set(['hydra','dragon','wyrm','ribbon','eel'])
const mythical=f=>f.tier===4||f.tier===5
const huge=f=>f.kg>=300||mythical(f)
const lamps=f=>f.form==='lamp'||f.form==='maw'
const spread=f=>f.form==='ray'?1.43:f.form==='squid'||f.form==='spider'?1.32:f.form==='carp'||f.trait==='firebirds'?1.22:1

function lightRig(scene){
  const key=new T.DirectionalLight(0xffefcf,2.32)
  const rim=new T.DirectionalLight(0xffdda2,1.06)
  const ambient=new T.HemisphereLight(0xfff8ef,0x96c9ef,1.64)
  scene.add(key,rim,ambient)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-13,bottom:-10,right:13,top:10,near:.17,far:42})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(2048,2048)
  key.shadow.normalBias=.019
  key.shadow.bias=-.00027
  return (day,under,flash,depth,shelf)=>{
    const night=day.tide===2
    key.position.set(-9,13,9)
    key.color.set([0xffd8ac,0xfff2de,0xffbc7c][day.tide])
    key.intensity=[1.01,1.91,.81][day.tide]
    ambient.intensity=1.04
    rim.intensity=day.tide===1?2.66:4.61
    rim.position.set(-.4,day.tide===1?3.8:1.2,-7.2)
    ambient.color.set([0xf5e3fb,0xf7fafd,0xffd5c2][day.tide])
    ambient.groundColor.set(0x94c9de)
    rim.color.set(day.tide===1?0xffedaf:0xff9131)
    if(day.sky===2&&!under){
      ambient.intensity=.67
      ambient.color.set(0x90b2c9)
      ambient.groundColor.set(0x456b86)
      key.position.set(-11,9,9)
      key.color.set(0xffdfba)
      key.intensity=1.04+flash*.22
      rim.position.set(-2,1.5,-6)
      rim.color.set(night?0xffaa77:0xb5ebff)
      rim.intensity=2.38
    }
    if(under){
      ambient.intensity=shelf?1.02:.71-depth*.393
      ambient.color.set(0x96deff)
      ambient.groundColor.set(0x184265)
      key.color.set(shelf?0xffdfab:0x93e2ff)
      key.intensity=shelf?2.78:1.847-depth*.706
      rim.position.set(5,6,-5)
      rim.color.set(0x55d8ff)
      rim.intensity=shelf?3.78:3.342
    }
  }
}
function slingRig(world){
  const frame=group(world)
  for(const s of [-1,1]){
    const saddle=hoop(frame,0xe7a03f,s*.978,0,0,.98,.053,56)
    saddle.rotation.y=PI/2
    for(let i=0;i<2;i++){
      const lead=hoop(frame,0x243441,s*.978+.035*(2*i-1),0,0,.986,.015,48)
      lead.rotation.y=PI/2
    }
    curve(frame,0xe7c075,[[s*.978,0,.903],[s*.82,1.17,.486],[0,1.618,.12]],.017)
    beam(frame,0x714527,[s*.98,.341,.941],[s*.98,.51,1],.067)
    ball(frame,0xdb9847,s*.978,.44,.981,.081)
  }
  return bake(frame)
}

export function makeOcean(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.setSize(1280,720,false)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const world=new T.Scene()
  const camera=new T.PerspectiveCamera(36,16/9,.063,135)
  const sun=lightRig(world),water=lagoon(world,renderer)
  const rig=buildTackle(world),net=netHoop(world),sling=slingRig(world)
  const vessel=launchBoat(world)
  const foam=whitewater(world),bow=whitewater(world)
  const storm=squall(world),dive=diveLife(world)
  const fishCache=new Map(),clusters=[]
  const left=reef(world,0,-.729,1.24,-1),right=reef(world,0,4.51,1.05,1)
  const hit=v(),boatPos=v()
  let terrain,site=-1
  function schoolFish(id,kind){
    if(clusters[id]?.fish!==kind){
      if(clusters[id])retire(clusters[id].pivot)
      clusters[id]=buildFish(world,kind,true)
    }
    const slot=clusters[id]
    slot.pivot.visible=true
    return slot
  }
  function activeFish(kind){
    if(!fishCache.has(kind)){
      if(fishCache.size>=6){
        const oldest=fishCache.keys().next().value
        retire(fishCache.get(oldest).pivot)
        fishCache.delete(oldest)
      }
      const fish=buildFish(world,kind)
      fish.pivot.rotation.order='YXZ'
      fishCache.set(kind,fish)
    }
    const swimmer=fishCache.get(kind)
    swimmer.pivot.visible=true
    return swimmer
  }
  function cameraAt(position,target,fov=36,roll=0){
    camera.position.copy(position)
    camera.fov=fov
    camera.clearViewOffset()
    camera.lookAt(target)
    camera.rotateZ(roll)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  const project=p=>{
    const clip=p.clone().project(camera)
    return [(clip.x+1)*640,(1-clip.y)*360]
  }
  function castPoint(screenX,metres){
    const y=592-14*metres
    const d=v(screenX/640-1,1-y/360,.5).unproject(camera).sub(camera.position)
    return camera.position.clone().addScaledVector(d,-camera.position.y/d.y)
  }
  function castScene(g,out){
    const t=g.clock,day=g.day
    const loose=g.mode==='flight'
    const power=g.mode==='charge'?charge(g):1
    const cast=loose?g.cast:castPath(day,g.aim,rods[day.rod],power)
    cameraAt(v(-4.8+.067*sin(t*.38),4.24+.067*sin(1.063*t),11.92),v(.8,1.628,1),47)
    vessel.boat.position.copy(castPoint(146,2.87))
    vessel.boat.position.y+=.071*sin(t*2.11)
    vessel.boat.rotation.y=.603
    boatPos.copy(vessel.boat.position)
    boatPos.y=1;boatPos.x-=1.24;boatPos.z+=.64
    const path=castPoint(cast.x,cast.metres)
    const schools=loose?g.departing:shoals(day)
    out.schools=schools
    for(let i=0;i<schools.length;i++){
      const s=schools[i]
      const centre=castPoint(s.x,s.metres)
      s.point=project(centre)
      const lone=s.giant||s.fish.kg>100
      for(let j=0;j<(lone?1:4);j++){
        const obj=schoolFish(i*4+j,s.fish)
        const a=t*.735+j*1.55
        const distance=camera.position.distanceTo(centre)
        const size=distance*(lone?.196:.048+.005*j)
        const phase=a*(lone?.68:1)
        const turn=.473+cos(phase)*.81
        obj.pivot.position.copy(centre).add(v(cos(phase)*.68-cos(turn)*size*.48,-.067-.037*s.depth+.092*sin(a),sin(phase)*.57+sin(turn)*size*.48))
        obj.pivot.rotation.set(.11,turn,.05)
        obj.pivot.scale.setScalar(size)
        obj.swim(t+j)
      }
    }
    const swing=g.mode==='charge'?power:loose?-.51*sin(PI*g.time/.8):0
    const hands=vessel.pose(t,0,0,false,swing,.021,0)
    const start=rig.flex(hands,0,0,0,true)
    const height=cast.loft/149
    const at=u=>{
      const p=start.clone().lerp(path,u)
      p.y+=4*u*(1-u)*height
      return p
    }
    out.arc=Array.from({length:36},(_,i)=>project(at(i/35)))
    out.end=project(path);out.cast=cast
    if(loose){
      const u=sat(g.time/.8)
      rig.connect(start,at(u),.62,true)
      hit.set(path.x,smooth((u-.91)*11)*.71,path.z)
      foam(path,.63*hit.y,t,.19,.65,day)
    }
  }
  function underwater(g,out){
    const t=g.clock,bite=g.mode==='strike'
    const {peck,age}=readFloat(g)
    const tug=bite?1:peck
    const kind=g.spot?.fish
    const danger=kind?.jaws||kind&&mythical(kind)
    const intensity=sat((g.day.depth-1)*.26+(g.day.sky===2?.18:0)+(danger?.26:0))
    const snap=bite?smooth(g.time*4.1):0
    const exposure=bite?1:smooth((age+2.6)/2.6)
    cameraAt(v(-.79-.106*sin(t*.54),-.91-.174*snap,4.96-.403*exposure-.123*snap),
      v(0,-1.07-.046*snap,-.04),36,.014*sin(t*.764)+.013*snap)
    const pos=v(-.86+.071*sin(t*2.4)+(bite?g.time*.171:0),
      -1.036-Math.min(0,age)*.104-tug*.266+.021*cos(t*2.168),.209)
    const float=v(pos.x-.107-.121*peck,1.131-tug*.677,.32)
    rig.connect(float,pos,.57+tug*.38,true,true)
    out.cord=Array.from({length:17},(_,i)=>project(rig.lineCurve.getPoint(i/16)))
    out.float=project(rig.lure.position)
    if(kind){
      const actor=activeFish(kind)
      const heavy=kind.jaws||mythical(kind)||kind.tier===3
      const size=(heavy?3.671:kind.kg<4?2.016:2.612)/spread(kind)
      const hesitate=age<0?.286:.291+.063*sin(7.4*age)
      const retreat=bite?0:(1-exposure)**1.52
      actor.pivot.position.copy(pos)
      if(!bite){
        actor.pivot.position.x+=hesitate+retreat*2.92-.291*peck
        actor.pivot.position.z-=retreat*5.56
        actor.pivot.position.y-=retreat*.5
      }
      actor.pivot.scale.setScalar(size)
      const azimuth=kind.form==='ray'?.22:kind.form==='squid'?.412:heavy?.51:.138
      actor.pivot.rotation.set(kind.form==='ray'?.659:.053+.19*snap,
        azimuth+.196*sin(t*.71)+retreat*.34+.146*snap,-.045+.064*sin(t*3.18)-snap*.05)
      actor.swim(t*kind.pace,bite?1.06:.39+peck*.3,peck*.19)
    }
    dive.move(t,pos,tug,false,intensity)
    out.peck=peck;out.age=age;out.depth=intensity
  }
  function connectFish(g,out,body,tip){
    const f=g.f
    const nose=body.pivot.getWorldPosition(v())
    rig.connect(tip,nose,f.tension/100,false)
    out.strand=Array.from({length:33},(_,j)=>project(rig.lineCurve.getPoint(j/32)))
    out.mouth=project(nose);out.guide=project(tip)
    const risk=f.scrape?Math.sign(f.lane):f.side
    out.reef=project(risk<0?left.position:right.position)
  }
  function playFish(g,out){
    const {f,clock:t}=g,kind=f.fish
    const run=f.phase==='run',load=f.phase==='load'
    const fraction=run?sat(f.time/burst(f)):0
    const airborne=sin(PI*fraction)
    const coil=load?smooth(f.time/kind.warn):0
    out.peak=run&&f.run%2===0?Math.max(0,1-abs(fraction-.423)*2.78):0
    if(huge(kind))return playGiant(g,out,airborne,coil)
    const size=kind.form==='bill'?3.7:kind.jaws?4.093:clamp(1.561+Math.log(g.kg+1)*.496,1.61,3.833)
    const height={leap:2.24,sprint:2.04,dart:.87,roll:1.04,weave:1.39,dive:.62,
      trap:1.34,coil:.921,crush:.87,vault:2.49,tide:1.61,bind:.87,breach:2.311}[kind.style]??1
    const yaw=smooth((t-g.turnTime)/.593)
    const heading=f.side*(2*yaw-1)
    const rise=airborne*height
    const x=1.827+.232*f.lane+heading*(size*.331)
    const body=activeFish(kind)
    const z=1.634+.847*(1-f.distance/22)
    const nose=v(x,.485+rise+.101*sin(t*5.52)+.057*size-.19*coil,z)
    const phase=(heading+1)*PI*.5
    const angle=.061+airborne*clamp(height/size,.23,.872)
    const tilt=kind.form==='ray'?.671:kind.style==='roll'?.72*sin(fraction*tau):.121*sin(t*7)
    body.pivot.position.copy(nose)
    body.pivot.rotation.set(tilt,phase-heading*(kind.jaws?.493:.212)+.187*sin(t*2),-angle)
    body.pivot.scale.setScalar(size)
    body.swim(t*kind.pace,run?1.08:load?.658:.294,airborne*.87)
    const tail=body.pivot.localToWorld(v(.776,0,0))
    hit.set(tail.x,.32+.893*airborne,tail.z)
    const gale=g.day.sky===2?1:.43
    cameraAt(v(.108*sin(t*.31),1.713+.103*sin(.89*t),12.846-airborne*.57),
      v(-.041,1.411+.102*airborne,0),35,.009*gale*sin(1.74*t))
    vessel.boat.position.set(-2.869,.093*sin(1.91*t)*gale,3.421)
    vessel.boat.rotation.z-=airborne*.032
    boatPos.set(-3.71,1,3.421)
    left.position.set(-1.126,.022,.83)
    right.position.set(5.317,.014,1.207)
    left.scale.setScalar(.679);right.scale.setScalar(.683)
    const hands=vessel.pose(t,f.tension/100+airborne*.19+coil*.139,f.pull,g.held,0,0,0)
    const tip=rig.flex(hands,f.tension/100,f.pull,.147*airborne,false)
    connectFish(g,out,body,tip)
    foam(tail,hit.y,t,-f.side,clamp(size*.39,.57,1.63),g.day)
  }
  function playGiant(g,out,air,coil){
    const {f,clock:t,day}=g,kind=f.fish
    const form=kind.form
    const lunge=smooth(air),gale=day.sky===2?1:.23
    const run=f.phase==='run'
    const yaw=smooth((t-g.turnTime)/.814)
    const heading=f.side*(2*yaw-1)
    const body=activeFish(kind)
    const mass=Math.min(1,Math.pow(g.kg/16000,.24))
    const slab=lamps(kind)||form==='demon'||form==='kun'||form==='disk'
    const sprawling=wide.has(form)
    const span=(8.54+mass*10.28)*(slab?.715:sprawling?.549:serpentine.has(form)?.77:1)/spread(kind)
    const angle=.076+(sprawling?.256:.526)*lunge
    const x=2.132+.316*f.lane+.757*heading+(sprawling?.624:0)
    const z=4.41+(1-f.distance/19)*1.83
    const maxHeight=slab?2.12:sprawling?2.11:serpentine.has(form)?2.986:4.071
    const nose=v(x,1.412+maxHeight*air+sin(t*4)*.176-.43*coil,z)
    const azimuth=sprawling?.387:slab?.681:.822
    const rolling=kind.style==='roll'?sin(3*PI*air)*.487:.119*sin(t*4)
    body.pivot.position.copy(nose)
    body.pivot.scale.setScalar(span)
    body.pivot.rotation.set(form==='ray'?.739:rolling-.105,azimuth+.154*heading+.162*cos(t*1.82),-angle)
    body.swim(t*kind.pace*.731,run?.86:.46,air*.93)
    const contact=body.pivot.localToWorld(v(.208+.121*air,-.084,.066))
    hit.set(contact.x,.72+1.61*air,contact.z)
    const boat=vessel.boat
    const heave=gale*(.199*sin(1.74*t)+.064*sin(t*3.51))
    boat.position.set(-5.31,heave-.094*air,2.79)
    boat.rotation.set(sin(t*2)*.081*gale,.304+.054*air,cos(t*1.78)*.066*gale-.064*air)
    boatPos.set(-7.36,1,3.39)
    left.position.set(-2.714,.01,2.127)
    right.position.set(9.53,0,3.36)
    left.scale.setScalar(1.37);right.scale.setScalar(1.61)
    const jolt=run?sin(31*t)*.041*air:0
    const cam=v(.28*sin(t*.273),2.46+.169*sin(t*1.04)*gale+jolt,22.01-.37*air)
    cameraAt(cam,v(-.95,2.13+.107*lunge,0),37,.012*sin(1.17*t)*gale)
    const hands=vessel.pose(t,f.tension/100+air*.31+coil*.132,f.pull,g.held,0,0,0)
    const tip=rig.flex(hands,f.tension/100,f.pull,.061*air,false,2)
    connectFish(g,out,body,tip)
    foam(contact,.67+.94*air,t,-.62*f.side,2.38+mass,day)
    const sheet=body.pivot.localToWorld(v(.196,-.134,.108))
    bow(sheet,.42+.47*air,t*.897,-.9,2.11+.69*mass,day)
  }
  function landing(g,out){
    const t=g.clock,kind=g.f.fish
    const dig=sat(g.kg/45)
    const lift=g.mode==='lift'?sat((g.time-.12)/.76):0
    const scoop=smooth(lift)
    const q=scoop*1.15-dig*sin(lift*PI)*.284
    const fish=activeFish(kind)
    const heavy=g.kg>=70||mythical(kind)
    const size=heavy?5.97/spread(kind):1.39+dig*.93
    const hoop=heavy?sling:net
    hoop.visible=true
    hoop.position.set(heavy?.419-.66*scoop:-.16-.51*scoop,.227+q*(heavy?.573:1),1.964)
    hoop.rotation.z=.053+.069*scoop
    if(heavy){
      hoop.scale.set(1.05,kind.form==='maw'?1.39:1,1.18)
      vessel.boat.position.set(-2.95,.084*sin(t*2),2.367)
      boatPos.set(-3.62,1,2.18)
    }
    fish.pivot.position.copy(hoop.position).add(v(-size*.397,.224,.091))
    fish.pivot.rotation.set(kind.form==='ray'?.61:0,.194,.046)
    fish.pivot.scale.setScalar(size)
    fish.swim(t,.53+sin(PI*lift)*.38)
    cameraAt(heavy?v(.27,4.019,11.15):v(.436,4.39,7.43),v(-.86,.937,1.72),heavy?38:42)
    const hands=vessel.pose(t,.21,0,false,0,0,.61)
    const tip=rig.flex(hands,.19,0,.3,false)
    rig.connect(tip,fish.pivot.position,.38,false)
    hit.set(-.521,.64,1.93)
    foam(hoop.position,.414+.674*sin(scoop*PI),t,1,heavy?1.63:.947,g.day)
    out.heavy=heavy
  }
  function specimen(g,display,out){
    const {kind,x,y,width,height,yaw,spin}=display
    const t=g.clock
    cameraAt(v(0,0,8.6),v(0,0,0),31)
    camera.setViewOffset(1280,720,640-x,360-y,1280,720)
    if(kind){
      const swimmer=activeFish(kind)
      const obj=swimmer.pivot
      obj.rotation.set(kind.form==='ray'?.79:.051,yaw+sin(t*.59)*spin,.027*sin(t*1.197))
      obj.scale.setScalar(1)
      obj.position.set(0,0,0)
      swimmer.swim(t*.66,.32)
      const off=kind.form==='squid'||kind.form==='spider'||kind.form==='shell'?.21:kind.form==='bill'?.361:kind.form==='orb'?.318:kind.form==='carp'?.601:.463
      const factor=kind.form==='bill'?1.57:kind.form==='saw'?1.5:kind.form==='carp'||kind.trait==='firebirds'?1.53:1.18
      const tall=wide.has(kind.form)?1.32:lamps(kind)||kind.form==='disk'||kind.tier===5||kind.form==='demon'?.94:.657
      const k=Math.min(width/factor,height/tall)*.00695
      obj.scale.setScalar(k)
      obj.position.copy(v(-off,0,0).applyQuaternion(obj.quaternion).multiplyScalar(k))
    }
    dive.move(t,v(),0,true,1)
    out.depth=-1
  }
  return function draw(g,display){
    if(site!==g.day.site){
      if(terrain){retire(terrain.shore);retire(terrain.floor)}
      site=g.day.site
      terrain=makeIsland(world,site)
    }
    for(const item of fishCache.values())item.pivot.visible=false
    for(const s of clusters)if(s)s.pivot.visible=false
    const t=g.clock
    const out={peak:0}
    const shelf=!!display
    const under=shelf||g.mode==='wait'||g.mode==='strike'
    const fight=g.mode==='fight'&&!shelf
    const cast=['aim','charge','flight'].includes(g.mode)&&!shelf
    vessel.boat.visible=!under
    vessel.boat.position.set(-1.885,.056*sin(1.91*t),4.847)
    vessel.boat.rotation.set(.032*sin(t*1.83),.265,.027*sin(t*2.71))
    boatPos.set(-2.71,under?0:1,4.847)
    left.visible=right.visible=fight
    terrain.shore.visible=!under
    terrain.shore.rotation.y=cast?-.62:0
    terrain.floor.visible=!shelf
    rig.arm.visible=!under
    sling.visible=net.visible=rig.lure.visible=rig.hook.visible=rig.line.tube.visible=false
    dive.root.visible=false
    hit.set(0,0,0)
    foam(hit,0,t,0);bow(hit,0,t,0)
    if(shelf)specimen(g,display,out)
    else if(cast)castScene(g,out)
    else if(under)underwater(g,out)
    else if(fight)playFish(g,out)
    else landing(g,out)
    const flash=storm(g.day,t,camera,under,out.peak)
    const mist=under?0x052b42:g.day.sky===2?0x375263:[0xd6bda8,0x92bbd1,0x966271][g.day.tide]
    world.background=new T.Color(mist)
    world.fog=new T.FogExp2(mist,under?(shelf?.002:.092):g.day.sky===2?.0141:.012)
    sun(g.day,under,flash,out.depth,shelf)
    water.light(g.day,t,camera,hit,boatPos,flash)
    terrain.update(t)
    renderer.shadowMap.needsUpdate=true
    water.draw(camera,terrain.floor,under,out.depth)
    return out
  }
}
