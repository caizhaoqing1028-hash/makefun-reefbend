import {T,v,ball,orb,group,mesh,beam,curve,hoop,canvasMap,surface,bake,mix,sat,tau,rng,smooth} from './model-kit.js'
import {billfish,wetSkin,animateSpine,membrane} from './billfish.js'
import {predator,glowPoint} from './jaws.js'
import {leviathan,serpent} from './sea-beasts.js'
const {cos,sin,PI,sqrt,abs}=Math

// Head length, radius at the gill cover, peak radius, peak station, tail
// stock, relative girth, rise of the shoulder and shape of the caudal fin.
const shapes={
  runner:[.173,.078,.098,.332,.017,.928,.008,'lunate'],
  tuna:[.218,.096,.141,.348,.023,.935,.006,'lunate'],
  herring:[.161,.094,.103,.331,.026,.68,.004,'fork'],
  bass:[.236,.142,.154,.372,.054,.87,.027,'fan'],
  cod:[.239,.118,.138,.289,.052,.862,-.003,'fan'],
  glider:[.181,.083,.091,.283,.026,.986,.009,'lower'],
  grouper:[.279,.173,.185,.339,.064,.89,.028,'paddle'],
  bream:[.211,.133,.178,.366,.043,.577,.011,'fork'],
  snapper:[.227,.137,.169,.357,.039,.674,.018,'fork'],
  trout:[.184,.075,.104,.389,.041,.796,.004,'fan'],
  sole:[.166,.082,.223,.427,.049,.251,-.006,'paddle'],
  jack:[.189,.119,.166,.313,.025,.551,.023,'lunate'],
  disk:[.168,.155,.271,.343,.059,.426,.008,'round'],
  lion:[.294,.159,.165,.337,.066,.842,.041,'fan'],
  lobe:[.245,.114,.141,.361,.069,.792,.007,'lobe'],
  dorado:[.114,.146,.159,.226,.027,.664,.049,'lunate'],
  sturgeon:[.234,.081,.106,.366,.03,1.14,.021,'upper'],
  ribbon:[.089,.049,.056,.213,.007,.426,-.008,'thread'],
  carp:[.191,.119,.155,.333,.059,.991,.021,'veil']
}
function shapeOf(fish){
  const [head,gill,high,crest,stock,beam,lift,tail]=shapes[fish.form]
  const w=fish.width
  const spread=beam*(1+.059*cos(fish.id*25))
  const hump=fish.trait==='hump'?.049:0
  const blunt=fish.form==='grouper'||fish.form==='disk'
  const nose=fish.form==='sturgeon'?.007:blunt?.051:Math.min(.029,.215*gill)
  const rings=[
    [0,nose,0],[head*.192,mix(nose,gill,blunt?.592:.369),.082*gill],
    [head*.574,gill*.806*w,lift*.618],[head,gill*w,lift],
    [crest,high*w+hump,lift+hump*.72],[.521,high*.84,0],
    [.685,stock+(high-stock)*.276,-.003],[.787,stock,0],[.845,stock*1.142,0],[.872,.002,.002]
  ]
  function radius(x){
    let k=1
    while(k<rings.length-1&&x>rings[k][0])k++
    const a=rings[k-1],b=rings[k],c=rings[Math.max(0,k-2)],d=rings[Math.min(rings.length-1,k+1)]
    const u=sat((x-a[0])/(b[0]-a[0]))
    const interp=i=>{
      const s=(b[i]-c[i])*(b[0]-a[0])/(b[0]-c[0])
      const h=(d[i]-a[i])*(b[0]-a[0])/(d[0]-a[0])
      return a[i]+u*s+u*u*((3-2*u)*(b[i]-a[i])+(u-2)*s+(u-1)*h)
    }
    return [interp(1),interp(2)]
  }
  const flank=(x,y,s)=>{
    const [r,b]=radius(x)
    return [x,b+r*y,s*spread*r*sqrt(Math.max(0,1-y*y))]
  }
  return {head,gill,high,stock,spread,tail,crest,flank,radius}
}
function markings(fish){
  const {paint,trait,form}=fish
  const [back,side,belly,fin]=paint
  const r=rng(7919+fish.id*337)
  return canvasMap(1536,640,(c,w,h)=>{
    const half=h/2
    for(let s=0;s<=1;s++){
      c.save()
      if(s){c.translate(0,h);c.scale(1,-1)}
      const g=c.createLinearGradient(0,0,0,half)
      for(const [p,color] of [[0,back],[.22,back],[.409,side],[.57,belly],[.77,belly],[1,side]])g.addColorStop(p,color)
      c.fillStyle=g;c.fillRect(0,0,w,half)
      if(['bars','chevrons','scribble','slashes','spines','chin','hump','keel'].includes(trait)){
        const n=trait==='bars'?7:trait==='chevrons'?21:trait==='spines'?14:17
        for(let j=0;j<n;j++){
          const x=180+j*1280/n
          const y=trait==='bars'||trait==='spines'?184+r()*90:91+r()*62
          c.beginPath();c.moveTo(x,0)
          c.bezierCurveTo(x-12,y*.41,x+36,y*.56,x+38,y)
          c.quadraticCurveTo(x+31,y*.57,x+1162/n,0)
          c.fillStyle=trait==='spines'?'#f6efe1dd':back+'c9';c.fill()
          c.strokeStyle=belly+'99';c.lineWidth=2;c.stroke()
        }
      }else if(['line','stripe','mask','bones','rays','fringe','streamers','threads'].includes(trait)){
        const n=trait==='rays'?5:trait==='bones'?8:1
        for(let j=0;j<n;j++){
          const y=151-j*20
          c.beginPath();c.moveTo(28,y)
          c.bezierCurveTo(335,y+21,658,y-39,w,y+6)
          c.strokeStyle=fin;c.lineWidth=n===1?17:5;c.stroke()
          c.strokeStyle='#fffad566';c.lineWidth=2;c.stroke()
        }
      }else if(['veil','lunar','antlers','mosaic'].includes(trait)){
        for(let j=0;j<21;j++){
          const x=r()*w,y=r()*260
          c.beginPath();c.ellipse(x,y,53+r()*121,31+r()*57,r()-.5,0,tau)
          c.fillStyle=[back,fin,belly,trait==='lunar'?'#2583bf':'#f65827'][j%4]+'c9'
          c.fill()
        }
      }else{
        for(let j=0;j<279;j++){
          const x=r()*w,y=r()*199
          const radius=2+r()*(trait==='rosettes'?27:11)
          c.fillStyle=j%3===0?belly+'ca':back+'be'
          c.beginPath();c.ellipse(x,y,radius,radius*.78,r()*.5,0,tau)
          if(trait==='rosettes'){c.strokeStyle=back;c.lineWidth=4;c.stroke()}
          c.fill()
        }
      }
      const stride=form==='carp'?34:form==='tuna'?11:18
      for(let i=0;i<30;i++)for(let j=0;j<w/stride;j++){
        const x=325+stride*(j+i%2*.5),y=16+i*.58*stride
        if(y>279||x>w)continue
        c.beginPath();c.moveTo(x,y)
        c.quadraticCurveTo(x+stride,y+.31*stride,x,y+.62*stride)
        c.fillStyle=r()>.48?'#d7eae723':'#1c233d28';c.fill()
        c.strokeStyle=r()>.37?'#d9fffa54':'#101a2b4f';c.lineWidth=form==='carp'?2.3:1.45;c.stroke()
      }
      c.beginPath();c.moveTo(290,142);c.bezierCurveTo(670,112,873,158,1468,152)
      c.strokeStyle=fin+'a3';c.lineWidth=5;c.stroke()
      c.strokeStyle='#fff8cbbb';c.lineWidth=2;c.stroke()
      for(let j=0;j<7000;j++){
        c.fillStyle=j%2?'#030e1a2c':'#f1fdff39';c.fillRect(198+r()*1338,r()*306,r()*4+1,r()*2.2+1)
      }
      c.restore()
    }
  })
}

