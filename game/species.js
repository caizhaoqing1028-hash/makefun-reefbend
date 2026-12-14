import {ink,milk,gold,PI,sin,cos,gradient,box,oval,fill,poly,line,local,random} from './paint.js'
import {fishery} from './tidewater.js'

// The upper lip is the local origin, shared by the lure and the line.
export function drawFish(c,fish,x,y,length,dir,angle,t,kick=1) {
  const id=fishery.indexOf(fish)
  const [back,flank,belly,fin]=fish.paint
  const [height,snout]=[[1.21,0],[1,0],[1.24,0],[.47,75],[1.1,0],[1.11,0],[.78,0],[.93,0],[1.14,0],[.68,89],[1.51,0],[1,0]][id]
  local(c,x,y,angle,-dir*length/430,length/430)
  c.lineJoin=c.lineCap='round'
  c.scale(1,height)
  const beat=sin(t*8)*kick
  const tail=beat*13
  const r=random(id*83+113)
  const round=fish.style==='dive'||id===10
  const dark='#092d42'
  local(c,320,tail,beat*.19,1,1)
  const fork=round?'M-8 -14 Q50 -48 86 -40 Q110 3 85 45 Q32 47 -8 11Z':
    'M-11 -12 C37 -11 55 -71 116 -86 Q81 -49 69 -4 Q69 30 119 83 C65 74 39 15 -11 12Z'
  fill(c,fork,gradient(c,34,-74,63,71,fin,back,fin),dark,4)
  c.clip(new Path2D(fork))
  for(let i=-12;i<=12;i++)line(c,8,i*.6,121,8*i,'#fff4b470',1.5)
  fill(c,'M22 -19 Q57 -26 115 -89 L117 -68 Q69 -27 22 -19 M23 18 Q66 28 111 72 L99 74 Q45 42 23 18','#fff3af8c')
  c.restore()
  local(c,0,0,0,1,1)
  if(id===9){
    const sail='M107 -41 Q121 -217 182 -195 Q275 -172 307 -50 L290 -25Z'
    fill(c,sail,gradient(c,0,-200,0,-26,'#05e2ec','#2639b8','#051e52'),ink,4)
    c.save()
    c.clip(new Path2D(sail))
    for(let k=0;k<13;k++){
      line(c,122+k*14,-21,143+k*15,-208,'#9cfbff91',2)
      for(let j=0;j<4;j++)oval(c,152+k*13-j*4,-170+j*27,2,4,'#45fff8')
    }
    c.restore()
  }else if(id===10){
    fill(c,'M68 -40 Q83 -138 121 -113 L159 -57 L256 -29Z',fin,ink,4)
  }else if(id===11){
    fill(c,'M70 -45 Q143 -129 205 -78 Q240 -60 294 -37 L264 -13Z',fin,ink,4)
    fill(c,'M-1 13 Q-18 46 26 46 M11 15 Q-10 45 47 40',null,'#ac4d20',3)
  }else if(id===1){
    for(let i=6;i>=0;i--){
      const u=78+i*24,h=111-i*7+beat*6,tip=u+112-i*1.7
      fill(c,'M'+u+' -36 Q'+(u+12)+' '+(-h-65)+' '+tip+' '+(-h-19)+' Q'+(u+43)+' '+(-h-15)+' '+(u+29)+' -28Z',gradient(c,0,-154,0,-37,'#ffe464',fin,'#9a2551','#3a1a3d'),dark,3)
      for(let j=0;j<4;j++)fill(c,'M'+(u+4+j*4)+' -55 Q'+(u+20+j*5)+' '+(-h-54+j*7)+' '+(tip-7)+' '+(-h-21),null,j===0?'#fff296':'#ffbc6355',j===0?3:1.5)
    }
  } else if(id===4){
    fill(c,'M18 -28 Q19 -119 83 -111 Q246 -91 319 -24 L287 -9 L81 -30Z',gradient(c,0,-102,0,-30,'#38effa','#0848a2'),dark,3)
    for(let i=0;i<22;i++)line(c,57+i*10,-69+i*2,72+i*10,-103+i*3,'#a8fafc66',2)
  } else {
    const spines=id===8?10:7
    const crown=[[74,0]]
    for(let i=0;i<spines;i++){
      const u=80+i*19
      crown.push([u+33,-93+sin(i)*7-(id===8?30:0)],[u+23,-67])
    }
    crown.push([284,-37],[272,0])
    poly(c,crown,gradient(c,0,-109,0,-45,fin,back),dark,3)
    for(let i=0;i<spines;i++)line(c,87+i*19,-50,110+i*19,-88+sin(i)*7,'#fff8af88',2)
  }
  fill(c,'M122 39 Q119 71 181 96 L160 69 L192 41 M219 33 Q244 68 300 69 Q264 49 296 17',gradient(c,0,40,0,87,back,fin),dark,3)
  c.restore()
  const profile = 'M0 0 L'+(snout+15)+' -14 '+(id===4?'Q20 -78 66 -77':'Q'+(snout+45)+' -56 119 -62')+
    ' C201 -78 257 '+(tail-24)+' 330 '+(tail-12)+' L330 '+(tail+12)+' C245 '+(tail+17)+' 205 84 88 54 Q'+(snout+21)+' 44 '+(snout+6)+' 23 L3 14 L39 9Z'
  fill(c,profile,gradient(c,0,-69,0,59,back,back,flank,flank,belly,belly,'#eeae74'),dark,5)
  c.save()
  c.clip(new Path2D(profile))
  if(id===1||id===5||id===0||id===7){
    for(let i=0;i<(id===7?11:6);i++){
      const u=93+i*(id===7?16:37)
      local(c,u,-62+i*2,0,id===7?.55:1,1)
      if(id===1)fill(c,'M-19 -19 Q-3 17 64 92 Q10 53 -43 -5Z','#073b5e')
      else fill(c,'M-16 -20 Q2 24 -9 53 L3 46 L12 88 L18 6 L30 -16Z',id===5?'#60203cba':'#16314d88')
      c.restore()
    }
  }
  if(id===6||id===3||id===8)fill(c,'M60 -9 Q143 -30 329 1 Q130 -3 74 22Z',id===6?'#ff9e818f':'#ffc95abe')
  if(id===11){
    fill(c,'M40 -32 Q64 10 117 12 T174 -21 Q191 -38 203 -15 T296 10 L351 46 L67 67Z','#fff9ea')
    for(const [u,v,w] of [[108,-6,28],[186,15,35],[222,-27,29],[290,3,17]])oval(c,u,v,w,w*.64,'#ea3728')
  }
  if(id===9){
    for(let i=0;i<14;i++)line(c,140+i*12,-30,144+i*12,12,'#63f5ff',3)
  }
  if([2,4,6,8,10].includes(id)){
    for(let i=0;i<83;i++){
      const u=r()*260+42,v=r()*88-60
      oval(c,u,v,r()*4+1,r()*3+1,id===10?milk:id===4?'#1a7899':back,'#fff6ae86',1.3)
    }
  }
  if(length>160){
    const shine=c.createRadialGradient(172,-29,0,172,-29,136)
    shine.addColorStop(0,'#fff8da47')
    shine.addColorStop(.42,'#87fff123')
    shine.addColorStop(1,'#081c421f')
    fill(c,profile,shine)
    for(let j=-6;j<6;j++){
      for(let i=0;i<23;i++){
        const u=100+i*10+(j%2)*5,v=j*8+(u-182)*.065
        const flash=sin(u*.05+v*.13+t*3)>.75 && j<0
        fill(c,'M'+u+' '+v+'q9 4 0 8',flash?'#b7ffff3f':null,r()>.73?'#fff8be88':'#10375638',1.12)
      }
    }
    fill(c,'M75 -42 Q162 -85 258 -29 Q184 -57 125 -30Z','#ffffff54')
    fill(c,'M80 38 Q152 59 261 22 Q197 66 125 60Z','#dd60294a')
  }
  fill(c,'M59 -27 Q115 -74 230 -40 Q153 -58 99 -22Z','#b6ffff68')
  fill(c,'M103 10 Q214 -11 326 2 Q227 1 174 15Z','#fffaca87')
  fill(c,'M66 24 Q164 57 247 21 Q151 70 66 24Z','#ffffefad')
  fill(c,profile,null,'#fffaad94',9)
  c.restore()
  fill(c,profile,null,dark,3.2)
  local(c,snout,0,0,id===3?.52:1,1)
  fill(c,'M25 -15 Q63 -54 91 -42 Q127 -8 86 49 Q48 43 18 21 L45 8Z',gradient(c,49,-45,76,46,back,flank,'#ffe8ad'))
  fill(c,'M87 -40 Q126 -2 89 43 L68 37 Q110 32 87 -40Z',dark)
  fill(c,'M72 -30 Q97 -11 77 18 Q89 -13 72 -30 M41 23 Q63 29 79 21 Q71 37 41 23','#fff7bf')
  fill(c,'M18 -18 Q32 -34 77 -37 Q42 -28 18 -18','#ffffff9c')
  const eye=id===0?16:12.6
  oval(c,49,-12,eye+3,eye+3,dark,'#ffeda9',2)
  oval(c,49,-12,eye,eye,gradient(c,40,-24,56,1,'#ff9923','#fff3a3'))
  oval(c,46,-12,eye*.72,eye*.78,'#06172a')
  oval(c,43,-16,4,4,'white')
  oval(c,51,-9,1.9,1.9,'#7ff7ff')
  c.restore()
  fill(c,'M0 0 L'+(snout+44)+' 8 L'+(snout+19)+' 21 L1 16Z','#6b1b30',dark,3)
  fill(c,'M3 15 L'+(snout+42)+' 10 Q'+(snout+28)+' 24 5 20Z','#fff4cc',dark,2)
  local(c,105,12,beat*.16,.97,.97)
  fill(c,'M0 0 Q42 -17 102 41 Q23 38 0 8Z',gradient(c,0,-2,0,42,back,fin,gold),dark,3)
  for(let i=0;i<5;i++)line(c,11,6,45+i*9,9+i*6,'#fff0bc99',1.5)
  c.restore()
  if(id===7)for(let i=0;i<5;i++)poly(c,[[264+i*12,-23+tail],[277+i*12,-27+tail],[271+i*12,-16+tail]],gold,ink,1)
  c.restore()
}

