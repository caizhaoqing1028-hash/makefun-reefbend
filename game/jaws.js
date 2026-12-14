import { T, v, ball, orb, group, mesh, beam, curve, hoop, canvasMap, surface, bake, mix, sat, tau, rng, smooth } from './model-kit.js'
import { wetSkin, membrane, animateSpine } from './billfish.js'

const {cos,sin,PI,abs,sqrt}=Math
// Each station describes the crown, the belly, the half-beam and the lip.
// Separate arches continue into the two sides of the animal behind the hinge.
const great=[
  [0,.021,-.161,.009,0],[.011,.036,-.177,.043,.004],[.033,.055,-.185,.068,.007],
  [.072,.076,-.19,.088,.002],[.12,.097,-.188,.104,-.011],[.172,.115,-.179,.117,-.044],
  [.246,.124,-.171,.127,-.039],[.328,.129,-.164,.129,-.033],[.411,.12,-.147,.116,-.024],
  [.49,.103,-.123,.097,-.016],[.658,.059,-.07,.056,-.008],[.756,.037,-.04,.028,-.003],
  [.809,.026,-.027,.025,0],[.855,.026,-.022,.022,.002],[.877,.003,-.003,.003,0]
]
const lantern=[
  [0,.016,-.267,.019,0],[.013,.051,-.293,.106,.012],[.04,.093,-.304,.145,.023],
  [.071,.135,-.311,.173,.024],[.115,.17,-.304,.196,.003],[.159,.19,-.292,.211,-.03],
  [.23,.191,-.257,.213,-.094],[.301,.197,-.232,.203,-.09],[.431,.153,-.195,.168,-.049],
  [.54,.111,-.15,.121,-.03],[.699,.052,-.071,.058,-.012],[.824,.027,-.023,.023,-.004],[.862,.003,-.002,.002,0]
]
const pike=[
  [0,.013,-.064,.003,0],[.031,.019,-.073,.031,.002],[.117,.036,-.078,.052,-.004],
  [.192,.069,-.088,.073,-.028],[.27,.09,-.094,.082,-.015],[.383,.092,-.093,.081,-.004],
  [.56,.078,-.08,.074,-.008],[.721,.049,-.046,.044,-.003],[.815,.027,-.026,.025,0],[.879,.004,-.003,.002,.001]
]
const plate=[
  [0,.056,-.171,.022,0],[.02,.087,-.213,.094,.009],[.058,.138,-.229,.12,.007],
  [.132,.176,-.225,.144,-.018],[.225,.17,-.183,.173,-.048],[.314,.159,-.179,.162,-.04],
  [.49,.121,-.14,.119,-.02],[.612,.081,-.086,.073,-.01],[.738,.045,-.054,.042,-.007],
  [.82,.037,-.04,.031,-.004],[.889,.01,-.014,.007,-.003]
]
const narrow=[
  [0,.028,-.087,.01,0],[.021,.04,-.101,.052,.005],[.078,.052,-.111,.071,-.007],
  [.137,.069,-.104,.077,-.015],[.186,.076,-.089,.084,-.041],[.324,.071,-.079,.079,-.031],
  [.513,.06,-.068,.064,-.013],[.674,.045,-.054,.041,-.01],[.779,.029,-.034,.028,-.007],
  [.867,.013,-.026,.013,-.006],[.908,.002,-.002,.001,0]
]
function physique(fish,table){
  const n=fish.id
  const {form,trait}=fish
  const heavy=['blunt','scars','knives','plates','blind'].includes(trait)
  const slender=['mako','scythe','shears','wings','needles','sweep'].includes(trait)
  const build=heavy?1.04:slender?.804:form==='fang'?1.26:form==='hammer'?.879:1
  return table.map(([x,top,bottom,w,line])=>{
    const shoulder=1+.049*cos(3.1*n+8*x)
    const slope=build*shoulder
    const head=1+(heavy?.17:trait==='beak'?-.46:sin(n*23.31)*.09)*(1-smooth(x/.24))
    return [x,top*slope*head,bottom*slope*head,w*fish.width*head,line*slope]
  })
}
function section(table,x){
  let j=1
  while(j<table.length-1&&x>table[j][0])j++
  const a=table[j-1],b=table[j],c=table[Math.max(0,j-2)],d=table[Math.min(table.length-1,j+1)]
  const u=sat((x-a[0])/(b[0]-a[0]))
  return [1,2,3,4].map(k=>{
    const s=(b[k]-c[k])*(b[0]-a[0])/(b[0]-c[0])
    const t=(d[k]-a[k])*(b[0]-a[0])/(d[0]-a[0])
    return a[k]+s*u+u*u*((3-2*u)*(b[k]-a[k])+(u-2)*s+(u-1)*t)
  })
}

