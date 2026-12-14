import {ink,milk,gold,PI,sin,cos,gradient,box,oval,fill,poly,line,local,random} from './paint.js'
import {fishery} from './tidewater.js'

// The upper lip is the local origin, shared by the lure and the line.
export function drawFish(c,fish,x,y,length,dir,angle,t,kick=1) {
  const id=fishery.indexOf(fish)
  const [back,flank,belly,fin]=fish.paint
  const [height,snout]=[[1.21,0],[1,0],[1.24,0],[.47,75],[1.1,0],[1.11,0],[.78,0],[.93,0],[1.14,0]][id]
  local(c,x,y,angle,-dir*length/430,length/430)
  c.lineJoin=c.lineCap='round'
  c.scale(1,height)
  const beat=sin(t*8)*kick
  const tail=beat*13
  const r=random(id*83+113)
  const round=fish.style==='dive'
  const dark='#092d42'
  const Y=tail.toFixed(2)
  local(c,320,tail,beat*.19,1,1)
  const fork=round?'M-8 -14 Q50 -48 86 -40 Q110 3 85 45 Q32 47 -8 11Z':
    'M-11 -12 C37 -11 55 -71 116 -86 Q81 -49 69 -4 Q69 30 119 83 C65 74 39 15 -11 12Z'
  fill(c,fork,gradient(c,34,-74,63,71,fin,back,fin),dark,4)
  c.clip(new Path2D(fork))
  for(let i=-12;i<=12;i++)line(c,8,i*.6,121,8*i,'#fff4b470',1.5)
  fill(c,'M22 -19 Q57 -26 115 -89 L117 -68 Q69 -27 22 -19 M23 18 Q66 28 111 72 L99 74 Q45 42 23 18','#fff3af8c')
  c.restore()
  local(c,0,0,0,1,1)
  if(id===1){
    for(let i=6;i>=0;i--){
      const u=81+i*24,h=122-i*8+beat*9,tip=u+103-i*3
      fill(c,'M'+u+' -50 Q'+(u+12)+' '+(-h-66)+' '+tip+' '+(-h-19)+' Q'+(u+27)+' '+(-h-25)+' '+(u+30)+' -48Z',gradient(c,0,-154,0,-55,'#ffcb54',fin,'#872744'),dark,3)
      fill(c,'M'+(u+5)+' -62 Q'+(u+18)+' '+(-h-48)+' '+(tip-6)+' '+(-h-21),null,'#ffec92',3)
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
  if([2,4,6,8].includes(id)){
    for(let i=0;i<83;i++){
      const u=r()*260+42,v=r()*88-60
      oval(c,u,v,r()*4+1,r()*3+1,id===4?'#1a7899':back,'#fff6ae86',1.3)
    }
  }
  for(let j=-5;j<5;j++){
    for(let i=0;i<18;i++){
      const u=102+i*12+(j%2)*6,v=j*10+(u-160)*.04
      fill(c,'M'+u+' '+v+'q10 5 0 10',null,r()>.7?'#fffcbf75':'#12345636',1.4)
    }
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
  const eye=id===0?17:13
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