function tailFan(fish,root,body,palette){
  const {stock,tail}=body
  const wide=tail==='round'&&fish.trait==='clavus'
  const veil=tail==='veil'||fish.trait==='firebirds'||fish.trait==='lunar'
  const fanned=tail==='fan'||tail==='paddle'||tail==='lobe'||tail==='round'
  const tip=tail==='lunate'?1.048:veil?1.239:.998
  const cleft=tail==='lunate'?.918:tail==='fork'?.943:wide?.87:veil?1.043:1.008
  if(tail==='thread'){
    for(let k=-3;k<=3;k++)curve(root,fish.paint[3],[[.775,.001*k,0],[.945,.012*k,.024],[1.184,.038*k,0]],.0022)
    return
  }
  for(const s of [1,-1]){
    const lean=tail==='upper'&&s===1||tail==='lower'&&s<0
    const d=(lean?.241:wide?.255:veil?.29:tail==='lunate'?.215:fanned?.128:.169)*s*fish.width
    const lead=lean?tip+.078:wide?.866:tip
    const path=[[.768,s*stock*.891,0],[.86,s*stock+.241*d,0],[lead-.056,.81*d,.006],[lead,d,.0041],
      [mix(lead,cleft,.583),.51*d,veil?-.067:.006],[cleft,.18*d,0],[cleft,0,0]]
    membrane(root,path,[.766,s*stock*.816,0],[.842,0,0],24,palette)
    if(veil)for(let j=0;j<5;j++){
      const h=d*(1-.147*j)
      curve(root,j%2?fish.paint[2]:fish.paint[3],[[.827,.023*s,0],[1.014,h*.87,.022],[1.218,h,-.026],[1.361-j*.035,h+.068*s,.012]],.0029)
    }
  }
  if(tail==='lobe'){
    ball(root,fish.paint[0],.969,0,0,.117,.034,.019)
    for(let k=-4;k<=4;k++)beam(root,fish.paint[3],[.992,.005*k,0],[1.121,.017*k,0],.005,.001)
  }
}
function fins(root,fish,b){
  const {form,paint,trait}=fish
  const [back,side,belly,fin]=paint
  const p=[belly,fin,back]
  const night=[side,back,'#091f2b']
  const runner=form==='runner'||form==='tuna'||form==='jack'
  const deep=form==='disk'||form==='sole'
  const round=trait==='clavus'
  const wing=form==='glider'||form==='lion'
  const myth=fish.tier===5
  const r=rng(fish.id*449+6)
  tailFan(fish,root,b,p)
  const top=x=>{const [h,y]=b.radius(x);return h+y}
  const ribbed=(x1,x2,rise,s,palette,n=26)=>{
    const a=top(x1)*s,b=top(x2)*s
    const y=top(x1+.066)
    const curve=[[x1,a*.88,0],[x1+.052,s*(y+rise*.716),0],[x1+.108,s*(y+rise),0],
      [x1+.156,s*(y+rise*.69),.009],[x2-.013,b+.31*rise*s,0],[x2+.046,b+.187*rise*s,0]]
    membrane(root,curve,[x1,a*.54,0],[x2,b*.521,0],n,palette)
  }
  if(runner){
    ribbed(.216,.405,.105,1,night)
    for(const s of [1,-1]){
      const h=trait==='sickles'?.275:.129
      membrane(root,[[.461,.082*s,0],[.527,.127*s,0],[.655,h*s,0],[.614,.093*s,0],[.567,.073*s,0]],
        [.447,.062*s,0],[.573,.051*s,0],14,p)
      if(form==='tuna'||trait==='keel'||trait==='chevrons')for(let j=0;j<7;j++){
        const x=.584+j*.034
        const y=(b.radius(x)[0]+.002)*s
        beam(root,trait.includes('finlet')||form==='tuna'?0xe6b34c:side,[x,y*.923,0],[x+.033,y+.025*s,0],.012,.001,5)
      }
    }
  }else if(form==='ribbon'||form==='dorado'||form==='cod'||form==='lobe'){
    const count=form==='cod'?3:form==='lobe'?2:1
    for(let i=0;i<count;i++){
      const step=.67/count
      ribbed(.08+i*step,.08+(i+.856)*step,form==='ribbon'?.037:.079,1,p,26)
    }
  }else if(deep){
    for(const s of [1,-1])ribbed(round?.483:.258,round?.728:.601,round?.287:form==='sole'?.044:.153,s,p,32)
  }else if(form==='trout'||form==='sturgeon'||form==='herring'){
    const start=form==='sturgeon'?.517:.349
    ribbed(start,start+.194,.093,1,p)
    ribbed(.577,.715,.076,-1,night)
    if(form==='trout')beam(root,fin,[.684,.03,0],[.72,.072,0],.018,.001,5)
  }else{
    ribbed(.182,.667,.103,1,p,41)
    ribbed(.484,.704,.073,-1,p,18)
  }
  if(['comb','spines','thorns','crest','crown','sail','plume','horns'].includes(trait)||form==='bass'){
    const count=trait==='comb'?7:trait==='plume'?1:trait==='spines'?14:9
    for(let j=0;j<count;j++){
      const x=(form==='ribbon'?.035:.187)+.344*j/count
      const h=top(x)
      const length=(trait==='comb'||trait==='crown'||trait==='plume'?.255:trait==='spines'?.221:.083)*(1-.53*j/count)
      const path=[[x,h*.82,0],[x+.063,h+length*.765,.009],[x+.121,h+length,.011],[x+.26,h+length*.71,.007]]
      if(trait==='spines'||trait==='thorns'||form==='bass')beam(root,fin,path[0],path[2],.011,.001)
      else{
        curve(root,fin,path,.0051,17,6)
        curve(root,belly,path.map(([x,y,z])=>[x,y+.003,z+.003]),.0017,17,5)
      }
    }
  }
  for(const s of [1,-1]){
    const x=b.head+.011,z=b.flank(x,0,s)[2],y=b.radius(x)[1]
    const reach=wing?myth?.554:.466:form==='carp'?.216:.126
    const end=wing?.819:form==='carp'?.558:form==='lobe'?.41:x+.234
    const lift=form==='glider'?.097:deep?-.174:-.042
    const rootA=[x,y-.01,z*.91],rootB=[x+.056,y-.041,z*.78]
    const edge=[rootA,[mix(x,end,.425),y+.017,z+s*reach*.597],[end,lift,z+s*reach],
      [end-.014,lift-.032,z+s*reach*.66],[x+.176,-.097,z+s*.037],rootB]
    membrane(root,edge,rootA,rootB,wing?36:19,wing?p:night)
    if(wing||form==='carp')for(let j=0;j<12;j++){
      const u=j/11
      const xx=mix(x+.127,end,u),zz=z+s*reach*u
      const tip=[xx+.078,lift*u-.127*(1-u),zz]
      curve(root,j%3?fin:belly,[rootA,[mix(x,xx,.47),y-.028,mix(z,zz,.515)],tip],wing?.0038:.0022,11,5)
      if(myth)beam(root,0xffbd47,tip,[xx+.237,tip[1]-.051,zz+s*.044],.014,.00012,6)
    }
    if(form==='lobe')ball(root,side,.326,-.107,z*1.06,.103,.052,.037).rotation.z=-.31
    if(form==='sturgeon')for(let j=0;j<19;j++){
      const x=.19+j*.031
      const at=b.flank(x,.19,s)
      beam(root,0xceb992,at,[x+.032,at[1]+.018,at[2]+s*.012],.016,.0009,5)
      if(s>0)beam(root,0xc3ab82,[x,top(x)-.008,0],[x+.023,top(x)+.017,0],.011,.0001)
    }
    if(trait==='threads'||trait==='streamers'||form==='ribbon'){
      for(let j=0;j<5;j++)curve(root,belly,[rootB,[x+.092,-.193,s*.087],[x+.226,-.204-j*.019,s*.105],[.722+j*.029,-.139-j*.023,s*.083]],.00197)
    }
  }
}
function face(root,fish,b){
  const {form,trait,paint}=fish
  const {head,gill,flank}=b
  const [back,side,belly,trim]=paint
  const myth=fish.tier===5
  const big=form==='grouper'||form==='bass'
  const size=(trait==='eyes'?.039:big?.019:Math.min(gill*.232,.022))*fish.width
  for(const s of [-1,1]){
    const x=head*(big?.508:.583)
    const base=flank(x,.213,s)
    const eye=group(root,...base)
    eye.rotation.y=s===1?-.311:PI+.311
    ball(eye,0x0c191e,0,0,0,size*1.269,size*1.204,size*.486)
    ball(eye,0x8b9c90,0,.001,size*.27,size*1.065,size*1.043,size*.573)
    ball(eye,0x442216,0,0,size*.45,size*.91,size*.89,size*.486)
    ball(eye,0xd7a54b,0,0,size*.58,size*.814,size*.796,size*.441)
    ball(eye,0x02070c,-size*.092,0,size*.746,size*.657,size*.641,size*.413)
    ball(eye,0xe9fcff,-size*.329,size*.286,size*1.134,size*.129)
    ball(eye,0x7ae9ff,.32*size,-.272*size,1.067*size,.067*size)
    if(myth)glowPoint(root,[x-.006,base[1],base[2]+s*size],0xffc253,.005,.82)
    const cover=Array.from({length:19},(_,j)=>{
      const u=j/18
      const [a,y,z]=flank(head*(.793+.218*sin(u*PI)),.71-1.58*u,s)
      return [a,y,z*1.009]
    })
    curve(root,back,cover,.0037,19)
    curve(root,belly,cover.map(([x,y,z])=>[x-.0046,y,z*1.016]),.00221,19)
    const lip=Array.from({length:15},(_,j)=>{
      const u=j/14
      const [a,y,z]=flank(head*(big?.667:.467)*u,-.03-.346*sin(u*PI*.76),s)
      return [a,y,z*1.008]
    })
    curve(root,0x291412,lip,.0046,17,6)
    curve(root,0xc69b75,lip.map(([x,y,z])=>[x,y-.006,z]),.0033,14,5)
    if(['barbel','chin','antlers','veil','lunar','scutes'].includes(trait)){
      const whisker=[0,-.014,.022*s]
      for(const f of [1,2]){
        curve(root,0xe1b87c,[whisker,[-.021,-.072,s*.061],[.052,-.123,s*.09],[myth?.357:.093,-.126-.037*f,s*.127]],.0024)
      }
    }
    if(trait==='antlers'){
      const a=flank(.121,.72,s),b=[.184,.219,.092*s],end=[.301,.29,.121*s]
      beam(root,0xd88a24,a,b,.017,.012)
      beam(root,0xf9c774,b,end,.014,.001)
      beam(root,0xffdf8c,b,[.156,.296,.116*s],.011,.001)
      beam(root,0xffdb7d,[.221,.24,.097*s],[.239,.32,.078*s],.009,.001)
    }
    if(trait==='veil')for(let i=0;i<27;i++){
      const a=i*.85
      orb(root,i%3?0xb64329:0xd96025,.067+.061*sin(a),.081+.047*cos(a),s*(.012+i*.00178),.021)
    }
    if(trait==='mask'){
      curve(root,0x172434,[[.021,.004,.019*s],flank(x,.27,s),flank(.174,.622,s),flank(.254,1,s)],.011)
    }
    if(trait==='scutes'){
      beam(root,side,[.096,.013,0],[-.123,.029,0],.056,.008)
      for(let i=0;i<3;i++)beam(root,belly,[-.061+i*.032,.006,.018*s],[-.071+i*.033,-.046,.023*s],.0021)
    }
  }
  ball(root,0x401c22,.002,0,0,.008,b.radius(0)[0]*.871,b.radius(0)[0]*b.spread)
  ball(root,0xe1b584,.011,-.019,0,.021,.009,.024)
  if(trait==='hook')curve(root,0xdd945d,[[.016,-.011,0],[-.016,-.021,0],[-.03,.016,0]],.0061)
  if(trait==='halo'||trait==='lunar'){
    const circle=trait==='halo'
    const r=circle?.393:.242
    for(const s of [-1,1]){
      hoop(root,0xeeaf40,.321,.046,.008*s,r,.0043,96)
      if(s<0)continue
      for(let j=0;j<(circle?36:14);j++){
        const a=j*tau/(circle?36:14)
        const u=cos(a),w=sin(a)
        beam(root,0xffedab,[.321+r*u,.046+r*w,0],[.321+(r+(j%3?.026:.079))*u,.046+(r+(j%3?.026:.079))*w,0],.009,.0002)
      }
    }
  }
}