function dermis(fish,bottom,abyss){
  const seed=fish.name.split('').reduce((s,c)=>s*7+c.charCodeAt(0),11)
  return canvasMap(1536,512,(c,w,h)=>{
    const rand=rng(seed+Number(bottom))
    const [dark,mid,pale,spot]=fish.paint
    const grad=c.createLinearGradient(0,0,0,h/2)
    for(const [u,col] of [[0,bottom?pale:dark],[.71,bottom?pale:mid],[1,bottom?mid:mid]])grad.addColorStop(u,col)
    for(let side=0;side<2;side++){
      c.save()
      if(side){c.translate(0,h);c.scale(1,-1)}
      c.fillStyle=grad
      c.fillRect(0,0,w,h/2+1)
      if(bottom){
        c.beginPath();c.moveTo(0,0)
        for(let i=0;i<=w;i+=3){
          const a=sin(.03*i)*8+sin(.214*i)*3+sin(.072*i)*4+rand()*4
          c.lineTo(i,219+a-43*sin(i*.005))
        }
        c.lineTo(w,0);c.fillStyle=pale;c.fill()
      }
      if(!bottom){
        for(let i=0;i<30;i++){
          const x=540+i*35,y=45+rand()*128
          c.fillStyle=spot
          c.globalAlpha=fish.name.includes('Tiger')?.79:abyss?.81:.122
          c.beginPath();c.moveTo(x,0)
          c.quadraticCurveTo(x+4,y*.82,x+26,y)
          c.quadraticCurveTo(x+19,y*.17,x+rand()*23,0);c.fill()
        }
      }
      if(['spots','blind','clouds','plates','scutes','pavement','rakers','frills'].includes(fish.trait)){
        c.globalAlpha=.56
        for(let i=0;i<376;i++){
          const x=rand()*w,y=rand()*h/2
          if(bottom&&rand()>.21)continue
          c.fillStyle=rand()<.72?dark:pale
          c.beginPath()
          c.ellipse(x,y,1+rand()*17,1+rand()*9,.13*rand(),0,tau)
          c.fill()
        }
      }
      if(fish.trait==='slashes'||fish.trait==='spikes'){
        for(let i=0;i<19;i++){
          const x=353+i*58
          c.beginPath();c.moveTo(x,246)
          c.lineTo(x+9,246);c.lineTo(x+54,149+rand()*44)
          c.lineTo(x+34,141+rand()*20);c.closePath()
          c.fillStyle=dark;c.fill()
        }
      }
      c.globalAlpha=1
      for(let i=0;i<13780;i++){
        const x=rand()*w,y=rand()*h*.5
        const size=.31+(rand()**5)*(abyss?6:3)
        c.fillStyle=i%3?'#02132420':'#e1fcff28'
        c.fillRect(x,y,size*1.26,size)
      }
      for(let j=0;j<(fish.name==='Megalodon'?27:6);j++){
        const x=rand()*865+24,y=rand()*180
        const reach=13+rand()*83
        const dx=(rand()-.61)*93
        for(let k=0;k<3;k++){
          c.beginPath()
          c.moveTo(x+k*4,y)
          c.bezierCurveTo(x+dx*.75+7,y+reach*.35,x+dx*.75+k*6,y+reach*.71,x+dx+k*8,y+reach)
          c.lineWidth=k?1.2:2.62
          c.strokeStyle=k?'#ffd2a76e':'#21172273'
          c.stroke()
        }
      }
      if(fish.trait==='scars'||fish.trait==='countershade'){
        for(let i=0;i<135;i++){
          const x=rand()*816,y=121+rand()*138
          c.beginPath()
          c.moveTo(x,y);c.bezierCurveTo(x+2,y-17,x+14,y-26,x+24,y-31)
          c.lineWidth=rand()*1.7
          c.strokeStyle=rand()<.57?'#29242257':'#dbdbc02e'
          c.stroke()
        }
        for(let j=0;j<4;j++){
          const x=221+j*16
          c.beginPath();c.moveTo(x+42,73+j*8);c.bezierCurveTo(x+11,151,x+3,140,x-6,179);c.lineTo(x-51,221-j*7)
          c.lineWidth=j%2?3:5;c.strokeStyle='#24141fce';c.stroke()
          c.lineWidth=1.72;c.strokeStyle='#e1b394f5';c.stroke()
        }
      }
      for(let i=0;i<31;i++){
        const x=rand()*280,y=174+rand()*77
        c.fillStyle='#071321c4';c.beginPath();c.arc(x,y,rand()*2.5+.5,0,tau);c.fill()
      }
      c.restore()
    }
  })
}

