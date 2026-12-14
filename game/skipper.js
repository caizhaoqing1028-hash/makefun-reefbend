import { T, v, tau, group, mesh, ball, orb, cube, beam, curve, hoop, drum, surface, bake, canvasMap, decal, rng, sat, mix } from './model-kit.js'

const shell=0xeca023,soot=0x121820,navy=0x253747,lining=0x8a4715
const silver=0xb1c5cc,reflector=0xffedb3,red=0xc8381a,black=0x101416
const skin=0x9c5333,beard=0x2c211a
const thread=0x50616a
const {sin,cos,PI}=Math
const fold=(u,t)=>.41*sin(12*u+13*t)+.31*cos(21*u-18*t)+.18*sin(5*u+65*t+.24*sin(8*u))+.10*cos(67*u+16*t)

// Section positions are in metres along the local vertical. Each layer can shift
// its centre independently so the ribs, neck and hand are anatomically offset.
function fitted(p,colour,rings,wrinkle=0,n=32){
  const geom=surface(n,(rings.length-1)*3,(u,t)=>{
    const b=t*(rings.length-1)
    const lo=Math.min(Math.floor(b),rings.length-2)
    const a=rings[lo],d=rings[lo+1],f=b-lo
    const interp=i=>mix(a[i]??0,d[i]??0,f)
    const angle=u*tau
    const x=interp(3),z=interp(4)
    const shift=wrinkle*fold(angle,t)*sin(t*PI)
    return [x+(interp(1)+shift)*cos(angle),interp(0)+shift*.35,z-(interp(2)+shift)*sin(angle)]
  })
  // Average normals around the stitched seam.
  const normals=geom.attributes.normal
  for(let i=0;i<normals.count;i+=n+1){
    const val=v().fromBufferAttribute(normals,i).add(v().fromBufferAttribute(normals,i+n)).normalize()
    normals.setXYZ(i,val.x,val.y,val.z)
    normals.setXYZ(i+n,val.x,val.y,val.z)
  }
  return mesh(p,geom,colour)
}
const slicker=new T.MeshPhongMaterial({color:shell,specular:0x454039,shininess:14,side:T.DoubleSide})
const fabric=new T.MeshPhongMaterial({color:navy,specular:0x121d24,shininess:7,side:T.DoubleSide})
for(const m of [slicker,fabric]){
  m.userData.keep=true
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 cloth;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cloth=position;')
    s.fragmentShader='varying vec3 cloth;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float fray=fract(sin(dot(floor(cloth.xy*418.+cloth.zz*172.),vec2(4.76,11.75)))*4711.34);
      outgoingLight*=.91+.15*fray;
      float f=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
      outgoingLight+=vec3(.58,.35,.12)*f*smoothstep(.0,.7,normal.y+.34*normal.x);
      #include <opaque_fragment>
    `)
  }
}
function makeHead(body){
  const head=group(body,.064,.611,0)
  fitted(head,skin,[[-.038,.061,.073],[.018,.089,.083,.047],[.049,.099,.094,.032],
    [.094,.116,.092,.016],[.131,.116,.098,.006],[.168,.114,.087,.004],[.209,.085,.075],
    [.231,.013,.009]])
  fitted(head,beard,[[-.043,.049,.048,.069],[-.018,.106,.079,.04],[.021,.104,.091,.032],
    [.044,.097,.092,.017],[.091,.042,.097,-.014]],.003)
  const nose=group(head,.126,.08,0)
  fitted(nose,0xba6840,[[0,.023,.021,.008],[.012,.022,.023,.013],[.054,.012,.011,-.002]])
  for(const side of [-1,1]){
    ball(head,skin,-.021,.074,.094*side,.025,.044,.017)
    ball(head,beard,-.053,.117,.082*side,.046,.068,.018)
    curve(head,black,[[.108,.125,.072*side],[.048,.129,.106*side],[-.041,.124,.104*side]],.009)
    const lens=ball(head,0x0a222c,.116,.117,.057*side,.022,.034,.061)
    lens.rotation.y=side*.363
    curve(head,0xd6a556,[[.134,.129,.012*side],[.137,.126,.068*side],[.103,.124,.105*side]],.0037)
    curve(head,beard,[[.144,.061,0],[.129,.051,.028*side],[.115,.025,.058*side]],.014)
  }
  ball(head,0x1f1c20,.132,.036,0,.014,.005,.042)
  const cap=group(head,-.01,.159,0)
  cap.rotation.z=-.037
  fitted(cap,0x162431,[[0,.133,.109],[.019,.142,.114],[.082,.113,.102],[.109,.073,.063],[.114,.004,.004]],.003)
  const bill=(u,w)=>{
    const a=(u-.5)*2.35
    const x=(.12+.155*w)*cos(a)
    return [x,-.008-.014*w-.027*sin(a)**2,.134*sin(a)]
  }
  mesh(cap,surface(24,7,bill),navy)
  curve(cap,lining,Array.from({length:21},(_,i)=>bill(i/20,1)),.005)
  curve(cap,silver,[[.093,.057,.084],[.129,.061,.032],[.134,.06,-.049]],.006)
  for(let j=0;j<6;j++){
    const a=tau*j/6
    curve(cap,thread,[[.138*cos(a),.009,.105*sin(a)],[.114*cos(a),.081,.099*sin(a)],[0,.112,0]],.0022,9,4)
  }
  ball(cap,navy,0,.118,0,.012,.009,.012)
  bake(head)
  return head
}
function lifeVest(body){
  const coat=group(body)
  fitted(coat,slicker,[[-.13,.16,.188,0],[-.108,.18,.202],[-.034,.165,.224],
    [.072,.135,.197,.007],[.136,.151,.202,.004],[.201,.147,.208,.002],
    [.296,.151,.218,.007],[.41,.172,.252,.013],[.47,.142,.253,.027],
    [.514,.128,.21,.04],[.536,.102,.116,.04]],.018,48)
  // Cinched waist, stowed hood and rain collar.
  fitted(coat,soot,[[.014,.169,.225],[.079,.163,.215,.014]])
  fitted(coat,0x272834,[[.095,.17,.218],[.131,.171,.216]])
  fitted(coat,slicker,[[.405,.154,.207,-.02],[.487,.209,.21,-.013],[.559,.215,.178,-.028],
    [.59,.171,.15,.022],[.603,.143,.123,.044]],.013)
  fitted(coat,soot,[[.576,.15,.141,.045],[.634,.13,.118,.044],[.651,.102,.109,.033]],.009)
  fitted(coat,navy,[[.378,.052,.126,-.129],[.461,.104,.224,-.134],[.526,.104,.211,-.122],
    [.572,.076,.172,-.104],[.585,.036,.105,-.089]],.022)
  for(const side of [-1,1]){
    const point=(x,y,z)=>[x,y,z*side]
    const straps=[point(-.153,.059,.092),point(-.179,.298,.142),point(-.116,.492,.151),
      point(.068,.522,.158),point(.176,.412,.125),point(.163,.202,.101),point(.14,.061,.097)]
    curve(coat,soot,straps,.054,26)
    const panel=group(coat,.154,.316,side*.096)
    panel.rotation.z=-.096
    fitted(panel,0xaf3017,[[-.188,.049,.056],[-.166,.078,.071],[.023,.085,.079],[.158,.054,.064,-.007],[.196,.01,.031,-.031]],.006)
    cube(panel,reflector,.062,.107,0,.018,.044,.12).rotation.z=.228
    cube(panel,black,.067,-.068,0,.033,.106,.112)
    cube(panel,0x36434a,.085,-.035,0,.011,.028,.121)
    curve(coat,thread,[point(-.128,.121,.154),point(-.153,.318,.178),point(-.121,.453,.177)],.009)
  }
  const beacon=group(coat,.085,.443,.18)
  cube(beacon,0x1a2530,0,0,0,.082,.129,.066)
  beam(beacon,0x171b1e,[.017,.05,.015],[.04,.197,.015],.009,.004)
  for(let j=0;j<4;j++)cube(beacon,thread,0,.012-j*.012,.034,.061,.004,.004)
  cube(beacon,0xd5ed93,.019,.042,.034,.017,.009,.004)
  cube(coat,0x323e40,.176,.057,0,.022,.059,.071)
  const jacketBack=group(coat,-.169,.289,0)
  jacketBack.rotation.y=-PI/2
  cube(jacketBack,navy,0,0,0,.29,.211,.071)
  cube(jacketBack,reflector,0,.043,.043,.252,.037,.008)
  cube(jacketBack,0xe57425,0,-.025,.043,.252,.015,.008)
  return bake(coat)
}
function rainSleeve(p,s){
  const upper=group(p),lower=group(p),hand=group(p)
  fitted(upper,slicker,[[-.196,.011,.032],[-.174,.076,.077],[-.133,.09,.093],
    [-.076,.101,.097],[.009,.096,.093],[.052,.109,.099],[.103,.115,.101],
    [.162,.103,.091],[.205,.059,.06],[.222,.003,.002]],.014,30)
  fitted(upper,0x2a3740,[[.022,.113,.107],[.079,.116,.11]])
  fitted(upper,reflector,[[.04,.115,.109],[.056,.118,.113]])
  fitted(lower,slicker,[[-.149,.048,.048],[-.101,.067,.066],[-.065,.082,.079],
    [-.02,.082,.075],[.029,.087,.086],[.085,.091,.088],[.13,.086,.085],[.157,.046,.05]],.012,30)
  fitted(lower,soot,[[-.164,.05,.051],[-.105,.07,.067],[-.089,.075,.074]])
  fitted(lower,0xbd7324,[[-.091,.077,.076],[-.074,.084,.081]])
  ball(hand,0x1d272f,0,0,0,.06,.071,.052)
  for(let i=0;i<4;i++){
    const y=.04-i*.026
    const digit=ball(hand,0x2b3034,.033,y,.017*s,.043,.016,.045)
    digit.rotation.z=-.232
    orb(hand,0x94654c,.053,y-.009,-.021*s,.02,.014,.018)
  }
  ball(hand,0xb87d60,-.008,.049,.037*s,.043,.025,.024).rotation.z=.581
  bake(hand);bake(upper);bake(lower)
  function sleeve(piece,a,b,len){
    piece.position.lerpVectors(a,b,.5)
    const direction=a.clone().sub(b)
    piece.scale.y=direction.length()/len
    piece.quaternion.setFromUnitVectors(v(0,1,0),direction.normalize())
  }
  // Use the two-link solution on the pole side of the shoulder plane.
  return function bend(shoulder,wrist){
    const axis=wrist.clone().sub(shoulder)
    const l=axis.length()
    axis.normalize()
    const reach=Math.min(.698,l)
    const reachToElbow=(.355**2-.345**2+reach**2)/(2*reach)
    const plane=v(-.162,-1,.406*s)
    plane.addScaledVector(axis,-axis.dot(plane)).normalize()
    const joint=shoulder.clone().addScaledVector(axis,reachToElbow)
    joint.addScaledVector(plane,Math.sqrt(Math.max(.003,.355**2-reachToElbow**2)))
    sleeve(upper,shoulder,joint,.345)
    sleeve(lower,joint,wrist,.301)
    hand.position.copy(wrist)
    hand.rotation.z=-.321
  }
}
function seaBoots(p,s){
  const foot=group(p,s*.225-.092,.097,s*.215)
  foot.rotation.y=-s*.44
  ball(foot,soot,.064,-.044,0,.166,.053,.066)
  fitted(foot,black,[[-.038,.148,.071,.052],[.014,.121,.067,.021],[.121,.066,.061],[.192,.076,.075]])
  drum(foot,0xeb9722,0,.184,0,.079,.016)
  bake(foot)
  const calf=group(p),leg=group(p)
  fitted(calf,fabric,[[-.19,.079,.073],[-.137,.089,.086],[-.09,.094,.09],[0,.085,.083],
    [.084,.099,.098],[.17,.091,.089],[.199,.053,.046]],.012)
  fitted(leg,fabric,[[-.229,.08,.082],[-.184,.114,.108],[-.072,.109,.113],
    [.055,.119,.12],[.149,.125,.127],[.23,.109,.102]],.012)
  cube(leg,0x303d4a,0,.026,s*.105,.164,.186,.052)
  cube(leg,soot,0,.089,s*.134,.168,.054,.012)
  bake(calf);bake(leg)
  const ankle=foot.position.clone().add(v(0,.074,0))
  return function kneel(hip){
    const knee=v(mix(ankle.x,hip.x,.36)+.192,.526,.198*s)
    for(const [obj,u,w] of [[leg,hip,knee],[calf,knee,ankle]]){
      obj.position.lerpVectors(u,w,.5)
      obj.quaternion.setFromUnitVectors(v(0,1,0),u.clone().sub(w).normalize())
    }
  }
}
function reelAssembly(p){
  const reel=group(p)
  const spindle=group(reel)
  const drumAxis=(base,x,y,z,r,h,col)=>{
    const piece=drum(base,col,x,y,z,r,h,r,24)
    piece.rotation.x=PI/2
  }
  drumAxis(reel,0,0,0,.093,.122,0x282d30)
  drumAxis(reel,0,0,0,.096,.087,0xc6a152)
  for(const s of [-1,1]){
    drumAxis(reel,0,0,.054*s,.108,.014,0xd69b3a)
    hoop(reel,silver,0,0,.065*s,.087,.004)
    drumAxis(reel,0,0,.067*s,.073,.02,0x2a323b)
  }
  drumAxis(reel,0,0,.077,.042,.02,silver)
  drumAxis(spindle,0,0,.101,.023,.051,0x161b24)
  beam(spindle,silver,[0,0,.11],[0,.094,.12],.013)
  beam(spindle,0x21262f,[0,.094,.113],[0,.094,.192],.019)
  spindle.removeFromParent()
  bake(reel);bake(spindle)
  reel.add(spindle)
  return {reel,spindle}
}
function fisherman(deck){
  const base=group(deck,.056,.703,0)
  const legs=[seaBoots(base,-1),seaBoots(base,1)]
  const body=group(base)
  lifeVest(body)
  const head=makeHead(body)
  const port=rainSleeve(base,-1),starboard=rainSleeve(base,1)
  const {reel,spindle}=reelAssembly(base)
  let turn=0,previous=0
  function pose(t,effort,steer,wind,cast,aim,net){
    const heave=Math.sin(t*2.261)
    const force=sat(effort)
    const brace=sat(.91*force+.227*cast)
    body.position.set(-.155-.052*brace,.935-.125*brace-.03*heave,0)
    body.rotation.set(steer*-.123,.327-.231*steer,.071+.264*brace-.12*net+.031*heave)
    head.rotation.set(.072*.68,.032-.19*steer+.11*aim,-.19-.079*brace)
    body.updateMatrixWorld(true)
    for(const s of [-1,1]){
      legs[(s+1)/2](body.position.clone().add(v(0,0,.138*s)))
    }
    const assy=v(.071-.086*force,1.107+.091*force+.17*cast-.072*net,.011)
    const dir=v(.51-.79*cast-.163*force,.86+.2*force-.21*net,-.32+aim*.35+steer*.24).normalize()
    const grip=assy.clone()
    const forward=assy.clone().addScaledVector(dir,.221)
    const handle=assy.clone().addScaledVector(dir,-.338)
    reel.position.copy(assy).add(v(.096,-.043,.052))
    if(wind)turn+=Math.min(t-previous,.15)*11.832
    previous=t
    spindle.rotation.z=turn
    const crank=reel.position.clone().add(v(-sin(turn)*.094,cos(turn)*.094,.173))
    const shoulder=s=>base.worldToLocal(body.localToWorld(v(.032,.405,.241*s)))
    port(shoulder(-1),forward)
    starboard(shoulder(1),crank)
    return {grip:base.localToWorld(grip),forward:base.localToWorld(forward),handle:base.localToWorld(handle)}
  }
  return pose
}

// A working transom, with padded combing, stainless rails and a bait well.
export function launchBoat(parent){
  const boat=group(parent)
  const deck=group(boat)
  const railCol=0x91a3a8,white=0xdedaca,hullCol=0x0c384d
  const contour=(u,w,s)=>{
    const x=.728-u*5.72
    const end=Math.max(0,(u-.56)/.44)
    const z=(.82+.32*Math.sin(PI*u)-.66*end**2)*(.83+w*.17)
    return [x-.13*(1-w),-.37+1.17*w+.55*end**2,s*z]
  }
  for(const side of [-1,1]){
    for(const [lo,hi,col] of [[0,.322,0x8c3924],[.322,.461,0xc53c1e],[.461,.501,white],
      [.501,.812,hullCol],[.812,.854,0x941f1a],[.854,1,white]]){
      mesh(deck,surface(48,4,(a,b)=>contour(a,mix(lo,hi,b),side)),col)
    }
    for(const [w,col] of [[1,white],[.919,black],[.78,silver]]){
      const path=Array.from({length:34},(_,i)=>contour(i/33,w,side))
      curve(deck,col,path,w===1?.043:.016,48)
    }
    for(let j=0;j<10;j++){
      const [x,y,z]=contour(.021+j*.056,.665,side)
      orb(deck,railCol,x,y,z,.014)
    }
    const path=[[-4.01,1.59,.78*side],[-2.26,1.31,1.033*side],[-.892,1.157,.889*side],[.464,1.14,.821*side],[.665,1.072,.736*side]]
    curve(deck,railCol,path,.021)
    for(const [x,y,z]of path)beam(deck,railCol,[x,.772,z],[x,y,z],.022)
    for(const dx of [-.83,-1.89]){
      beam(deck,railCol,[dx,1.16,.84*side],[dx-.1,.462,side*1.13],.015)
      const fender=group(deck,dx-.092,.636,side*1.131)
      fitted(fender,white,[[-.316,.021,.022],[-.275,.105,.102],[.178,.113,.119],[.25,.035,.051]])
      drum(fender,hullCol,0,.196,0,.083,.078,.106)
    }
  }
  cube(deck,hullCol,.66,.208,0,.074,.947,1.6)
  cube(deck,white,.662,.746,0,.165,.12,1.696)
  cube(deck,0x4f5e5a,-1.284,.558,0,3.882,.164,1.741)
  for(let i=0;i<17;i++)cube(deck,0x956036,-1.241,.65,-.82+i*.1,3.714,.039,.09)
  for(let i=0;i<6;i++)hoop(deck,0xb78c51,-.733,.73+i*.039,.483,.253,.023).rotation.x=PI/2
  const ring=group(deck,-1.475,.981,1.05)
  hoop(ring,0xea512a,0,0,0,.26,.076)
  for(let i=0;i<4;i++)drum(ring,white,.26*cos(i*PI/2),.26*sin(i*PI/2),0,.076,.12).rotation.z=i*PI/2
  cube(deck,white,-2.607,1.063,0,1.386,1.081,1.206)
  const cabinGlow=new T.MeshBasicMaterial({color:0xe99743})
  const cabinGlass=new T.MeshPhongMaterial({color:0x244454,specular:0xa8f1ed,shininess:91})
  cabinGlass.userData.keep=true
  for(const s of [-1,1]){
    cube(deck,navy,-2.607,1.895,.595*s,1.268,.593,.064)
    for(let j=0;j<3;j++)cube(deck,white,-3.132+j*.569,1.878,.634*s,.069,.614,.079)
    for(let j=0;j<2;j++){
      const xo=-2.845+j*.551
      cube(deck,cabinGlass,xo,1.895,.639*s,.473,.49,.028)
      cube(deck,cabinGlow,xo,1.769,.661*s,.399,.216,.022)
      for(let k=0;k<4;k++)cube(deck,0x351d1a,xo,1.71+.044*k,.681*s,.425,.013,.011)
      cube(deck,0x2d2622,xo+.117,1.78,.68*s,.033,.248,.014)
      curve(deck,0x9ba9a1,[[xo-.163,2.053,.662*s],[xo+.039,1.925,.662*s]],.0064)
    }
    cube(deck,white,-2.621,1.588,.689*s,1.433,.066,.071)
    for(const xx of [-2.84,-2.296]){
      hoop(deck,0x869da2,xx,1.259,.617*s,.134,.025)
      const hatch=drum(deck,navy,xx,1.259,.628*s,.128,.031)
      hatch.rotation.x=PI/2
    }
    const bulb=s>0?0xff4028:0x63ffac
    ball(deck,new T.MeshBasicMaterial({color:bulb}),-1.703,2.361,.693*s,.061,.069,.059)
    beam(deck,silver,[-1.782,1.016,.553*s],[-1.804,2.266,.617*s],.027)
    beam(deck,white,[-3.256,1.218,.653*s],[-3.521,2.257,.656*s],.032)
    curve(deck,0x172734,[[-4.655,1.291,.35*s],[-4.11,1.723,.677*s],[-3.201,1.778,.973*s]],.013)
  }
  cube(deck,0x3b4752,-1.946,1.92,0,.082,.622,1.213)
  cube(deck,cabinGlow,-1.893,1.811,0,.028,.175,.842)
  cube(deck,soot,-1.86,1.92,0,.044,.622,.095)
  cube(deck,white,-2.473,2.251,0,1.76,.124,1.51)
  beam(deck,soot,[-2.733,2.3,0],[-2.733,3.423,0],.016)
  for(let i=0;i<5;i++){
    beam(deck,soot,[-2.92,2.542+i*.158,0],[-2.577,2.542+i*.158,0],.012)
  }
  beam(deck,silver,[-2.349,2.32,.29],[-2.585,3.032,.29],.023)
  drum(deck,0xf0eddf,-2.92,2.412,0,.257,.112,.276,16)
  drum(deck,silver,-2.92,2.491,0,.18,.094,.237,16)
  ball(deck,cabinGlow,-2.733,3.433,0,.049)
  beam(deck,0x192e39,[-3.396,2.21,.4],[-4.609,1.316,.32],.012)
  for(let i=0;i<8;i++)beam(deck,white,[-4.878+i*.197,.938,-.55],[-4.878+i*.197,.924,.55],.041)
  for(const s of [-1,1]){
    const [x,y,z]=contour(.918,1,s)
    curve(deck,silver,[[-3.61,1.562,s*.843],[-4.32,1.792,s*.778],[x,1.695,z],[-5.082,1.698,.044*s]],.023)
    beam(deck,silver,[x,y-.102,z],[x,1.693,z],.023)
    beam(deck,silver,[-4.311,1.162,s*.794],[-4.311,1.796,s*.793],.018)
  }
  cube(deck,0x151e23,-.734,.906,-.37,.739,.442,.653)
  cube(deck,white,-.734,1.125,-.37,.767,.06,.664)
  for(let j=0;j<3;j++){
    const y=1.189+j*.104
    beam(deck,soot,[-1.051,.765,-.669],[-1.59-j*.222,y+1.338,-.79],.024,.006)
    beam(deck,white,[-1.051,.765,-.669],[-1.166,y,-.71],.046)
  }
  bake(deck)
  const map=canvasMap(512,96,c=>{
    c.fillStyle='#eae6d2';c.font='bold italic 81px Arial';c.textAlign='center'
    c.fillText('RB • 007',256,80)
  })
  const plate=decal(boat,.69,.123,map,.157,.409,.889)
  plate.rotation.y=.15
  const light=new T.PointLight(0xffad54,3.97,5.8,1.73)
  light.position.set(-1.436,2.17,.465)
  boat.add(light)
  return {boat,pose:fisherman(boat)}
}
