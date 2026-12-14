import {ink,milk,gold,red,sin,cos,PI,fill,box,line,local,oval,gradient} from './paint.js'
export function drawRod(c,load,pull,t,rig,reeling,casting=0) {
  const b=load/100
  const u=362+95*b+pull*85-casting*173
  const v=136+62*b+pull*21+sin(t*5)*3+casting*13
  const point=a=>{
    const q=1-a
    return [66*q*q+2*q*a*(150+pull*32)+a*a*u,758*q*q+2*q*a*(165-b*110)+a*a*v]
  }
  for(let i=0;i<64;i++){
    const a=i/64,[x,y]=point(a),[X,Y]=point(a+1/64)
    const w=(1-a)*18+3
    line(c,x,y,X,Y,ink,w+4)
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
  const path='M'+x+' '+y+' Q'+mid+' '+((y+v)*.5+170*sag*sag)+' '+u+' '+v
  fill(c,path,null,'#062c46',5.5)
  fill(c,path,null,tension>78?'#ff6a33':'#fff8ad',2.8)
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