function enamel(parent,teeth){
  const positions=[],colors=[],indices=[]
  for(const {at,height,width,skew,s,row,turn,ridge,chipped} of teeth){
    const [x,y,z]=at
    const base=positions.length/3
    const root=new T.Color(row?0x9d7661:0xa5725b)
    const tip=new T.Color(row?0xcdbc9f:0xfff3d1)
    const ct=cos(turn),st=sin(turn)
    for(let j=0;j<=9;j++)for(let i=0;i<=10;i++){
      const f=j/9
      const a=tau*i/10
      const b=width*(1-f**1.16)*(1+.039*(j%2))
      const u=b*cos(a),w=b*sin(a)*.512
      const d=f*(chipped?.77:1)
      positions.push(
        x+u*ct+w*st+skew*d*d,
        y+height*d-.0011*cos(a),
        z+s*(u*st-w*ct)-s*abs(height)*.16*d*d)
      const colour=root.clone().lerp(tip,smooth(3.46*f+.091))
      colour.multiplyScalar(ridge*(.7+.376*f+.117*cos(3*a)))
      colors.push(...colour.toArray())
      const k=base+11*j+i
      if(i<10&&j<9)indices.push(k,k+1,k+11,k+1,k+12,k+11)
    }
  }
  if(!positions.length)return
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const wet=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:71,specular:0x878881,emissive:0x473627})
  mesh(parent,geo,wet)
}
function organ(root,at,size,s,glow){
  const eye=group(root,...at)
  eye.rotation.y=s===1?-.44:PI+.44
  eye.rotateX(-.41)
  const r=size
  ball(eye,0x24313b,0,0,0,r*1.69,r*1.13,r*.441)
  ball(eye,0x465556,0,0,.18*r,r*1.16,r*1.07,r*.383)
  ball(eye,0x060910,0,0,.24*r,r,r,r*.478)
  ball(eye,glow?0xff7a12:0x765033,-.08*r,0,.36*r,.734*r,.716*r,r*.493)
  ball(eye,0x000006,-.128*r,0,.52*r,r*.583,r*.632,r*.403)
  ball(eye,new T.MeshBasicMaterial({color:0xf7ffff}),-.391*r,.324*r,.831*r,r*.182,r*.086,r*.09)
  curve(eye,0x344755,[[-1.51*r,-.16*r,0],[-.9*r,.484*r,.523*r],[.199*r,.83*r,.541*r],[1.94*r,.94*r,-.3*r]],r*.239)
  curve(eye,0x77858b,[[-1.39*r,-.26*r,0],[-.6*r,-.871*r,.275*r],[.441*r,-.907*r,.357*r],[1.27*r,-.46*r,0]],.104*r)
  if(glow){
    const ring=new T.MeshBasicMaterial({color:0xff8624})
    const circle=mesh(eye,new T.TorusGeometry(r*.626,r*.078,8,32),ring,-.07*r,0,.69*r)
    circle.castShadow=false
  }
}
function arches(fish,table,hinge,abyss,slim){
  const skull=group(),jaw=group()
  const big=fish.name==='Megalodon'
  const random=rng(2028)
  const back=table.at(-1)[0]
  const armour=fish.form==='armour'
  const baleen=fish.form==='baleen'||fish.form==='kun'
  const size=abyss?1.58:slim?.51:big?1.13:fish.form==='frill'?.6:1
  const rostrum=abyss?.007:slim?.012:armour?.023:big?.051:fish.trait==='blunt'?.017:fish.trait==='mako'?.114:.071
  function point(x,lower,angle){
    const [top,base,w,seam]=section(table,x)
    const q=smooth(1-x/hinge)
    const gap=abs(base-seam)*(abyss?.77:slim?.646:.797)
    const line=lower?seam-q*gap:seam
    const z=w*sin(angle)*(1+(lower?-.041:.041)*q)*sqrt(sat(x/.008))
    const h=cos(angle)
    const f=1-smooth(x/(hinge*.85))
    const j=lower?(slim?-.035:abyss?-.032:.014)*q-.003*h:-rostrum*f*(1.63*h-.63*h*h)
    const warts=(abyss?.0037:.00072)*sin(117*x+3*angle)*sin(27*angle+18*x)
    const bump=(.000098*sin(x*131+22*angle)+.0003*sin(12*angle+39*x))*smooth(x/.1)*smooth((.82-x)/.086)
    const sculpt=big?.0019*sin(141*x+7*angle)*smooth(1-x/.31)*smooth(x/.051):0
    return [x+j,line+((lower?base:top)-line)*h+warts+sculpt*h,z+bump]
  }
  function lip(x,bottom,s){return point(x,bottom,s*PI/2)}
  for(const lower of [false,true]){
    const parent=lower?jaw:skull
    const skin=surface(152,62,(u,t)=>point(back*u**1.37,lower,PI*(t-.5)))
    const uv=skin.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)**1.37)
    mesh(parent,skin,wetSkin(0xffffff,lower?.26:.43,dermis(fish,lower,abyss)))
    const throat=surface(34,29,(u,t)=>{
      const x=u*hinge
      const [a,y,z]=lip(x,lower,1)
      return [a,y+(lower?-.024:.015)*sin(t*PI)*sin(PI*u),z*(2*t-1)]
    })
    mesh(parent,throat,0x4c141c)
    if(lower){
      ball(parent,0x7c3732,hinge*.64,-.109*size,0,hinge*.391,.022*size,.058*size)
      for(let i=0;i<6;i++){
        const w=(.028+.004*i)*size
        const x=hinge*(.49+i*.075)
        curve(parent,0x8a4940,[[x,-.104*size,-w],[x-.024,-.088*size,0],[x,-.104*size,w]],.0039*size)
      }
    }
    const teeth=[]
    const gums=Array.from({length:101},(_,i)=>{
      const u=abs(50-i)/50
      return lip(hinge*u**1.47,lower,i<50?-1:1)
    })
    curve(parent,0x6e352f,gums,.0071*size,98,9)
    curve(parent,lower?0xc2b9a6:0x87796b,gums.map(([x,y,z])=>[x,y+size*(lower?-.0071:.0071),z*1.032]),.0041*size,99,7)
    for(const s of [-1,1]){
      const count=armour?4:baleen?37:abyss?22:slim?17:big?12:14
      for(let row=0;row<(baleen||armour?1:2);row++)for(let j=0;j<count;j++){
        const f=(j+.445+.35*row+.081*random())/count
        const x=hinge*(.142*f+.82*f**1.669)
        const at=lip(x,lower,s)
        at[1]+=(lower?1:-1)*.004*size
        at[2]-=s*(row?.021:.001)*size
        const length=(armour?.082:baleen?.106:abyss?.041+random()*.078:slim?.015+random()*.018:big?.043:fish.form==='frill'?.018:.031)
        const height=length*(1-.79*f**1.7)*(.79+.36*random())*(row?.74:1)
        if(baleen){
          if(!lower)beam(parent,0xbfb586,at,[at[0]+.008,at[1]-height*1.148,at[2]*.9],.004,.0024,5)
        }else{
          const width=(armour?.034:abyss?.005:slim?.0032:big?.0112:.0072)*(.79+.34*random())
          teeth.push({at,height:height*(lower?1:-1),width,skew:.011*(.21+random()),
            turn:.1+1.31*(1-f)**3,ridge:.79+random()*.37,chipped:random()>.913,s,row})
          if(!row&&!armour){
            const socket=lip(x,lower,s)
            orb(parent,random()>.44?0x713632:0x6f342e,...socket,width,.0084*size,width*.731)
          }
        }
      }
      if(!lower){
        const [a,y,z]=point(abyss?.137:slim?.131:big?.086:.098,false,s*(abyss?.918:big?1.271:1.096))
        if(fish.form!=='hammer')organ(parent,[a,y,z*(armour?1.16:abyss?1:.967)],armour?.021:abyss?.029:slim?.013:big?.0111:.0123,s,abyss||fish.tier===5)
        const nostril=point(.026,false,s*1.29)
        ball(parent,0x050f19,...nostril,.011,.0036,.004).rotation.y=-.51*s
        const mouth=surface(18,8,(u,t)=>{
          const x=hinge*(.644+u*.367)
          const [x1,y1,z1]=lip(x,false,s),[x2,y2,z2]=lip(x,true,s)
          return [mix(x1,x2,t),mix(y1,y2,t),mix(z1,z2,t)-s*.017*sin(PI*t)+s*.0011*cos(24*u)]
        })
        mesh(parent,mouth,0x5b1a22)
        if(big||fish.trait==='blind'){
          const scar=(u,w,j)=>{
            const x=.104+.0183*j+.053*(1-u)+sin(33*u+.827*j)*.000621
            const b=point(x,false,s*(.514+u*(1.023-j*.113)))
            const r=(.0037+.0013*cos(17*u+8*j))*sin(PI*u)
            return [b[0]+(w-.5)*r,b[1]+.0014,b[2]+s*.0018]
          }
          for(let j=0;j<3;j++){
            mesh(parent,surface(28,6,(u,t)=>scar(u,t,j)),0x978c80)
            curve(parent,0x554649,Array.from({length:27},(_,i)=>scar(i/26,0,j)),.00037,27,4)
          }
        }
        const clefts=slim||armour?1:abyss?3:fish.form==='frill'?6:5
        for(let n=0;n<clefts;n++){
          const slit=surface(5,22,(f,u)=>{
            const x=hinge+.038+n*.018-.028*sin(PI*u)+.007*u+(f-.5)*.0054*sin(PI*u)
            const [a,b,c]=point(x,u>.5,s*(PI/2-(.73-n*.046)*abs(2*u-1)))
            return [a,b,c*1.01+s*.002*sin(PI*f)]
          })
          mesh(skull,slit,0x230e0e)
          const flesh=Array.from({length:18},(_,i)=>{
            const u=i/17
            const [x,y,z]=point(hinge+.043+n*.018-.028*sin(PI*u)+.007*u,u>.5,s*(PI/2-(.73-n*.046)*abs(2*u-1)))
            return [x,y,z*1.01]
          })
          curve(skull,fish.form==='frill'?0x783229:fish.paint[1],flesh,fish.form==='frill'?.006:.0019,20,5)
        }
      }
    }
    enamel(parent,teeth)
  }
  if(!baleen&&!slim){
    const lining=new T.MeshPhongMaterial({color:0x351c26,shininess:27,specular:0x272421,
      emissive:0x240e16,vertexColors:true,side:T.DoubleSide})
    const gate=surface(61,34,(u,t)=>{
      const x=hinge*(.63+.26*sin(PI*u)*sin(t*PI))
      const [,y,z]=lip(hinge*.612,false,1)
      const low=lip(hinge*.477,true,1)[1]
      return [x-.008*sin(t*PI*7)*sin(PI*u),mix(y+.015,low-.009,t),.72*z*(2*u-1)]
    })
    const col=[]
    for(let j=0;j<gate.attributes.uv.count;j++){
      const a=gate.attributes.uv.getX(j),b=gate.attributes.uv.getY(j)
      const darkness=.15+.91*(1-sin(a*PI)*sin(b*PI))
      col.push(darkness,.85*darkness,.76*darkness)
    }
    gate.setAttribute('color',new T.Float32BufferAttribute(col,3))
    mesh(skull,gate,lining)
  }
  bake(skull);bake(jaw)
  return {skull,jaw,point}
}

