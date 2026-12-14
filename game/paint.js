export const ink='#072f42', milk='#fff6d9', gold='#ffcf48', mint='#60f6da', red='#ff6546'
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
  c.font=weight+' '+size+'px "Trebuchet MS", Arial, sans-serif'
  c.textAlign=align;c.textBaseline='middle'
  c.fillStyle=color;c.fillText(text,x,y,max)
}
