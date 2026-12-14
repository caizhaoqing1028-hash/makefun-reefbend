import {coasts,tides,weather,rods,shoals,flowAt,castPath,stormBonus} from './tidewater.js'
import {button} from './on-water.js'
import {ink,milk,mint,gold,red,label,caps,serif,line,jewel,rule,panel,shade,compass,arc,
  shadow,oval,poly,gradient,local,PI,cos,sin,random} from './paint.js'

const stations=[
  [158,223,68,41,-.73],[386,178,29,18,.38],[635,208,76,52,.319],
  [496,331,36,29,-.4],[700,433,46,41,.28],[202,421,29,19,.5],
  [376,516,70,39,-.53],[574,543,58,41,.113]
]
const seaText='#b9d2db'
const clip=x=>Math.max(0,Math.min(x,1))
const R=2*PI
function geography(){
  const sheet=document.createElement('canvas')
  sheet.width=824;sheet.height=720
  const c=sheet.getContext('2d')
  const r=random(152833)
  const width=sheet.width,height=sheet.height
  const grid=new Float32Array(256*256)
  for(let i=0;i<grid.length;i++)grid[i]=r()
  const field=(u,v)=>{
    const a=Math.floor(u),b=Math.floor(v)
    const at=(i,j)=>grid[((i&255)+((j&255)<<8))]
    const x=u-a,y=v-b
    return (at(a,b)*(1-x)+at(a+1,b)*x)*(1-y)+(at(a,b+1)*(1-x)+at(a+1,b+1)*x)*y
  }
  const islands=stations.flatMap(([x,y,w,h,a],i)=>{
    const ax=cos(a),ay=sin(a),all=[[x,y,w,h,ax,ay,i]]
    for(let n=0;n<6;n++){
      const theta=r()*R
      const px=w*(1.06+1.04*r())*cos(theta),py=h*(1.67+.84*r())*sin(theta)
      all.push([x+px*ax-py*ay,y+px*ay+py*ax,8+w*.119*r(),4+h*.123*r(),ax,ay,i])
    }
    return all
  })
  const relief=new Float32Array(width*height).fill(-3.2)
  for(const [x,y,w,h,ax,ay,i] of islands){
    const radius=Math.ceil(Math.max(w,h)*3.6)
    for(let row=Math.max(0,Math.floor(y)-radius);row<Math.min(height,y+radius);row++){
      for(let col=Math.max(0,Math.floor(x)-radius);col<Math.min(width,x+radius);col++){
        const u=((col-x)*ax+(row-y)*ay)/w,v=((row-y)*ax-(col-x)*ay)/h
        const norm=Math.sqrt(u*u+v*v)
        let surface=1-norm
        if(i===7&&w>20)surface-=1.3*Math.exp(-norm*norm*5.3)
        if((i===1||i===5)&&w>20)surface-=.65
        const k=row*width+col
        relief[k]=Math.max(relief[k],surface)
      }
    }
  }
  const pixels=c.createImageData(width,height)
  const anchor=[14,47,65],sand=[158,136,91],ice=[151,184,194]
  let prev=0
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const k=x+y*width
    let n=0,f=.66,scale=.021
    for(let i=0;i<6;i++){
      n+=f*(field(x*scale+71.63,y*scale+242.13)-.5)
      scale*=2.11;f*=.592
    }
    const heightAt=relief[k]+n
    const ridge=(heightAt-prev)*1.1
    prev=heightAt
    const light=clip(1+heightAt*.45)
    const paper=8*r()+16*n
    const edge=Math.abs(heightAt)<.043
    const contour=heightAt>0?0:1-Math.min(1,Math.abs(Math.sin(12.1*heightAt))*7)
    const rock=(x>513&&y<254?ice:sand)
    const shore=[57,126,129]
    for(let i=0;i<3;i++){
      const deep=anchor[i]+.446*shore[i]*light+contour*24+9*n
      const land=rock[i]*(.91+.211*n+ridge*1.21)+35*heightAt
      const rgb=edge?[196,189,148][i]:heightAt>0?land:deep
      pixels.data[4*k+i]=rgb+paper
    }
    pixels.data[4*k+3]=255
  }
  c.putImageData(pixels,0,0)
  for(let x=24;x<824;x+=84)line(c,x,0,x,720,'#a6ece728')
  for(let y=0;y<720;y+=84)line(c,0,y,824,y,'#a6ece728')
  for(let i=0;i<24;i++){
    const a=R*i/24
    line(c,78,572,78+870*cos(a),572+870*sin(a),'#cfdbc214',1)
  }
  for(let i=1;i<6;i++)arc(c,392,361,i*83,0,R,'#f0deaf1c',.8)
  c.save()
  c.setLineDash([5,9]);c.strokeStyle='#82c5c75c'
  c.beginPath();c.moveTo(111,80)
  c.bezierCurveTo(477,96,161,398,364,363)
  c.bezierCurveTo(691,304,423,168,815,337)
  c.stroke()
  c.restore()
  compass(c,78,567,1.64)
  for(const [txt,x,y] of [['N',78,510],['E',134,567],['S',78,622],['W',23,567]]){
    caps(c,txt,x,y,12,seaText,'center')
  }
  shade(c,0,144,ink,'fd')
  shade(c,581,139,ink,'fb',true)
  c.fillStyle=gradient(c,722,0,824,0,ink+'00',ink+'b2');c.fillRect(722,0,102,720)
  return sheet
}
let map
function symbol(c,i,x,y,tone){
  local(c,x,y)
  oval(c,0,0,19,19,'#06131afb',tone,1.45)
  const lines=(pts,w=1.8,col=tone)=>{
    c.beginPath()
    for(const p of pts)c.lineTo(...p)
    c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  if(i===0){
    lines([[-6,10],[-3,-3],[3,-3],[6,10],[-6,10]])
    lines([[-7,-4],[0,-11],[7,-4]])
    for(const k of [-1,1])lines([[k*5,-5],[k*12,-3]])
  }else if(i===1){
    lines([[-12,4],[12,3],[7,10],[-7,10],[-12,4]])
    lines([[0,4],[0,-12],[9,0],[0,1]])
    poly(c,[[-2,-10],[-9,0],[-2,0]],tone)
  }else if(i===2){
    for(let j=0;j<6;j++){
      line(c,0,0,0,-12,tone,1.6)
      lines([[-4,-10],[0,-6],[4,-10]],1.35)
      c.rotate(PI/3)
    }
  }else if(i===3){
    lines([[-11,9],[-8,-6],[0,-11],[8,-6],[11,9],[5,9],[4,0],[0,-3],[-4,0],[-5,9],[-11,9]])
  }else if(i===4){
    lines([[-10,10],[-10,-1],[-6,2],[0,-12],[6,2],[10,-1],[10,10],[-10,10]])
    line(c,0,2,0,7,tone,3)
  }else if(i===5){
    lines([[-10,9],[-6,0],[0,-11],[6,0],[10,9]])
    lines([[-11,0],[11,0]]);lines([[-6,0],[7,9],[-7,9],[6,0]])
  }else if(i===6){
    lines([[-4,11],[0,5],[-1,-11]]);lines([[5,11],[0,5],[9,-5]])
    lines([[-10,-4],[-3,-2],[1,4]]);lines([[1,-2],[4,-8]])
  }else{
    lines([[-12,8],[-3,-4],[3,-4],[12,8],[-12,8]])
    jewel(c,0,-11,2.1,tone);jewel(c,-6,-8,2,tone);jewel(c,6,-8,2,tone)
  }
  c.restore()
}
function route(c,t,start,end){
  const [x1,y1]=stations[start],[x2,y2]=stations[end]
  const midX=(x1+x2)*.5,midY=(y1+y2)*.5-100
  const arcPoint=u=>[(1-u)**2*x1+2*(1-u)*u*midX+u*u*x2,(1-u)**2*y1+2*(1-u)*u*midY+u*u*y2]
  c.save()
  c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(midX,midY,x2,y2)
  c.setLineDash([2.8,7]);c.lineDashOffset=-t*12
  c.lineWidth=3;c.strokeStyle=ink;c.stroke()
  c.lineWidth=1.91;c.strokeStyle=gold;c.stroke()
  c.restore()
  const u=t*.26%1
  jewel(c,...arcPoint(u),5,milk)
}
function pin(c,g,i){
  const [x,y]=stations[i]
  const hover=Math.abs(g.mx-x)<93&&g.my>=y-23&&g.my<=y+61
  const active=g.trip.site===i
  const here=g.day.site===i
  const tone=active?gold:hover?milk:here?mint:seaText
  if(active||here){
    arc(c,x,y,26,0,R,tone,1.35)
    c.save();c.globalAlpha=.44
    arc(c,x,y,32+3*sin(g.clock*2.1),0,R,tone,1.2)
    c.restore()
  }
  symbol(c,i,x,y,tone)
  c.save()
  const name=coasts[i].name
  c.font='700 18px Segoe UI'
  const w=c.measureText(name).width+31
  panel(c,x-w/2,y+24,w,31,active?gold:'#051925eb',active?milk:'#83a7b08a',5)
  label(c,name,x,y+39,18,active?ink:milk,'center')
  if(here||g.day.trail===i){
    shadow(c)
    caps(c,g.day.trail===i?'Live tag':'Your boat',x,y-47,12,here?mint:gold,'center')
  }
  c.restore()
  g.buttons.push({x:x-95,y:y-24,w:190,h:82,key:'water'+i})
}
export function seaChart(c,g){
  map??=geography()
  const d={...g.day,...g.trip}
  const coast=coasts[d.site],rig=rods[d.rod]
  const groups=shoals(d)
  c.drawImage(map,0,0)
  c.fillStyle='#04121c';c.fillRect(824,0,456,720)
  if(d.site!==g.day.site)route(c,g.clock,g.day.site,d.site)
  for(let i=0;i<8;i++)pin(c,g,i)
  c.save();shadow(c)
  caps(c,'Reefbend   /   Day '+d.number+'   ·   '+(5-d.casts)+(d.casts===4?' cast left':' casts left'),33,36,15,gold)
  serif(c,'The Black Tide',32,83,43)
  label(c,'A / D    Browse grounds       Tab    Choose a school',35,669,17,milk,'left',630)
  c.restore()
  button(c,g,'back',629,639,158,49,'C   Back',milk,18)
  const x=851
  caps(c,'Ground 0'+(d.site+1)+'  /  08    ·    '+coast.landmark,x,39,14,gold,'left',403,1.62)
  serif(c,coast.name,x,86,36,milk,'left',394)
  rule(c,x,121,394,gold)
  button(c,g,'tide',x,142,218,47,'2   '+tides[d.tide],mint,17)
  button(c,g,'sky',1081,142,164,47,'5   '+weather[d.sky],mint,17)
  const current=flowAt(d)
  label(c,'Current  '+(current>0?'→ ':'← ')+Math.abs(current).toFixed(2)+' m/s',x,220,17)
  label(c,'Reefs   '+(2*coast.wall).toFixed(1)+' m apart',1245,220,16,seaText,'right')
  const note=stormBonus(d)>1?'Storm   ·   Harder runs, 35% higher value':d.sky===1?'Calm   ·   Wider feeding rings':'Breeze   ·   Standard runs'
  label(c,note,x,253,16,d.sky===2?gold:seaText,'left',600)
  for(const [j,s] of groups.entries()){
    const fish=s.fish,y=285+j*78
    const selected=g.trip.index===j
    const hot=g.mx>x&&g.mx<1246&&g.my>=y&&g.my<y+70
    const edge=selected?gold:hot?milk:'#42616a'
    panel(c,x,y,394,69,selected?'#203a41':'#0b222d',edge,6)
    label(c,fish.name,x+15,y+20,20,selected?gold:milk,'left',730,243)
    label(c,'~$'+Math.round(fish.price*stormBonus(d)),1228,y+20,18,gold,'right')
    label(c,s.metres.toFixed(1)+' m out   ·   '+s.depth+' m deep   ·   '+fish.style,x+15,y+48,16,seaText,'left',600)
    if(selected)jewel(c,x,y+34,5,gold)
    g.buttons.push({x,y,w:394,h:69,key:'group'+j})
  }
  const pick=groups[g.trip.index]
  const path=castPath({...d,depth:pick.depth},pick,rig,1)
  const shift=path.drift+path.wind
  const far=pick.metres>=rig.range+1.75
  const loud=rig.sound<150&&pick.fish.depth===1
  const risk=far||loud||g.day.trail!==null&&(!pick.giant||g.day.trail!==d.site)
  const tip=far?'Out of range. Fit a longer rig.':loud?'Surface feeders need quieter tackle.':
    risk?'Casting here will spend your live tag.':Math.abs(shift)>49?'Allow for drift. Aim '+(shift>0?'left.':'right.'):'Depth and aim set on arrival.'
  label(c,rig.name+'   /   '+rig.range+' m range   /   '+path.seconds.toFixed(1)+' s sink',x,548,17,milk,'left',620,395)
  label(c,tip,x,584,17,risk?red:mint,'left',640,399)
  button(c,g,'sail',x,625,394,61,'Space    Set course',gold,21)
}