function blades(fish,table,pivot,abyss,slim){
  const shade=[fish.paint[1],fish.paint[0],'#101724']
  const ink=['#96b7bd',fish.paint[1],fish.paint[0]]
  const long=fish.name.includes('Thresher')
  const split=fish.name.includes('Mako')
  const tall=fish.name.includes('Hammer')
  const dorsal=fish.trait==='sail'?.291:slim?.131:tall?.329:abyss?.256:fish.trait==='blind'?.151:.268*fish.width
  const edge=section(table,.354)[0]
  const rise=slim?.49:fish.trait==='blind'?.531:fish.form==='armour'?.466:.295
  const top=[
    [rise,section(table,rise)[0]-.004,0],[rise+.057,edge+.049,0],
    [rise+.112,dorsal-.026,0],[rise+.157,dorsal,0],
    [rise+.152,dorsal-.052,0],[rise+.169,edge+.002,0],[rise+.207,edge-.014,0]
  ]
  if(!abyss&&fish.form!=='anvil')membrane(pivot,top,[rise,.04,0],[rise+.197,.042,0],34,shade)
  const high=long?.398:slim?.119:.233
  const low=split?.189:slim?.118:.135
  for(const s of [-1,1]){
    const end=s>0?high:low
    const tip=s>0&&long?1.091:1.015
    membrane(pivot,[[.769,.026*s,0],[.852,.065*s,0],[tip-.027,s*(end-.028),0],
      [tip,s*end,0],[tip-.021,s*(end*.62),.006],[.93,s*end*.33,.004],[.911,0,0]],
      [.739,.017*s,0],[.826,0,0],24,ink)
    const [h,b,w]=section(table,.289)
    const span=fish.trait==='wings'||fish.form==='kun'?3.86:fish.trait==='sweep'?2.8:fish.trait==='mako'?1.97:2.33
    membrane(pivot,[[.253,b*.29,w*.924*s],[.301,b*.439,w*1.48*s],[.431,b*.88,w*.864*span*s],
      [.54,b*1.25,w*span*s],[.452,b*.932,w*.71*span*s],[.375,b*.62,w*1.22*s],[.37,b*.39,w*.93*s]],
      [.246,b*.29,w*.86*s],[.364,b*.45,w*.827*s],24,ink)
    membrane(pivot,[[.626,.059*s,0],[.723,(fish.trait==='twin'?.178:.099)*s,0],[.716,.054*s,0],[.747,.041*s,0]],
      [.623,.041*s,0],[.731,.029*s,0],12,shade)
    membrane(pivot,[[.503,-.09,w*.38*s],[.62,-.143,w*.88*s],[.597,-.084,w*.66*s]],
      [.511,-.074,w*.31*s],[.595,-.06,w*.48*s],9,ink)
  }
}

