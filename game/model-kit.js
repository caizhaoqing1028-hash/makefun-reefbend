import * as T from './vendor/three.min.js'
export { T }
export const tau=Math.PI*2
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const sat=x=>Math.min(1,Math.max(0,x))
export const smooth=x=>sat(x)**2*(3-2*sat(x))
export const mix=(a,b,f)=>a+(b-a)*f
export function rng(seed) {
  return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
}
export function group(parent,x=0,y=0,z=0){
  const node=new T.Group()
  parent?.add(node)
  node.position.set(x,y,z)
  return node
}
const palette=new Map()
const shared=new Set()
export function paint(color){
  if(color?.isMaterial)return color
  if(!palette.has(color))palette.set(color,new T.MeshPhongMaterial({
    color,specular:0x181722,shininess:21,side:T.DoubleSide
  }))
  return palette.get(color)
}
export function mesh(parent,shape,color,x=0,y=0,z=0){
  const obj=new T.Mesh(shape,paint(color))
  obj.position.set(x,y,z)
  obj.castShadow=true
  obj.receiveShadow=true
  parent?.add(obj)
  return obj
}
const sphere=new T.SphereGeometry(1,22,14)
const soft=new T.SphereGeometry(1,12,8)
const block=new T.BoxGeometry()
const rock=new T.DodecahedronGeometry(1)
const facet=new T.IcosahedronGeometry(1,1)
for(const g of [sphere,soft,block,rock,facet])shared.add(g)
export function form(parent,shape,color,x,y,z,w,h,d){
  const obj=mesh(parent,shape,color,x,y,z)
  obj.scale.set(w,h,d)
  return obj
}
export const ball=(p,col,x,y,z,w,h=w,d=w)=>form(p,sphere,col,x,y,z,w,h,d)
export const orb=(p,col,x,y,z,w,h=w,d=w)=>form(p,soft,col,x,y,z,w,h,d)
export const stone=(p,col,x,y,z,w,h=w,d=w)=>form(p,rock,col,x,y,z,w,h,d)
export const lump=(p,col,x,y,z,w,h=w,d=w)=>form(p,facet,col,x,y,z,w,h,d)
export const cube=(p,col,x,y,z,w,h,d)=>form(p,block,col,x,y,z,w,h,d)
export function drum(p,col,x,y,z,r,h,b=r,n=20) {
  return mesh(p,new T.CylinderGeometry(r,b,h,n),col,x,y,z)
}
export function hoop(p,col,x,y,z,r,width,n=34){
  return mesh(p,new T.TorusGeometry(r,width,8,n),col,x,y,z)
}
export function beam(p,col,a,b,w,w2=w,n=10){
  const start=v(...a),end=v(...b)
  const dir=end.clone().sub(start)
  const m=drum(p,col,0,0,0,w2,dir.length(),w,n)
  m.position.lerpVectors(start,end,.5)
  m.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize())
  return m
}
export function curve(p,col,points,r,segments=16,sides=7){
  const path=new T.CatmullRomCurve3(points.map(a=>a.isVector3?a:v(...a)))
  return mesh(p,new T.TubeGeometry(path,segments,r,sides,false),col)
}
export function surface(cols,rows,at){
  const pos=[],uv=[],faces=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const a=i/cols,b=j/rows,k=j*(cols+1)+i
    pos.push(...at(a,b,i,j))
    uv.push(a,b)
    if(i<cols&&j<rows)faces.push(k,k+1,k+cols+1,k+cols+1,k+1,k+cols+2)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}
export function canvasMap(w,h,draw){
  const cv=document.createElement('canvas')
  cv.width=w;cv.height=h
  draw(cv.getContext('2d'),w,h)
  const texture=new T.CanvasTexture(cv)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  return texture
}
export function decal(p,w,h,map,x,y,z){
  const image=new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false})
  const obj=mesh(p,new T.PlaneGeometry(w,h),image,x,y,z)
  obj.castShadow=false
  return obj
}

// Bake rigid subassemblies in their own local frame. Animated joints stay separate.
const bakedPaint=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x11151c,shininess:22})
export function bake(root,shadow=true){
  const shapes=[]
  let count=0,indices=0
  root.updateWorldMatrix(true,true)
  root.traverse(item=>{
    if(!item.isMesh||item.material.userData.keep||item.material.map||item.material.transparent||item.material.vertexColors||item.material.isMeshBasicMaterial)return
    const g=item.geometry
    count+=g.attributes.position.count
    indices+=g.index?.count??g.attributes.position.count
    shapes.push(item)
  })
  if(!count)return root
  const pos=new Float32Array(count*3),norm=new Float32Array(count*3),cols=new Float32Array(count*3)
  const ix=count>65535?new Uint32Array(indices):new Uint16Array(indices)
  const vec=v(),local=new T.Matrix4(),normal=new T.Matrix3()
  const inv=root.matrixWorld.clone().invert()
  let offset=0,k=0
  for(const m of shapes){
    const g=m.geometry,{position,normal:n}=g.attributes
    local.multiplyMatrices(inv,m.matrixWorld)
    normal.getNormalMatrix(local)
    for(let i=0;i<position.count;i++){
      const dest=(i+offset)*3
      vec.fromBufferAttribute(position,i).applyMatrix4(local).toArray(pos,dest)
      vec.fromBufferAttribute(n,i).applyNormalMatrix(normal).toArray(norm,dest)
      m.material.color.toArray(cols,dest)
    }
    const size=g.index?.count??position.count
    for(let i=0;i<size;i++)ix[k++]=offset+(g.index?g.index.getX(i):i)
    offset+=position.count
    m.removeFromParent()
    if(!shared.has(g))g.dispose()
  }
  const result=new T.BufferGeometry()
  for(const [name,array] of [['position',pos],['normal',norm],['color',cols]]){
    result.setAttribute(name,new T.BufferAttribute(array,3))
  }
  result.setIndex(new T.BufferAttribute(ix,1))
  const body=mesh(root,result,bakedPaint)
  body.castShadow=shadow
  return root
}
export function retire(root){
  root.removeFromParent()
  root.traverse(o=>{
    if(o.isInstancedMesh)o.dispose()
    if(o.geometry&&!o.isSprite&&!shared.has(o.geometry))o.geometry.dispose()
    const m=o.material
    if(m&&m!==bakedPaint&&![...palette.values()].includes(m)){
      if(m.map)m.map.dispose()
      m.dispose()
    }
  })
}