// During a reversal the cheek, flank and tail rotate at different speeds.
// Project elliptical cross sections of the fish along a bending spine.
function faceCamera(c,fish,x,y,L,t,yaw) {
  const [back,flank,belly,fin]=fish.paint
  const scale=L/430
  const tilt=sin(yaw)
  const width=fish.style==='roll'?1.22:fish.style==='sprint'?.67:1
  const stations=[[0,12,9],[16,31,20],[48,46,40],[92,55,55],
    [144,56,63],[205,44,53],[261,25,33],[324,10,14]]
  const body=stations.map(([z,w,h],i)=>{
    const a=yaw+.66*sin(i*.43)*cos(yaw)
    const bend=sin(a)
    const depth=z*cos(a)
    const perspective=720/(720+depth)
    const cx=x-z*scale*bend*perspective
    const cy=y-scale*depth*.1+sin(i*.7+8*t)*i
    return {cx,cy,rx:scale*perspective*w*width,ry:scale*perspective*h*width,bend}
  })
  const tail=body.at(-1)
  const end=tail.cx-scale*64*sin(yaw+cos(yaw)+sin(9*t)*.38)
  poly(c,[[tail.cx,tail.cy-6],[end,tail.cy-54*scale],[end+10,tail.cy],
    [end,tail.cy+51*scale],[tail.cx,tail.cy+6]],fin,ink,3)
  const rays=fish.style==='leap'?1.8:1.25
  const crown=body.slice(2,7).map(({cx,cy,ry})=>[cx-17,cy-ry*rays])
  poly(c,[...crown,[body[6].cx,body[6].cy],[body[2].cx,body[2].cy]],fin,ink,3)
  for(let i=body.length-1;i>0;i--){
    const b=body[i],a=body[i-1]
    const material=gradient(c,b.cx,b.cy-b.ry,b.cx,b.cy+b.ry,back,flank,belly)
    const edge=[[b.cx,b.cy-b.ry],[a.cx,a.cy-a.ry],[a.cx,a.cy+a.ry],[b.cx,b.cy+b.ry]]
    poly(c,edge,material)
    oval(c,b.cx,b.cy,b.rx,b.ry,material)
    if(i===3)for(const s of [-1,1]){
      const u=b.cx+s*b.rx
      poly(c,[[u,b.cy],[u+s*scale*54,b.cy+scale*29],[u,b.cy+scale*15]],fin,ink,2)
    }
  }
  const head=body[2]
  for(const s of [-1,1]){
    const foreshorten=Math.max(.1,1+s*tilt)
    const u=head.cx+s*head.rx*.81
    const v=head.cy-9*scale
    oval(c,u,v,10*scale*foreshorten,14*scale,gold,ink,2)
    oval(c,u,v,6*scale*foreshorten,10*scale,ink)
    oval(c,u-2,v-3,2,2,milk)
  }
  oval(c,x,y+4,18*scale,9*scale,'#70263c',ink,3)
  oval(c,x,y+9,12*scale,2*scale,milk)
}
let skin
export function atWaterline(c,fish,x,y,L,dir,angle,t,energy,horizon,yaw=dir*PI/2) {
  if(!skin){
    skin=document.createElement('canvas')
    skin.width=1280;skin.height=720
  }
  const brush=skin.getContext('2d')
  brush.clearRect(0,0,1280,720)
  const facing=Math.abs(sin(yaw))
  if(facing<.97)faceCamera(brush,fish,x,y,L,t,yaw)
  if(facing>.48){
    brush.save()
    brush.globalAlpha=Math.min(1,(facing-.48)/.48)
    brush.translate(x,y)
    brush.scale(facing,1)
    drawFish(brush,fish,0,0,L,dir,angle,t,energy)
    brush.restore()
  }
  const margin=facing<.97?L*.67:140
  const base=Math.round(horizon)
  const lo=Math.floor(Math.max(0,x-(dir>0?L*1.2:margin)))
  const w=Math.min(1280-lo,Math.ceil(L*1.2+margin+15))
  c.save()
  // Ripples compress and break the reflected silhouette.
  for(let i=0;i<104;i+=3){
    const dx=sin(i*.6+t*4)*9+sin(i*.13+t)*12
    c.globalAlpha=(.46-i*.0035)*(.8+.19*sin(t*6+i*2.1))
    c.drawImage(skin,lo,base-3*i-9,w,9,lo+dx,base+i,w,3)
  }
  c.globalAlpha=1
  c.drawImage(skin,lo,0,w,base,lo,0,w,base)
  for(let i=0;i<196;i+=4){
    const dx=sin(i*.21+t*6)*4+sin(i*.07-t*8)*6
    c.globalAlpha=.83*Math.exp(-i*.018)
    c.drawImage(skin,lo,base+i,w,4,lo+dx,base+i*.75,w,3)
  }
  c.restore()
}
