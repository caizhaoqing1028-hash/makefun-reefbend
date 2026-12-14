import {ink,milk,mint,PI,sin,cos,random,gradient,box,oval,fill,poly,line,local} from './paint.js'
const palettes=[
  ['#5175cd','#ffa998','#ffde9a','#fff2ab','#777ab3','#50578c','#375498','#448bb7','#56cfca','#103e72'],
  ['#138be1','#62d7ff','#ffeabb','#fffbd3','#588cc4','#226e91','#1667a1','#13bcdc','#37e4cc','#006488'],
  ['#5e47a2','#ff8271','#ffc356','#fff09f','#af537a','#6a3664','#79497f','#df6978','#feac67','#392e61']
]
function cloud(c,x,y,s,tint,rand) {
  local(c,x,y,0,s)
  for(let i=0;i<22;i++){
    const u=rand()*270-135,r=(1-Math.abs(u)/170)*(22+rand()*50)
    oval(c,u,-r*.34,r*1.23,r*.8,tint)
    oval(c,u-6,-r*.61,r*1.04,r*.64,'#fff9e7')
  }
  oval(c,0,0,170,8,tint);oval(c,-85,13,94,3,tint)
  c.restore()
}
function palm(c,x,y,s,lean) {
  local(c,x,y,lean,s)
  fill(c,'M-3 0 Q6 -32 -3 -65 Q11 -33 3 0Z','#493d43')
  for(let i=0;i<8;i++){
    local(c,-3,-64,i*.48-1.64,.65+i%3*.16,1)
    fill(c,'M0 0 Q-6 -36 29 -43 Q15 -36 12 -23 L7 -26 L9 -20 Q8 -11 0 0',i%2?'#0b535b':'#118471')
    c.restore()
  }
  c.restore()
}
function tower(c,x,y,s) {
  local(c,x,y,0,s)
  fill(c,'M-21 0 L-11 -96 H11 L20 0Z','#fff6cd','#26495e',2)
  fill(c,'M-14 -65 H14 L16 -45 H-16Z M-19 -20 H18 L20 0 H-21Z','#f65c39')
  fill(c,'M5 -96H11L20 0H8Z','#30355c60')
  box(c,-6,-38,7,10,2,ink)
  box(c,-18,-97,36,6,2,ink);box(c,-11,-117,22,20,1,'#ffc234',ink,4)
  fill(c,'M-16 -117 L0 -130 L16 -117Z','#e74f31',ink,2)
  line(c,0,-130,0,-146,ink,2)
  fill(c,'M0 -146 L27 -140 L0 -135Z','#ff542f')
  c.restore()
}
function island(c,x,y,w,h,p,rand,distant=false) {
  const coast=[]
  for(let i=0;i<43;i++){
    const a=i/42,b=a*PI
    const u=x+(a-.5)*w,v=y-h*Math.pow(sin(b),.56)*(.64+.15*sin(b*4)+.06*cos(b*11)+rand()*.14)
    coast.push([u,v])
  }
  poly(c,coast,distant?p[4]:p[5])
  if(distant)return
  for(let i=1;i<42;i++){
    const [u,v]=coast[i]
    poly(c,[[u,v],[u+rand()*28,v+13],[u+20,y],[u-3,y]],i%3?'#162e5355':'#ffd79d59')
    const r=rand()*14+4
    oval(c,u,v,r,r*.9,'#114f50')
    oval(c,u-3,v-r*.4,r*.95,r*.56,i%3?'#128563':'#92bc42')
  }
  oval(c,x,y,w*.56,6,'#ffe4a2')
  oval(c,x,y+4,w*.63,3,'#fffde0')
}
function horizon(c,day,p,r) {
  const sun=day.tide===1?818:day.tide===2?497:740
  const h=day.tide===1?79:176
  const glow=c.createRadialGradient(sun,h,15,sun,h,198)
  glow.addColorStop(0,'#fffaacdd');glow.addColorStop(1,'#fffbbc00')
  box(c,0,0,1280,230,0,gradient(c,0,0,0,220,...p.slice(0,3)))
  box(c,0,0,1280,230,0,glow)
  oval(c,sun,h,day.tide===1?36:55,day.tide===1?36:55,p[3])
  for(let i=0;i<11;i++)cloud(c,r()*1350,123+r()*87,.28+r()*.75,day.tide===1?'#d3ecff':'#ffb799',r)
  for(let i=0;i<7;i++)island(c,i*244,218,260+r()*290,38+r()*57,p,r,true)
  if(day.site===0) {
    island(c,70,233,470,113,p,r)
    island(c,1180,230,475,104,p,r)
    tower(c,1077,176,.75)
    for(let i=0;i<6;i++)palm(c,25+i*35,179+r()*20,.6+r()*.68,(r()-.35)*.8)
  } else if(day.site===1){
    fill(c,'M-20 246 L-6 80 55 74 109 102 152 96 225 102 246 136 315 148 346 237 275 244 Q187 73 109 244Z',p[5])
    for(let i=0;i<12;i++)line(c,i*24,116+i*3,i*24+18,137+i*2,'#ffb38455',9)
    island(c,1240,231,485,155,p,r)
    for(let i=0;i<5;i++)palm(c,1125+i*31,164,.76,i*.13)
  } else {
    for(let i=0;i<6;i++)island(c,[0,120,245,950,1090,1250][i],234,145+r()*138,120+r()*130,p,r)
    for(let i=0;i<2;i++)fill(c,'M'+(111+i*105)+' 159 q11 26 3 74 h-11 q12 -50 8 -74','#b5fffabb')
  }
  return sun
}
function seabed(c,r) {
  for(let i=0;i<94;i++){
    const x=r()*1280,y=367+r()*390
    oval(c,x,y,15+r()*92,6+r()*33,i%2?'#00536c20':'#cef99918')
  }
  for(let i=0;i<560;i++){
    const x=r()*1280,y=310+410*r(),s=(y-250)/500
    fill(c,'M'+x+' '+y+'q '+(s*40)+' '+(-s*16)+' '+(s*77)+' '+(s*6),null,'#dfffff29',.8+1.6*s)
  }
}
export function coral(c,x,y,size,shade,seed) {
  const r=random(seed)
  local(c,x,y,0,size)
  function grow(x,y,a,b,n){
    const u=x+sin(a)*b,v=y-cos(a)*b
    line(c,x,y,u,v,shade,n*3+2)
    line(c,x-1,y-2,u-1,v-2,'#ffe69f63',n*1.4)
    if(n>0){
      grow(u,v,a+r()*.7-.25,b*.71,n-1)
      grow(u,v,a-r()*.78,b*.64,n-1)
    } else oval(c,u,v,2,2,'#ffdc9d')
  }
  for(let i=-2;i<=2;i++)grow(0,0,i*.54,27+r()*15,4)
  c.restore()
}
function ledge(c,x,y,s,r) {
  local(c,x,y,0,s,Math.abs(s))
  oval(c,48,49,113,18,'#003f68a3')
  for(let i=0;i<5;i++){
    const a=r()*126-22,b=r()*48
    local(c,a,b,r()*.5-.25,.6+r()*.8)
    fill(c,'M-61 4 L-37 -45 -12 -59 31 -47 65 6 45 25 -42 26Z','#163753')
    fill(c,'M-61 4 L-37 -45 -12 -59 31 -47 8 -32 -25 -21 -36 6Z','#517386')
    fill(c,'M8 -32 L31 -47 65 6 15 0Z','#365065')
    fill(c,'M-39 -46 L-11 -61 31 -47 8 -40Z','#ffe0a0')
    c.restore()
  }
  coral(c,44,4,1.16,'#ff5a43',79)
  coral(c,114,37,.74,'#f6953a',850)
  for(let i=0;i<8;i++){
    const a=r()*205-40
    oval(c,a,49+r()*19,18+r()*53,2.1,'#ecfff7')
  }
  c.restore()
}
let atlas,key,sunX
function scenery(day) {
  const id=day.site*3+day.tide
  if(id===key)return atlas
  key=id
  atlas=document.createElement('canvas')
  atlas.width=1280;atlas.height=720
  const c=atlas.getContext('2d'),p=palettes[day.tide],r=random(id+12)
  c.lineCap=c.lineJoin='round'
  box(c,0,214,1280,506,0,gradient(c,0,214,0,716,...p.slice(6)))
  sunX=horizon(c,day,p,r)
  seabed(c,r)
  for(let i=0;i<2600;i++){
    const t=r(),x=r()*1340-30,y=222+485*t*t,w=(.08+t)*r()*89+2
    const shade=x<230*(1-t)||x>1280-260*(1-t)
    const color=shade?p[5]:r()<.54?'#fffacf':p[6]
    c.globalAlpha=shade?.33:r()*.27
    poly(c,[[x-w,y],[x,y-1-t*3],[x+w*.78,y-2*t],[x+w,y],[x+5,y+1+t*1.8]],color)
  }
  c.globalAlpha=1
  ledge(c,0,420,1,r);ledge(c,1280,399,-1.23,r)
  ledge(c,1270,642,-1.65,r);ledge(c,-20,689,1.7,r)
  return atlas
}
export function sea(c,day,t) {
  c.drawImage(scenery(day),0,0)
  const r=random(831)
  for(let i=0;i<520;i++){
    const z=r(),y=228+z*z*465,x=r()*1460-80
    const a=t*(1+z)+sin(x*.09)+y,w=4+r()*66*z
    const bright=Math.abs(x-sunX)<(42+z*120)
    c.globalAlpha=(.52+.46*sin(a*2))*(bright?.94:.46)
    line(c,x+sin(a)*11,y+sin(a)*3,x+w,y+cos(a)*2,bright?'#ffffcb':'#bffff9',.6+z*2)
    if(bright && sin(a*2)>.93)line(c,x,y-6*z,x,y+6*z,'white',2)
  }
  c.globalAlpha=1
  for(let i=0;i<7;i++){
    const x=480+(t*9+i*43)%395,y=130+23*sin(i*41+t*.4)
    bird(c,x,y,t+i,.55+i%3*.2)
  }
  if(day.sky===2)for(let i=0;i<180;i++){
    const x=(r()*1280+t*80)%1280,y=(r()*720+t*600)%720
    line(c,x,y,x+3,y+19,'#e0ffff66',1.2)
  }
}
export function bird(c,x,y,t,s) {
  local(c,x,y,0,s)
  const a=sin(t*3)*6-3
  fill(c,'M-14 '+a+'Q-6 -5 0 1 Q6 -5 14 '+a+' Q6 -2 0 4 Q-5 -2 -14 '+a,ink)
  c.restore()
}
export function rings(c,x,y,t,w=120) {
  for(let i=0;i<3;i++){
    const p=(t*.68+i/3)%1
    c.save();c.globalAlpha*=1-p
    oval(c,x,y,w*(.32+p),w*(.06+.17*p),null,'#e4fff9',3)
    c.restore()
  }
}
export function spray(c,x,y,s,t,seed=1) {
  const r=random(seed)
  local(c,x,y,0,s)
  for(let i=0;i<26;i++){
    const k=(r()-.5)*2,h=15+r()*92,b=k*110
    const a=(t*1.4+r())%1
    const X=b*(.5+a),Y=-4*h*a*(1-a)
    c.globalAlpha=1-a*.81
    fill(c,'M'+(b*.52)+' 6 Q'+(X*.8)+' '+(Y*.7)+' '+X+' '+Y+' Q'+X+' '+(Y+27)+' '+(b*.72)+' 9',i%2?'#a4fff7':'#fff')
    oval(c,X+k*16,Y-10-r()*11,2+r()*4,4+r()*6,'#ffffff',null,1,k*.6)
  }
  c.globalAlpha=1
  for(let i=0;i<50;i++)oval(c,r()*260-130,r()*21-9,r()*27+3,1+r()*5,i%3?'#ffffff':'#8cf9ec')
  c.restore()
}
