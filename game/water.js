import {ink,milk,mint,PI,sin,cos,random,gradient,box,oval,fill,poly,line,local} from './paint.js'
const palettes=[
  ['#5175cd','#ffa998','#ffde9a','#fff2ab','#777ab3','#50578c','#375498','#448bb7','#56cfca','#103e72'],
  ['#157ae2','#5fd3ff','#ffeabb','#fffbd3','#5489ba','#226e91','#0f528f','#07a3c3','#2ceaca','#005173'],
  ['#5e47a2','#ff8271','#ffc356','#fff09f','#af537a','#6a3664','#79497f','#df6978','#feac67','#392e61']
]
function cloud(c,x,y,s,tint,rand) {
  local(c,x,y,0,s)
  const clouds=Array.from({length:22},()=>{
    const u=rand()*270-135
    return [u,(1-Math.abs(u)/170)*(22+rand()*50)]
  })
  for(const [u,r] of clouds)oval(c,u,-r*.36,r*1.15,r*.83,tint)
  for(const [u,r] of clouds)oval(c,u-8,-r*.68,r*1.03,r*.66,'#fffae8')
  for(const [u,r] of clouds)oval(c,u+14,-r*.21,r*1.04,r*.48,tint)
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
  for(let i=0;i<9;i++)cloud(c,r()*1350,99+r()*92,.2+r()*.92,day.tide===1?'#c4e8fa':'#ffb799',r)
  for(let i=0;i<7;i++)island(c,i*244,218,260+r()*290,38+r()*82,p,r,true)
  box(c,0,112,1280,111,0,gradient(c,0,112,0,219,'#ffe9cc00','#fff1cf84'))
  for(let i=0;i<12;i++) {
    const x=r()*1320,w=60+r()*225,h=r()*28+2
    poly(c,[[x-w,219],[x-w*.36,217-h*.7],[x-w*.15,217-h*.75],[x,215-h],[x+w,219]],p[5]+'b8')
  }
  if(day.site===0) {
    island(c,70,233,470,113,p,r)
    island(c,1140,230,553,78,p,r)
    tower(c,951,189,.59)
    for(let i=0;i<10;i++){
      const x=974+i*26+r()*12,y=194+14*r(),w=13+r()*19
      box(c,x,y,w,22,0,i%2?'#ffd998':'#ffedca')
      box(c,x+4,y+4,5,6,0,ink)
      box(c,x+w-8,y+4,4,6,0,ink)
      poly(c,[[x-4,y],[x+w*.3,y-11],[x+w*.84,y-10],[x+w+3,y]],i%2?'#d73b24':'#f8782f')
      oval(c,x,y+19,w*.7,5,'#26785a')
    }
    for(let i=0;i<6;i++)palm(c,25+i*35,179+r()*20,.6+r()*.68,(r()-.35)*.8)
  } else if(day.site===1){
    fill(c,'M-20 246 L-6 80 55 74 109 102 152 96 225 102 246 136 315 148 346 237 275 244 Q187 73 109 244Z',p[5])
    for(let i=0;i<13;i++){
      const x=i*24,y=96+i*4
      poly(c,[[x,y],[x+24,y+5],[x+33,y+19],[x+5,y+12]],i%2?'#ffb38465':'#ffb3843a')
    }
    fill(c,'M-10 119 L38 157 L52 230 L5 245 M61 179 L83 192 L62 238 L52 242 M272 184 L294 181 L332 227 L291 236','#27173880')
    palm(c,260,146,.82,.51);palm(c,78,108,.94,-.12)
    island(c,1240,231,485,155,p,r)
    for(let i=0;i<5;i++)palm(c,1125+i*31,164,.76,i*.13)
  } else {
    for(let i=0;i<6;i++)island(c,[0,120,245,950,1090,1250][i],234,145+r()*138,120+r()*130,p,r)
    for(let i=0;i<2;i++)fill(c,'M'+(111+i*105)+' 159 q11 26 3 74 h-11 q12 -50 8 -74','#b5fffabb')
  }
  // A serrated mirror image of the shoreline directly below the waterline.
  c.save()
  for(let i=0;i<39;i++){
    c.globalAlpha=.5*(1-i/39)
    c.drawImage(c.canvas,0,215-i*3,1280,3,15*sin(i*51)+r()*12-6,233+i*2,1280,2)
  }
  c.restore()
  return sun
}
function seabed(c,r) {
  for(let i=0;i<22;i++){
    const x=r()*1380-50,y=359+r()*406
    c.save();c.globalAlpha=.15
    for(let j=0;j<18;j++){
      const u=x+r()*156-80,v=y+r()*77-40
      oval(c,u,v,24+r()*36,9+r()*13,'#043465')
    }
    c.restore()
  }
  for(let j=0;j<17;j++){
    const y=303+j*j*1.62
    for(let i=0;i<20;i++) {
      const x=r()*1280
      fill(c,'M'+x+' '+y+' q35 -8 80 0 t114 1',null,'#dfffff2b',.56+.12*j)
    }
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
function ledge(c,x,y,s,r,site) {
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
  if(site===1){
    for(let i=0;i<22;i++){
      const u=r()*156,v=15+r()*42
      fill(c,'M'+u+' '+v+' q-23 -37 -4 -83 q-1 36 14 52 l7 27Z',i%3?'#993153':'#ec7440')
    }
  }else if(site===2){
    for(let i=0;i<32;i++){
      const u=r()*169,v=15+r()*42
      oval(c,u,v,18,7,i%2?'#6bcd71':'#318151')
      if(i%4===0)for(let j=-2;j<=2;j++)oval(c,u+j*3,v-8,4,9,'#ffbbcc',null,1,j*.55)
    }
  }else{
    coral(c,44,4,1.14,'#fa4637',79)
    coral(c,114,37,.74,'#f6953a',850)
  }
  for(let i=0;i<45;i++){
    const u=r()*168-10,v=25+r()*40
    const w=7+r()*21
    oval(c,u,v,w,w*.47,'#0b3958')
    oval(c,u-2,v-2,w*.93,w*.38,i%2?'#175571':'#328a85')
    oval(c,u-4,v-5,w*.62,1.3,'#85ecc7')
  }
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
  ledge(c,0,415,1.32,r,day.site);ledge(c,1280,399,-1.23,r,day.site)
  ledge(c,1270,671,-1.46,r,day.site);ledge(c,-20,689,1.64,r,day.site)
  return atlas
}
// A perspective wave grid. Surface slope controls which crests catch the sky.
function glints(c,t,day) {
  const light=day.tide===1?'#efffff':'#fff2a7'
  const direction=day.tide===2?-1:1
  for(let j=0;j<42;j++){
    const z=(j+3)/43
    const y=228+z*z*360
    const dx=16+z*34
    const phase=t*1.42+j*32.894
    let last=0
    for(let x=-dx;x<1280+dx;x+=dx){
      const u=x/dx
      const h=sin(.89*u+phase)*.62+cos(1.53*u-phase*.78)*.52+sin(2.21*u+j*1.51+t*2.4)*.28
      const a=x+direction*dx*.66*cos(phase*.26)+j%3*7
      const b=y+z*6*h
      const gleam=Math.abs(x-sunX)<(43+z*159)*(1+.36*sin(phase))
      if(h>.56 || gleam && h>.26){
        c.globalAlpha=(h-.15)*(gleam?.8:.43)
        const w=(h+.33)*dx
        poly(c,[[a-w*.42,b],[a+6,b-2*z],[a+w,b+1],[a+w*.15,b+3*z]],light)
        if(gleam && h>1.14){
          line(c,a,b-8,a,b+8,light,2)
          line(c,a-10,b,a+10,b,light,2)
        }
      }else if(h<-.19 && j>4){
        c.globalAlpha=.15*Math.abs(h)
        poly(c,[[a-dx,y+last*z*6],[a,b],[a+dx*.8,b-2],[a-9,b+z*8]],'#0b3f63')
      }
      last=h
    }
  }
  c.globalAlpha=1
}
export function sea(c,day,t) {
  c.drawImage(scenery(day),0,0)
  glints(c,t,day)
  const r=random(831)
  for(let i=0;i<280;i++){
    const z=r(),y=228+z*z*465,x=r()*1460-80
    const a=t*(1+z)+sin(x*.09)+y,w=4+r()*66*z
    const bright=Math.abs(x-sunX)<(42+z*120)
    c.globalAlpha=(.52+.46*sin(a*2))*(bright?.94:.46)
    line(c,x+sin(a)*11,y+sin(a)*3,x+w,y+cos(a)*2,bright?'#ffffcb':'#bffff9',.6+z*2)
    if(bright && sin(a*2)>.93)line(c,x,y-6*z,x,y+6*z,'white',2)
  }
  c.globalAlpha=1
  for(let i=0;i<5;i++){
    const x=480+(t*9+i*43)%395,y=87+23*sin(i*41+t*.4)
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
  for(let i=0;i<24;i++){
    const k=(r()-.5)*2,h=15+r()*92,b=k*110
    const a=(t*1.4+r())%1
    const X=b*(.5+a),Y=-4*h*a*(1-a)
    c.globalAlpha=1-a*.81
    fill(c,'M'+(b*.41)+' 6 Q'+(X*.68)+' '+(Y*.74)+' '+X+' '+Y+' Q'+(X*.83)+' '+(Y+19)+' '+(b*.82)+' 9',i%2?'#56e5f6':'#efffff')
    oval(c,X+k*16,Y-10-r()*11,2+r()*4,4+r()*6,'#ffffff',null,1,k*.6)
  }
  c.globalAlpha=1
  for(let i=0;i<50;i++)oval(c,r()*260-130,r()*21-9,r()*27+3,1+r()*5,i%3?'#ffffff':'#8cf9ec')
  c.restore()
}

export function bowWave(c,x,y,s,t,dir) {
  const r=random(2026)
  local(c,x,y,0,-dir*s,s)
  // The crest trails the tail, scattering droplets in ballistic arcs.
  const lift=1+.12*sin(11*t)
  c.scale(1,lift)
  fill(c,'M-168 15 Q-68 -12 -91 -45 Q-52 -34 -26 -7 Q15 -52 8 -78 Q58 -47 53 -26 Q89 -103 186 -114 Q129 -95 134 -47 Q155 -72 225 -70 Q168 -51 166 -27 Q188 -44 250 -31 Q170 -19 188 7 Q111 38 -168 15Z',gradient(c,0,-104,0,24,'#f6ffff','#38ceec','#8afff7','#078ab4'))
  fill(c,'M58 -30 Q95 -102 186 -114 Q158 -108 127 -73 Q144 -89 156 -93 Q106 -38 139 -33 Q165 -75 224 -70 Q182 -60 156 -19 Q202 -43 236 -31 Q185 -21 178 -6 Q149 -12 121 5 Q91 -3 58 7 Q81 -8 75 -39 Q103 -26 114 -67 Q97 -67 58 -30Z','#edffff')
  fill(c,'M-125 19 Q-24 12 7 -20 Q12 -7 51 -18 Q33 -5 43 9 Q120 18 157 -12 L139 12 Q190 1 238 17 Q170 14 125 30 Q95 21 55 30 Q-29 17 -125 19','#ffffff')
  for(let i=0;i<55;i++){
    const k=r(),a=(t*(.84+r()*.41)+r())%1
    const h=20+135*k
    const u=(r()-.25)*(125+a*221),v=-4*h*a*(1-a)
    const radius=1.2+r()*3.9
    c.globalAlpha=.95-a*a*.57
    oval(c,u,v,radius,radius*1.62,i%4?'#e9ffff':'#5cdeef','#ffffff',.85,.4+u*.002)
  }
  c.globalAlpha=1
  for(let i=0;i<36;i++){
    const u=r()*438-165,v=r()*31+5
    oval(c,u+sin(i+t*4)*9,v,r()*26+6,1+r()*2,i%3?'#f7ffff':'#35c7da')
  }
  c.restore()
}
