import {T,v,group,mesh,orb,beam,surface,bake,rng,tau,sat} from './model-kit.js'
const {PI,sin,cos}=Math
// Silvery baitfish under the hull retreat from a strike. Silt floats in the
// current and the smaller bubbles accelerate as they pass the leader.
export function diveLife(world){
  const root=group(world)
  const r=rng(13904)
  const points=new Float32Array(2400*3)
  const random=new Float32Array(2400)
  for(let i=0;i<2400;i++){
    points[i*3]=r()
    points[i*3+1]=r()
    points[i*3+2]=r()
    random[i]=r()
  }
  const cloud=new T.BufferGeometry()
  cloud.setAttribute('position',new T.BufferAttribute(points,3))
  cloud.setAttribute('speed',new T.BufferAttribute(random,1))
  const uniforms={clock:{value:0},impact:{value:0},lure:{value:v()},shelf:{value:0}}
  const dust=new T.Points(cloud,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute float speed;
      uniform vec3 lure;
      uniform float clock,impact,shelf;
      varying float shine,ring;
      void main(){
        float h=fract(position.y+clock*(.013+.017*speed));
        vec3 place=vec3(20.*(position.x-.5),h*8.-5.,position.z*14.-10.);
        place.x+=.34*cos(clock*.43+speed*7.)+.21*sin(h*9.+speed);
        ring=step(.946,speed)*(1.-shelf);
        if(ring>.5){
          float age=fract(position.z+clock*speed*.631);
          place=lure+vec3((position.x-.5)*(.31+age*.54)+.095*sin(age*13.+speed*384.),
                         age*(2.3+1.67*impact)-.077+position.y*.23,(position.y-.5)*.925);
          place.x+=impact*position.x*1.43;
        }
        vec4 view=modelViewMatrix*vec4(place,1.);
        shine=smoothstep(.57,2.2,-view.z)*(.29+.15*sin(position.z*51.+clock))*(1.-.62*shelf);
        gl_Position=projectionMatrix*view;
        gl_PointSize=clamp((10.+54.*ring)*(1.-position.y*.71)/(-view.z),1.,13.);
      }`,
    fragmentShader:`
      varying float shine,ring;
      void main(){
        vec2 uv=gl_PointCoord-.5;
        float d=length(uv);
        float m=ring>.5?(.16+.75*smoothstep(.23,.42,d)+.23*(1.-uv.y))*(1.-smoothstep(.38,.5,d)):1.-smoothstep(.0,.5,d);
        gl_FragColor=vec4(.52,.91,1.,m*shine);
      }`
  }))
  dust.frustumCulled=false
  root.add(dust)
  const source=group(null)
  orb(source,0x87aabb,0,0,0,.116,.026,.019)
  orb(source,0x15334e,0,.014,0,.099,.017,.017)
  for(const s of [-1,1])beam(source,0x315d72,[.086,0,0],[.149,s*.045,0],.021,.003,4)
  bake(source,false)
  const count=146
  const shape=source.children[0]
  const school=new T.InstancedMesh(shape.geometry,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:58,specular:0x69b9b7}),count)
  school.frustumCulled=false
  root.add(school)
  const seeds=Array.from({length:count},()=>[r(),r(),r(),r()])
  const p=new T.Object3D()
  const backlight=new T.PointLight(0x25dcff,0,6)
  root.add(backlight)
  function move(t,lure,shock,onShelf,depth){
    root.visible=true
    school.visible=!onShelf
    uniforms.clock.value=t
    uniforms.impact.value=shock
    uniforms.shelf.value=onShelf?1:0
    uniforms.lure.value.copy(lure)
    backlight.position.copy(lure).add(v(-.6,.3,.92))
    backlight.intensity=onShelf?0:.31+depth*1.69+shock*1.46
    if(!onShelf){
      for(let j=0;j<count;j++){
        const [a,b,c,k]=seeds[j]
        const u=t*.31+a*2.57+(j%2)*PI
        const sign=j%2?1:-1
        const x=sin(u)*(5.64+.516*b)+c*1.5
        p.position.set(x+shock*sign*(2+3*a),-2.4+b*.74+.54*sin(u*2)+.374*k+shock*(k-.5)*1.38,-2.3-3.5*c+.6*cos(u))
        p.rotation.set(.02,cos(u)>0?PI+.18*sin(j+t*8):.24*sin(j+t*8),.31*cos(u*2)+.21*shock*sign)
        p.scale.setScalar(.49+.46*a)
        p.updateMatrix()
        school.setMatrixAt(j,p.matrix)
      }
      school.instanceMatrix.needsUpdate=true
    }
  }
  return {root,move}
}
