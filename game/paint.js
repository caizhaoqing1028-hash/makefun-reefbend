export const ink='#040e15', milk='#fcf5e4', gold='#ffd279', mint='#71ecdf', red='#ff805f'
export const {sin,cos,PI}=Math
export function random(seed) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
export function gradient(c,x,y,u,v,...colors) {
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
export function fill(c,p,color,border,width=1) {
  if(typeof p==='string')p=new Path2D(p)
  if(color){c.fillStyle=color;c.fill(p)}
  if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke(p)}
}
export function oval(c,x,y,w,h,color,border,width=1,angle=0) {
  const p=new Path2D()
  p.ellipse(x,y,w,h,angle,0,PI*2)
  fill(c,p,color,border,width)
}
export function box(c,x,y,w,h,r,color,border,width=1) {
  const p=new Path2D()
  p.roundRect(x,y,w,h,r)
  fill(c,p,color,border,width)
}
export function poly(c,points,color,stroke,w) {
  const p=new Path2D()
  p.moveTo(...points[0])
  for(const pt of points.slice(1))p.lineTo(...pt)
  p.closePath()
  fill(c,p,color,stroke,w)
}
export function line(c,x,y,u,v,color,width=1) {
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
export function local(c,x,y,angle=0,s=1,sy=s) {
  c.save();c.translate(x,y);c.rotate(angle);c.scale(s,sy)
}
export function label(c,text,x,y,size,color=milk,align='left',weight=800,max=1200) {
  c.font=weight+' '+size+'px "Segoe UI", Arial, sans-serif'
  c.textAlign=align;c.textBaseline='middle'
  c.fillStyle=color;c.fillText(text,x,y,max)
}
export function serif(c,text,x,y,size,color=milk,align='left',width=1200,tracking=.3){
  c.save()
  c.font='bold '+size+'px Georgia, "Times New Roman", serif'
  c.letterSpacing=tracking+'px'
  c.textAlign=align;c.textBaseline='middle'
  c.fillStyle=color;c.fillText(text,x,y,width)
  c.restore()
}
export function caps(c,text,x,y,size=14,color=gold,align='left',max=650,space=1.62){
  c.save()
  c.letterSpacing=space+'px'
  label(c,text.toUpperCase(),x,y,size,color,align,740,max)
  c.restore()
}
export function shade(c,y,h,color=ink,a='ed',rise=false){
  const g=gradient(c,0,y,0,y+h,...(rise?[color+'00',color+'99',color+a]:[color+a,color+'89',color+'00']))
  c.fillStyle=g;c.fillRect(0,y,1280,h)
}
export function jewel(c,x,y,r,tone=gold){
  poly(c,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]],tone)
}
export function rule(c,x,y,w,tone=gold){
  line(c,x,y,x+w,y,tone+'81',1)
  jewel(c,x,y,3.1,tone)
}
export function kgText(kg){
  return (kg>=1000?(kg*.001).toFixed(2)+' t':kg.toFixed(1)+' kg')
}
export function arc(c,x,y,r,a,b,color,w=1){
  if(b<=a)return
  c.beginPath();c.arc(x,y,r,a,b)
  c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
export function compass(c,x,y,size=1){
  local(c,x,y,0,size)
  arc(c,0,0,20,0,2*PI,gold,1.21)
  for(let i=0;i<8;i++){
    const r=i%2===0?26:16
    poly(c,[[0,-r],[-3.8,-5],[0,-8]],milk)
    poly(c,[[0,-r],[3.8,-5],[0,-8]],'#b38955')
    c.rotate(PI*.25)
  }
  jewel(c,0,0,5.4,gold)
  c.restore()
}
export function panel(c,x,y,w,h,fill='#071822db',border='#ecc79365',cut=8){
  poly(c,[[x+cut,y],[x+w,y],[x+w,y+h-cut],[x+w-cut,y+h],[x,y+h],[x,y+cut]],fill,border,1)
}
export function shadow(c,strength=.95){
  c.shadowColor='rgba(0,6,12,'+strength+')'
  c.shadowOffsetY=2
  c.shadowBlur=4
}
