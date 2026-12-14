import {ink,milk,gold,red,sin,cos,PI,fill,box,line,local,oval,gradient} from './paint.js'
export function drawRod(c,load,pull,t,rig,reeling,casting=0) {
  const b=load/100
  const u=292+66*b+pull*58-casting*66
  const v=91+77*b+pull*16+sin(t*5)*3+casting*46
  const point=a=>{
    const q=1-a
    return [59*q*q+2*q*a*(170+pull*42)+a*a*u,758*q*q+2*q*a*(167-b*91)+a*a*v]
  }
  for(let i=0;i<64;i++){
    const a=i/64,[x,y]=point(a),[X,Y]=point(a+1/64)
    const w=(1-a)*18+3
    line(c,x,y,X,Y,ink,w+4)
  }
  for(let i=0;i<64;i++){
    const a=i/64,[x,y]=point(a),[X,Y]=point(a+1/64),w=(1-a)*18+3
    line(c,x,y,X,Y,i%11<2?gold:rig===1?'#ed8243':'#186383',w)
    line(c,x-w*.22,y,X-w*.22,Y,'#eeffff92',w*.16)
  }
  let last=[113,575]
  for(const a of [.21,.34,.5,.65,.78,.89,1]){
    const [x,y]=point(a),p=[x+16-12*a,y+4+a*3]
    line(c,...last,...p,ink,3);line(c,...last,...p,'#ffe796',1.6)
    oval(c,...p,7-a*3,11-a*7,null,ink,3)
    last=p
  }
  local(c,76,722,.183)
  box(c,-23,-124,47,151,9,gradient(c,-21,0,25,0,'#6c331e','#fec47d','#aa5628','#733731'),ink,4)
  for(let i=0;i<16;i++)line(c,-18,-116+i*9,19,-114+i*9,'#361e2480',2)
  box(c,-19,-171,39,53,6,ink)
  box(c,-16,-160,33,15,2,gold)
  local(c,54,-108,reeling?t*12:.42)
  for(const [r,color] of [[56,ink],[49,'#5b9cae'],[42,ink],[36,'#e65c29'],[31,gold],[24,'#fa772c'],[18,ink],[10,milk]])
    oval(c,0,0,r,r,color)
  for(let i=0;i<10;i++)oval(c,45*sin(i*.628),45*cos(i*.628),3.5,3.5,ink)
  line(c,0,0,63,0,ink,14);line(c,0,0,63,0,'#bfd4db',7)
  box(c,59,-17,20,33,8,'#c15831',ink,4)
  c.restore();c.restore()
  return last
}
export function trace(c,start,end,tension,t) {
  const [x,y]=start,[u,v]=end
  const sag=Math.max(0,1-tension/62)
  const mid=(x+u)/2+sag*14*sin(4*t)
  const half=(y+v)*.5+135*sag*sag
  const path='M'+x+' '+y+' Q'+mid+' '+half+' '+u+' '+v
  fill(c,path,null,'#062c46',6.4)
  fill(c,path,null,tension>78?'#ff6a33':'#fff8ad',3.1)
  const bead=.82
  const px=x*(1-bead)**2+2*bead*(1-bead)*mid+bead**2*u
  const py=y*(1-bead)**2+2*bead*(1-bead)*half+bead**2*v
  if(Math.hypot(x-u,y-v)>156){
    oval(c,px,py,9,4.5,'#fa482b',ink,2,Math.atan2(v-y,u-x))
    oval(c,px-2,py-2,2,1.5,'#fffed9')
  }
  oval(c,u,v,6,6,gold,ink,2)
  fill(c,'M'+u+' '+v+'q-4 19 12 10 l-3 -5',null,ink,4)
}
export function bobber(c,x,y,a=0,s=1) {
  local(c,x,y,a,s)
  line(c,0,-38,0,26,ink,5);line(c,0,-37,0,-20,gold,3)
  oval(c,0,0,11,22,gradient(c,0,-19,0,17,red,'#ff4829',milk,milk),ink,3)
  line(c,-10,2,10,2,ink,3);oval(c,-4,-11,2,6,'#ffede2')
  c.restore()
}