export function glowPoint(root,at,colour,radius,strength=1){
  const bulb=new T.MeshBasicMaterial({color:colour})
  const light=ball(root,bulb,...at,radius)
  light.castShadow=false
  const map=canvasMap(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48)
    g.addColorStop(0,'#ffffff');g.addColorStop(.21,'#ffffff84');g.addColorStop(.53,'#ffffff22');g.addColorStop(1,'#ffffff00')
    c.fillStyle=g;c.fillRect(0,0,96,96)
  })
  const glow=new T.Sprite(new T.SpriteMaterial({map,color:colour,depthWrite:false,blending:T.AdditiveBlending,opacity:strength}))
  glow.position.copy(light.position)
  glow.scale.setScalar(radius*14)
  root.add(glow)
  return glow
}
function armourPlates(root,fish,point){
  const random=rng(447)
  for(const s of [1,-1]){
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=.008+i*.089+(j%2)*.034
      const corner=(u,t)=>{
        const a=x+.088*u+.027*sin(t*PI)*smooth(u)
        const angle=.376*(j+t)
        const [p,y,z]=point(a,false,s*angle)
        const ridge=.006+.007*sin(u*PI)*sin(t*PI)+u*.006
        return [p,y+ridge*cos(angle),z+s*ridge*sin(angle)]
      }
      const geo=surface(7,7,corner)
      mesh(root,geo,new T.Color(fish.paint[1]).multiplyScalar(.52+random()*.52).getHex())
      curve(root,0x1e1620,Array.from({length:9},(_,t)=>corner(1,t/8)),.0038,9,5)
      curve(root,0xa89b77,Array.from({length:9},(_,t)=>corner(.959,t/8)),.0021,9,4)
      for(let k=0;k<4;k++)orb(root,0x746350,...corner(.65+.29*random(),.11+random()*.84),.0016+random()*.002)
    }
    for(let i=0;i<4;i++){
      const x=.134+i*.064
      const at=point(x,true,s*1.12)
      const scale=fish.trait==='arms'?1.58:.83
      beam(root,0x877461,at,[x+.16,at[1]-.083*scale,at[2]+s*.04*scale],.041,.001,8)
    }
  }
}
function rostrum(root,fish){
  const {form,trait}=fish
  const saw=form==='saw'
  const d=saw?.346:form==='goblin'?.219:trait==='beak'?.18:.081
  const shade=fish.paint[1]
  mesh(root,surface(31,21,(a,b)=>[.083-(d+.034)*a,(trait==='beak'?.009:.039)+.012*a+(.022-.018*a)*cos(b*tau),(trait==='beak'?.038-.033*a:.069-.061*a)*sin(b*tau)]),shade)
  if(saw){
    for(let j=0;j<14;j++)for(const s of [-1,1]){
      const x=-d*(.11+j*.057)
      const z=.049*(1-.49*j/14)*s
      beam(root,0xeddaba,[x,.044,z],[x+.006,.037,z+.042*s],.0068,.0001,5)
      if(trait==='shears')beam(root,0xb8d1d2,[x,.048,0],[x-.009,.091,0],.011,.001,5)
    }
  }
  if(trait==='beak')beam(root,0x96a292,[-.156,-.006,0],[.036,-.042,0],.002,.016)
}
function crown(root,fish,table,point){
  const {form,trait,paint}=fish
  const [dark,colour,pale,edge]=paint
  const random=rng(fish.id*371+23)
  if(form==='armour')armourPlates(root,fish,point)
  if(form==='hammer'){
    for(const s of [-1,1]){
      const hammer=surface(34,22,(u,t)=>[
        .051+.053*u*u-.009*cos(u*11)+(.068-.039*u)*cos(t*tau),.028+.018*u+.031*sin(t*tau),s*(u*.327)])
      mesh(root,hammer,colour)
      ball(root,dark,.082,.049,s*.324,.041,.029,.018)
      organ(root,[.068,.051,.339*s],.017,s,false)
      curve(root,pale,[[.086,.018,0],[.09,-.002,s*.151],[.116,.022,s*.319]],.016)
    }
  }
  if(['saw','goblin'].includes(form)||trait==='beak')rostrum(root,fish)
  if(form==='whorl'){
    const center=[.013,-.154,0]
    const row=[]
    for(let i=0;i<48;i++){
      const a=i*.346
      const rad=.018+i*.00158
      const p=[center[0]+rad*cos(a),center[1]+rad*sin(a),.0012*i/48]
      row.push(p)
      const tooth=[p[0]+rad*.491*cos(a+.34),p[1]+rad*.491*sin(a+.34),p[2]]
      beam(root,0xf1d7ac,p,tooth,.0027+.00023*i,.0001,6)
    }
    curve(root,colour,row,.017,64)
  }
  if(form==='anvil'){
    const top=surface(38,22,(u,t)=>{
      const w=.12-.23*t+.29*t*t
      return [.356+w*cos(u*tau),.072+.224*t,.72*w*sin(u*tau)]
    })
    mesh(root,top,dark)
    ball(root,0x875151,.356,.289,0,.181,.027,.14)
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      if(i*i+j*j>16)continue
      beam(root,0xe1deb1,[.356+.036*i,.295,.026*j],[.36+.036*i,.326+random()*.016,.026*j],.009,.0001,5)
    }
  }
  if(trait==='twin'||trait==='spurs'){
    for(let j=0;j<2;j++){
      const x=.26+j*.341
      beam(root,0xe1cbaf,[x,.076,0],[x+.063,.271-j*.089,0],.016,.001,9)
    }
  }
  if(trait==='tips'||trait==='knives'){
    for(const s of [-1,1]){
      const at=point(.298,false,s*.322)
      beam(root,trait==='tips'?pale:colour,at,[.446,.248,.006*s],.017,.005)
    }
  }
  if(['fang','gulper','lamp','maw','demon','kun'].includes(form)){
    const angry=form==='demon',kun=form==='kun'
    const lamp=angry?0xff600d:kun?0xffc350:0x40ffff
    for(const s of [-1,1]){
      for(let j=0;j<24;j++){
        const at=point(.182+j*.022,false,s*(1.34+.079*sin(j*.64)))
        const peak=.011*(1-j*.027)
        orb(root,kun?0xffd693:angry?0xff6112:0x75eaf6,...at,peak*1.15,peak*.63,peak)
      }
      for(let j=0;j<9;j++){
        const x=.183+j*.056
        const a=.24+.19*sin(j*1.421)
        const at=point(x,false,s*a)
        const height=angry?.161:form==='maw'?.126:.059
        const spire=height*(1-.57*j/9)*(.61+random()*.66)
        const tip=[x+spire*.94,at[1]+spire,s*(a*.32+.57*spire)]
        if(!kun){
          beam(root,dark,at,tip,spire*.227,.001,8)
          curve(root,angry?0xff7d23:colour,[at,[x+spire*.54,at[1]+spire*.51,tip[2]*.867],tip],.00291)
        }
      }
      if(form==='maw'||angry||kun){
        const sockets=angry?3:kun?1:4
        for(let j=0;j<sockets;j++){
          const at=point(.113+j*.037,false,s*(.867+j*.119))
          const rad=.0119-j*.00139
          ball(root,0x142432,...at,rad*1.8)
          at[2]+=s*.016
          glowPoint(root,at,lamp,rad,.943)
        }
        for(let k=0;k<5;k++){
          const a=point(.131+k*.026,true,s*(.914+k*.095))
          const b=[.291,-.319+k*.01,s*(.238+k*.018)]
          const tip=[.55+.21*sin(k),-.193-.046*k,s*(.281+.026*k)]
          curve(root,kun?0xffca6e:edge,[a,b,tip],.0046)
        }
      }
    }
    if(form==='lamp'||form==='maw'){
      const p=point(.155,false,0)
      const tip=[-.13,.204,.008]
      const stalk=[p,[.113,.325,.013],[.016,.371,.019],[-.091,.327,0],tip]
      curve(root,0x0e222a,stalk,.012,28)
      curve(root,0x64c39e,stalk.map(([x,y,z])=>[x-.008,y+.005,z]),.0042,32)
      ball(root,0x206359,-.13,.217,.007,.036,.05,.031)
      glowPoint(root,tip,0x75ffff,.032,1.54)
    }
    if(form==='demon'||kun){
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          const a=point(.118+j*.032,false,s*(.43+j*.135))
          const tip=[.345-j*.043,.38-j*.023,s*(.17+j*.038)]
          beam(root,kun?0xedc47b:0x261620,a,tip,.039,.001,11)
          curve(root,kun?0xe3efee:0xfd5411,[a,[.243,.271,s*.151],tip],.006)
          if(kun)beam(root,0xffe6a4,[.238,.239,s*.131],[.179,.317,s*.214],.015,.001)
        }
      }
    }
    if(form==='gulper'){
      const sac=surface(39,32,(u,t)=>[
        -.014+u*.572,-.218+.139*u+.163*sin(u*PI)*cos(t*tau),
        .173*sin(t*tau)*sin(PI*u)])
      mesh(root,sac,colour)
      for(let j=0;j<8;j++){
        const a=PI*(.36+j*.147)
        curve(root,edge,Array.from({length:18},(_,i)=>{
          const u=i/17
          return [-.014+u*.572,-.218+.139*u+.166*sin(u*PI)*cos(a),.176*sin(a)*sin(PI*u)]
        }),.0028,18,4)
      }
    }
    if(trait==='rags'||trait==='candles'||trait==='obsidian'){
      for(let j=0;j<61;j++){
        const s=j%2?1:-1
        const at=point(.087+random()*.37,random()>.73,s*random()*1.44)
        const radius=.003+random()*.013
        orb(root,random()<.7?colour:edge,...at,radius*1.45,radius,radius)
      }
    }
  }
}