function devilRay(parent,fish){
  const pivot=group(parent),detail=group(pivot)
  const mystic=fish.trait==='stars',sting=fish.trait==='whip'
  const reach=sting?.39:.781
  const wings=[]
  const skin=markings(fish)
  for(const s of [1,-1]){
    for(const flank of [1,-1]){
      const geo=surface(47,43,(u,t)=>{
        const width=(1-t**1.38)
        const x=.037+.62*u*width+.514*t*t+.18*sin(PI*t)*(1-u)
        const y=flank*(.074*sin(PI*u)*width**2+.006)-.037*t+.033*u
        return [x,y,s*reach*t]
      })
      mesh(pivot,geo,wetSkin(flank===1?0xffffff:0xd4dfcf,.39,skin))
      wings.push({geo,p:geo.attributes.position.array.slice()})
    }
    ball(detail,fish.paint[1],.099,.039,.067*s,.099,.045,.046)
    ball(detail,0x080b0e,.048,.071,.083*s,.012)
    if(!sting)curve(detail,fish.paint[1],[[.096,.019,.069*s],[-.021,.036,.124*s],[-.089,.091,.076*s]],.021)
    if(mystic){
      glowPoint(detail,[.043,.078,.088*s],0x71ffff,.009)
      for(let i=0;i<18;i++){
        const x=.18+.017*i
        glowPoint(detail,[x,.094-.00042*(i-9)**2,s*(.051+.023*sin(i*1.4))],0xebceff,.004,.75)
      }
    }
  }
  ball(detail,0x090813,.034,.015,0,.026,.013,.079)
  curve(detail,fish.paint[0],[[.41,.021,0],[.676,.022,0],[.882,-.034,0],[1.102,.021,0]],.0096)
  if(sting)beam(detail,fish.paint[3],[.794,-.019,0],[.891,.034,0],.009,.0001)
  bake(detail)
  return {fish,pivot,swim(t,force=.46){
    for(const {geo,p} of wings){
      const a=geo.attributes.position
      for(let i=0;i<a.count;i++){
        const j=i*3,z=abs(p[j+2])
        const bend=(.26+.47*force)*z*z*sin(t*3.5-2.1*z+.66*p[j])
        a.setY(i,p[j+1]+bend)
      }
      a.needsUpdate=true;geo.computeVertexNormals()
    }
  }}
}
function school(parent,fish){
  const pivot=group(parent)
  const [dark,main,light]=fish.paint
  const slender=['eel','frill','pike','ribbon'].includes(fish.form)
  const bulk=fish.jaws||fish.tier===4
  const height=bulk?.149:slender?.061:fish.form==='disk'?.228:.114
  const width=fish.form==='ray'?.386:height*.784
  const flank=surface(18,10,(a,b)=>[.838*a,sin(PI*a)**.66*height*cos(b*tau),-width*sin(PI*a)**.63*sin(b*tau)])
  mesh(pivot,flank,main)
  for(const s of [1,-1]){
    beam(pivot,dark,[.693,0,0],[1,.159*s,.007],.081,.006,5)
    beam(pivot,dark,[.261,0,.052*s],[.531,-.102,.221*s],.054,.001,4)
    orb(pivot,light,.119,.031,s*width*.577,.017)
    if(fish.tier===4)curve(pivot,fish.paint[3],[[.091,0,0],[-.089,.145*s,.199*s],[-.214,.049,.261*s]],.017,9,4)
  }
  beam(pivot,dark,[.311,height*.51,0],[.432,height*(bulk?2.36:1.61),0],.091,.005,6)
  bake(pivot)
  const obj=animateSpine(pivot,fish)
  return obj
}
export function buildFish(parent,fish,small=false){
  if(small)return school(parent,fish)
  const type=fish.form
  if(['hydra','eel','wyrm','dragon'].includes(type))return serpent(parent,fish)
  if(['spider','shell','squid','orb'].includes(type))return leviathan(parent,fish)
  if(fish.jaws)return predator(parent,fish)
  if(type==='bill')return billfish(parent,fish)
  if(type==='ray')return devilRay(parent,fish)
  const pivot=group(parent)
  const b=shapeOf(fish)
  const skin=surface(92,47,(u,t)=>{
    const x=.872*u
    const [r,y]=b.radius(x)
    return [x,y+r*cos(t*tau),-b.spread*r*sin(t*tau)]
  })
  mesh(pivot,skin,wetSkin(0xffffff,.553,markings(fish)))
  const rigid=group(pivot)
  face(rigid,fish,b);fins(rigid,fish,b)
  bake(rigid)
  return animateSpine(pivot,fish,type==='ribbon'?3.1:type==='disk'?.46:1)
}
