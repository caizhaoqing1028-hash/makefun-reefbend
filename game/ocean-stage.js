import {T,v,group,retire,sat,smooth,mix,ball,beam,curve,bake,hoop,tau} from './model-kit.js'
import {buildTackle,netHoop,towingGear} from './bent-rod.js'
import {launchBoat} from './skipper.js'
import {buildFish} from './reef-fish.js'
import {makeIsland,reef} from './atoll.js'
import {lagoon,floatHull} from './lagoon.js'
import {whitewater,squall} from './storm.js'
import {diveLife} from './deep-water.js'
import {burst,clamp,surge} from './line-fight.js'
import {charge,readFloat} from './angler.js'
import {rods,castPath,shoals,fishery} from './tidewater.js'
import {lengthOf} from './catch-log.js'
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
    if(day.site===2&&night&&!under){
      ambient.color.set(0x6193b7)
      ambient.groundColor.set(0x2c6d9a)
      rim.color.set(0x8ae2ff)
      key.color.set(0xa4d0ef)
      key.intensity=1.08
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
    const saddle=hoop(frame,0xe7a03f,s*.978,0,0,.98,.045,56)
    saddle.rotation.y=PI/2
    for(let i=0;i<2;i++){
      const lead=hoop(frame,0x243441,s*.978+.035*(2*i-1),0,0,.986,.015,48)
      lead.rotation.y=PI/2
    }
    for(const side of [1,-1]){
      curve(frame,0xe7c075,[[s*.978,.134,.981*side],[s*.82,1.17,.486*side],[0,1.618,.12*side]],.013)
      for(let i=0;i<5;i++){
        const h=i*.23
        const band=hoop(frame,0x1a2431,s*.978,.976*sin(h),.978*side*cos(h),.049,.012)
        band.rotation.x=PI/2-h*side
      }
    }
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
  const vessel=launchBoat(world),tow=towingGear(world)
  const foam=whitewater(world),bow=whitewater(world),churn=whitewater(world)
  const storm=squall(world),dive=diveLife(world)
  const fishCache=new Map(),clusters=[]
  const left=reef(world,0,-.729,1.24,-1),right=reef(world,0,4.51,1.05,1)
  const hit=v(),boatPos=v()
  const beacon=group(world)
  beam(beacon,0xcd5215,[0,0,0],[0,.136,0],.014)
  ball(beacon,new T.MeshBasicMaterial({color:0xffcb42}),0,.186,0,.059,.123,.059)
  let terrain,site=-1
  function schoolFish(id,kind,feature){
    if(feature)return activeFish(kind)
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
    fishCache.delete(kind)
    fishCache.set(kind,swimmer)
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
    cameraAt(v(-4.8+.067*sin(t*.38),4.24+.067*sin(1.063*t),11.92),v(.8,2.227,1),47)
    vessel.boat.position.copy(castPoint(146,2.87))
    vessel.boat.rotation.y=.603
    floatHull(vessel.boat,day,t,loose?.053*sin(PI*g.time/.8):0)
    boatPos.copy(vessel.boat.position)
    boatPos.y=1;boatPos.x-=1.24;boatPos.z+=.64
    const path=castPoint(cast.x,cast.metres)
    const schools=loose?g.departing:shoals(day)
    out.schools=schools
    for(let i=0;i<schools.length;i++){
      const s=schools[i]
      const centre=castPoint(s.x,s.metres)
      s.point=project(centre)
      const lone=s.giant||s.fish.kg>50||s.fish.form==='bill'||s.fish.form==='ray'
      for(let j=0;j<(lone?1:4);j++){
        const obj=schoolFish(i*4+j,s.fish,lone)
        const a=t*.735+j*1.55
        const distance=camera.position.distanceTo(centre)
        const size=distance*(lone?.179/spread(s.fish):.048+.005*j)
        const phase=a*(lone?.68:1)
        const turn=.473+cos(phase)*(lone?.57:.81)
        obj.pivot.position.copy(centre).add(v(cos(phase)*.68-cos(turn)*size*.48,
          (lone?-.107:-.071)-.037*s.depth+.081*sin(a),sin(phase)*.57+sin(turn)*size*.48))
        obj.pivot.rotation.set(.11,turn,.05)
        obj.pivot.scale.setScalar(size)
        obj.swim(t+j)
      }
    }
    if(!loose&&day.lastGuide!=null&&day.trail===day.site&&fishery[day.lastGuide]){
      const released=fishery[day.lastGuide]
      const scout=schoolFish(12,released,false)
      const lead=schools[g.target]?.giant?schools[g.target]:schools[1]
      const p=castPoint(574,4.91)
      const goal=castPoint(lead.x,lead.metres)
      const q=(.217*t)%1
      const a=smooth(q)
      const route=p.lerp(goal,a)
      route.x+=.71*sin(PI*q)
      route.y=-.091-.389*(1-sin(PI*q))+.044*sin(5*t)
      const direction=Math.atan2(goal.z-route.z,route.x-goal.x)
      scout.pivot.position.copy(route)
      scout.pivot.rotation.set(.069,direction,.021)
      scout.pivot.scale.setScalar(1.614+.174*sin(3.2*t))
      scout.swim(t*1.787)
      beacon.position.copy(scout.pivot.localToWorld(v(.244,.11,0)))
      beacon.visible=true
      out.beacon=project(beacon.position)
      out.guided=project(goal)
    }
    const swing=g.mode==='charge'?power:loose?-.51*sin(PI*g.time/.8):0
    const hands=vessel.pose(t,0,0,false,swing,.021,0)
    const start=rig.flex(hands,0,0,0,true)
    const height=cast.loft/95
    const at=u=>{
      const p=start.clone().lerp(path,u)
      p.y+=4*u*(1-u)*height
      return p
    }
    out.arc=Array.from({length:65},(_,i)=>project(at(i/64)))
    out.end=project(path);out.cast=cast
    out.pole=Array.from({length:29},(_,j)=>project(rig.pole.getPoint(j/28)))
    if(loose){
      const u=sat(g.time/.8)
      rig.connect(start,at(u),.62,true)
      out.live=Array.from({length:33},(_,j)=>project(rig.lineCurve.getPoint(j/32)))
      out.lure=project(rig.hook.position)
      hit.set(path.x,smooth((u-.91)*11)*.71,path.z)
      foam(path,.63*hit.y,t,.19,.65,day)
    }else{
      const leader=start.clone().add(v(.114+.121*sin(t*3.63),-.527,-.024*cos(5*t)))
      rig.connect(start,leader,.42,false)
      out.lure=project(leader)
    }
  }
  function underwater(g,out){
    const t=g.clock,bite=g.mode==='strike'
    const {peck,age}=readFloat(g)
    const tug=bite?.58+.42*smooth(g.time/.145):peck
    const kind=g.spot?.fish
    const danger=kind?.jaws||kind&&mythical(kind)
    const intensity=sat((g.day.depth-1)*.26+(g.day.sky===2?.18:0)+(danger?.26:0))
    const snap=bite?smooth(g.time*4.1):0
    const exposure=bite?1:smooth((age+2.6)/2.6)
    const plunge=bite?0:(1-sat(g.time/.71))**2
    cameraAt(v(-.79-.106*sin(t*.54),-.91-.174*snap+.37*plunge,4.96-.403*exposure-.123*snap+.43*plunge),
      v(0,-1.07-.046*snap,-.04),36+3.7*plunge,.014*sin(t*.764)+.013*snap-.026*plunge)
    const pos=v(-.86+.071*sin(t*2.4)+(bite?g.time*.171:0),
      -1.036-Math.min(0,age)*.104-tug*.266+.021*cos(t*2.168),.209)
    const float=v(pos.x-.107-.121*peck,.901-tug*.641,.32)
    rig.connect(float,pos,.57+tug*.38,true,true)
    out.cord=Array.from({length:17},(_,i)=>project(rig.lineCurve.getPoint(i/16)))
    out.float=project(rig.lure.position)
    if(kind){
      const actor=activeFish(kind)
      const heavy=kind.jaws||mythical(kind)||kind.tier===3
      const size=(heavy?lamps(kind)?3.2:3.74:kind.kg<4?2.016:2.612)/spread(kind)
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
  function towBoat(g,scale){
    if(g.f.motor<=0)return
    const phase=1-g.f.motor/1.34
    const turn=sin(PI*phase)
    const dx=g.f.motorSide*turn*scale
    vessel.boat.position.x+=dx
    vessel.boat.position.z-=scale*turn*.714
    vessel.boat.rotation.z-=.136*turn
    vessel.boat.rotation.y+=.169*turn
    boatPos.x+=dx
    boatPos.z-=turn*.573
    const jet=vessel.boat.localToWorld(v(-.428,0,1.15))
    churn(jet,turn*.864,g.clock,-g.f.motorSide,1.36,g.day)
  }
  function connectFish(g,out,body,tip){
    const f=g.f
    const nose=body.pivot.getWorldPosition(v())
    rig.connect(tip,nose,f.tension/100,false)
    out.strand=Array.from({length:33},(_,j)=>project(rig.lineCurve.getPoint(j/32)))
    out.mouth=project(nose);out.guide=project(tip)
    out.pole=Array.from({length:29},(_,j)=>project(rig.pole.getPoint(j/28)))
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
    const pullBack=(1-sat(g.time/.821))**2
    cameraAt(v(.108*sin(t*.31),1.713+.103*sin(.89*t),12.846-airborne*.57-.71*pullBack),
      v(-.041,1.411+.102*airborne,0),35+1.6*pullBack,.009*gale*sin(1.74*t))
    vessel.boat.position.set(-2.869,.093*sin(1.91*t)*gale,3.421)
    floatHull(vessel.boat,g.day,t,airborne*.018)
    boatPos.set(-3.71,1,3.421)
    towBoat(g,.568)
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
    const runX=2.132+.316*f.lane+.757*heading+(sprawling?.624:0)
    // Outbound giants turn toward deeper water as they near the far rock.
    const x=runX<=1.78?runX:1.78+.958*(1-Math.exp((1.78-runX)/.958))
    const z=4.41+(1-f.distance/19)*1.83-.62*Math.max(0,runX-2.51)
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
    boat.position.set(-5.31,0,2.79)
    boat.rotation.y=.304+.054*air
    floatHull(boat,day,t,air*.048)
    boatPos.set(-7.36,1,3.39)
    towBoat(g,1.123)
    left.position.set(-2.411,.01,1.416)
    right.position.set(9.53,0,3.36)
    left.scale.setScalar(1.37);right.scale.setScalar(1.61)
    const jolt=run?sin(31*t)*.041*air:0
    const pullBack=(1-sat(g.time/.937))**2
    const cam=v(.28*sin(t*.273)-.883*pullBack,2.46+.169*sin(t*1.04)*gale+jolt-.49*pullBack,22.01-.37*air-1.3*pullBack)
    cameraAt(cam,v(-.95,2.13+.107*lunge,0),37+1.8*pullBack,.012*sin(1.17*t)*gale)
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
    const pull=sat(g.time/.933)
    const approach=g.mode==='net'?smooth(pull):1
    const lean=sin(PI*lift)
    const settle=g.mode==='lift'?.123*lean*sin(14*lift):0
    if(!heavy){
      const size=1.31+dig*.94
      net.visible=true
      net.position.set(-.172-.51*scoop,.191+q+settle,.82+.544*approach)
      net.rotation.z=.053+.079*scoop
      fish.pivot.position.copy(net.position).add(v(-size*.443+.67*(1-approach),.186,.07))
      fish.pivot.rotation.set(kind.form==='ray'?.51:0,.154,.061+lean*.19)
      fish.pivot.scale.setScalar(size)
      cameraAt(v(1.06+approach*.82,3.31+.923*approach,8.97-.93*approach),v(-.89,.92,1.72),38)
      floatHull(vessel.boat,g.day,t,lean*.035)
      hit.set(-.52,.64,1.93)
      foam(net.position,.271+.714*lean,t,1,.87,g.day)
    }else{
      // Bring a large animal alongside, keeping the whole boat in shot. The two
      // saddle straps dip under the hull load before they take the weight.
      const metres=lengthOf(kind,g.kg)
      const size=clamp(metres+1.537,4.31,13.27)/Math.sqrt(spread(kind))
      const h=(lamps(kind)||kind.form==='demon'?.287:kind.form==='ray'?.182:.166)*size
      const scale=clamp((size-4.17)/7,0,1)
      const offset=1.27+scale*1.84
      const aft=-2.81-scale*.97
      vessel.boat.position.set(aft,0,2.169)
      vessel.boat.rotation.y=.047
      floatHull(vessel.boat,g.day,t,.027+.109*lean)
      boatPos.set(aft-2.24,1,2.21)
      const span=kind.form==='squid'||kind.form==='spider'
      const jawX=aft+(span?size*.36:1.387)+(1-approach)*1.461+scoop*-.236
      const jawY=.082+.134*h-.34*lean+.617*scoop+.07*cos(2*t)
      fish.pivot.position.set(jawX,jawY,1.14+.213*approach)
      fish.pivot.rotation.set(.142+.042*lean,.081,.031+settle*.11)
      fish.pivot.scale.setScalar(size)
      const mid=fish.pivot.localToWorld(v(span?.318:.361,0,0))
      sling.visible=true
      sling.scale.set(.164*size,h*.981*(1.16-.22*scoop),Math.max(.91,h*.871)*(1.34-.32*scoop))
      sling.position.copy(mid)
      sling.position.y-=.563*(1-scoop)+lean*.118
      sling.rotation.set(.142,.081,.031+settle*.11)
      const end=sling.localToWorld(v(0,1.618,.12))
      const bollard=vessel.boat.localToWorld(v(.602,.794,-.629))
      tow.span(bollard,end,.133+(1-scoop)*.79)
      const height=7.731+4.47*scale
      const pan=approach*.8
      cameraAt(v(-2.531+2.281*pan,height+pan*1.18,12.88+5.09*scale-.267*pan),
        v(-1.739+scale*1.69,.096,.735),37.4,-.018+.009*lean)
      hit.set(mid.x,.51+lean,mid.z)
      foam(v(mid.x+size*.215,0,mid.z),.214+.581*lean,t,1,offset*.52,g.day)
      bow(v(mid.x-size*.172,0,mid.z+h*.569),.23+.617*lean,t,-1,offset*.344,g.day)
      out.scale=project(mid)
      out.weight=g.kg
    }
    fish.swim(t,.38+lean*.73)
    const hands=vessel.pose(t,.21,0,false,0,0,.61)
    const tip=rig.flex(hands,.19,0,.3,false)
    rig.connect(tip,fish.pivot.position,.56,false)
    out.strand=Array.from({length:33},(_,j)=>project(rig.lineCurve.getPoint(j/32)))
    out.mouth=project(fish.pivot.position)
    out.guide=project(tip)
    out.pole=Array.from({length:29},(_,j)=>project(rig.pole.getPoint(j/28)))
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
    rig.outfit(g.day.rod,t,fight&&huge(g.f.fish))
    beacon.visible=tow.root.visible=sling.visible=net.visible=rig.lure.visible=rig.hook.visible=rig.line.tube.visible=false
    dive.root.visible=false
    hit.set(0,0,0)
    foam(hit,0,t,0);bow(hit,0,t,0);churn(hit,0,t,0)
    if(shelf)specimen(g,display,out)
    else if(cast)castScene(g,out)
    else if(under)underwater(g,out)
    else if(fight)playFish(g,out)
    else landing(g,out)
    const flash=storm(g.day,t,camera,under,out.peak)
    const polar=g.day.site===2&&g.day.tide===2
    const mist=under?0x052b42:polar?0x1b4a63:g.day.sky===2?0x375263:[0xc7a895,0x8bb6cb,0x916167][g.day.tide]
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