export function predator(parent,fish){
  const pivot=group(parent)
  const abyss=['lamp','maw','gulper','demon'].includes(fish.form)
  const slim=['pike','fang','barracuda'].includes(fish.form)
  const base=abyss?lantern:slim?pike:fish.form==='armour'||fish.form==='baleen'||fish.form==='kun'?plate:fish.form==='frill'||fish.form==='wolf'?narrow:great
  const table=physique(fish,base)
  const hinge=abyss||base===plate?.231:slim?.195:.172
  const {skull,jaw,point}=arches(fish,table,hinge,abyss,slim)
  pivot.add(skull)
  const fins=group(pivot)
  blades(fish,table,fins,abyss,slim)
  crown(fins,fish,table,point)
  bake(fins)
  const body=animateSpine(pivot,fish,slim?1.25:.85)
  const lower=group(pivot,hinge,-.044,0)
  lower.add(jaw)
  jaw.position.set(-hinge,.044,0)
  // Rotate the jaw only in front of the hinge. The rear belly shares the swimming spline.
  const muscles=animateSpine(jaw,fish,slim?1.25:.85)
  const lip=[]
  jaw.traverse(m=>{
    if(!m.isMesh||m.material.isMeshBasicMaterial)return
    const a=m.geometry.attributes.position
    lip.push({a,base:a.array.slice()})
  })
  return {pivot,fish,swim(t,effort=.6,leap=0){
    body.swim(t,effort,leap)
    muscles.swim(t,effort,leap)
    const close=(.54+.4*cos(7*t))*(1-leap)*(.72-.2*effort)*fish.width
    for(const {a,base} of lip){
      for(let k=0;k<base.length;k+=3)if(base[k]<hinge){
        const f=1-Math.max(0,base[k])/hinge
        a.array[k+1]=base[k+1]+f*close*(abyss?.159:slim?.022:.104)
      }
      a.needsUpdate=true
    }
  }}
}
