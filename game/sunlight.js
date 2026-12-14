import { T } from './model-kit.js'

// Reconstruct contact shadows, shallow-water light and haze from the actual depth buffer.
const vert=`
varying vec2 coords;
void main(){coords=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const film=`
uniform sampler2D pixels,depth;
uniform vec2 dx,lightScreen;
uniform float nearPlane,farPlane,t,submerged,golden,abyss;
uniform mat4 invProjection,eye;
varying vec2 coords;
float distanceOf(float z){return nearPlane*farPlane/(farPlane-(farPlane-nearPlane)*z);}
float distanceAt(vec2 p){return distanceOf(texture2D(depth,p).x);}
float gray(vec3 rgb){return dot(rgb,vec3(.2126,.7152,.0722));}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float beamField(vec2 p){
  float s=1.;
  float f=0.;
  for(int i=0;i<3;i++){
    p=mat2(.93,.37,-.37,.93)*p;
    f+=s*sin(p.x+t*.29+sin(p.y-t*.5))*cos(p.y*.43+sin(t*.5+p.x*.7));
    p*=2.1;
    s*=.53;
  }
  return f;
}
float caustic(vec2 v){
  vec2 p=v*3.;
  p+=vec2(.55*cos(p.y*1.7+t),.41*sin(p.x*1.73-t*.73));
  p+=sin(p.yx*2.3+t)*.27;
  float a=cos(p.x*2.16+p.y*.58+t*.41)+cos(p.y*2.07-p.x*.31+t*.19);
  float b=sin(p.x*.71-p.y*2.8+t*.45)+cos(p.y*.813+p.x*2.71-t*.48);
  return pow(max(0.,1.-.78*abs(a*b)),9.);
}
void main(){
  vec2 uv=coords;
  float z=texture2D(depth,uv).x;
  float d=distanceOf(z);
  vec4 view=invProjection*vec4(uv*2.-1.,z*2.-1.,1.);
  vec3 pos=(eye*vec4(view.xyz/view.w,1.)).xyz;
  vec3 col=texture2D(pixels,uv).rgb;
  float sun=distance((uv-lightScreen)*vec2(1.778,1.),vec2(0.));
  float rnd=hash(gl_FragCoord.xy);
  float obscured=0.,outline=0.;
  vec3 scatter=vec3(0.);
  vec3 soften=vec3(0.);
  float farFocus=smoothstep(14.,37.,d);
  float closeFocus=1.-smoothstep(1.5,4.2,d);
  float radius=mix(.54,1.684,farFocus+.72*closeFocus);
  float tol=max(.018,.006*d);
  for(int i=0;i<16;i++){
    float fi=float(i);
    float theta=fi*2.39996;
    vec2 axis=vec2(cos(theta),sin(theta));
    float s=.04+.06*fi;
    float delta=d-distanceAt(uv+axis*dx*(2.+s*13.)*min(1.6,10./d));
    obscured+=smoothstep(tol*.32,tol*3.6,delta)*(1.-smoothstep(tol*4.,tol*18.,delta));
    float change=distanceAt(uv+axis*dx*1.22)-d;
    outline+=smoothstep(tol*1.9,tol*5.,change);
    vec3 colorSample=texture2D(pixels,uv+axis*dx*radius*sqrt(s)).rgb;
    soften+=colorSample;
    vec3 b=texture2D(pixels,uv+axis*dx*(2.+s*s*18.)).rgb;
    scatter+=b*smoothstep(.47,.98,gray(b));
  }
  col=mix(col,soften/16.,.13+.85*max(farFocus,closeFocus));
  float shade=clamp(obscured*.066+outline*.067,0.,.69)*(1.-farFocus);
  col*=mix(vec3(1.),vec3(.22,.34,.47),shade);
  col+=scatter*vec3(1.,.86,.64)*.012;
  if(submerged>1.5){
    vec2 offset=uv-vec2(.285,.626);
    float wash=exp(-3.87*length(offset*vec2(1.23,.82)));
    float shaft=beamField(vec2((uv.x-.393)/(uv.y-1.41),uv.y*.12)*19.+.069*t);
    float shine=pow(max(.0,.49+.27*shaft),2.)*pow(uv.y,2.3);
    if(d>24.){
      col+=vec3(.014,.105,.121)*wash+vec3(.027,.134,.14)*shine;
    }else{
      col=col*1.19+vec3(.06,.21,.21)*caustic(pos.xz+pos.y*.25)*.224;
      col+=vec3(.022,.058,.066)*shine;
    }
  }else if(submerged>.5){
    vec2 above=uv-vec2(.691,1.37);
    float bands=beamField(vec2(above.x/above.y,above.y*.267)*24.+.11*t);
    float shafts=pow(max(.0,.46+.35*bands),2.);
    float water=1.-exp(-max(0.,d-1.47)*.068);
    vec3 tint=mix(vec3(.001,.009,.036),vec3(.012,.372,.492),pow(uv.y,1.81));
    tint*=1.-abyss*.912;
    col=mix(col,tint,water*.96);
    col+=vec3(.103,.49,.55)*shafts*pow(uv.y,1.57)*water*(1.-abyss*.651);
    col+=vec3(.41,.72,.81)*pow(uv.y,16.)*.641*(1.-abyss*.78);
    col+=vec3(.065,.134,.144)*caustic(pos.xz+pos.y*.42)*(1.-water)*(1.-abyss*.91);
    col+=vec3(.064,.259,.248)*exp(-8.*distance(uv,vec2(.71,1.03)))*(1.-abyss*.629);
    float vignette=length((uv-vec2(.48,.5))*vec2(1.37,1.));
    col*=1.-smoothstep(.26,.86,vignette)*(.31+.64*abyss);
    col*=mix(1.,.45,abyss*smoothstep(5.,10.,d));
  }else{
    col+=mix(vec3(.56,.82,1.),vec3(1.,.62,.21),golden)*exp(-10.*sun)*.127*smoothstep(6.,50.,d);
    col+=vec3(.024,.06,.04)*caustic(pos.xz)*smoothstep(-.19,.09,pos.y)*(1.-smoothstep(.15,.4,pos.y));
  }
  float lum=gray(col);
  col=mix(vec3(lum),col,1.163);
  col=max(vec3(0.),col*1.12-.017);
  col=mix(col,col*vec3(1.075,.973,.95),golden*.58);
  col=pow(col,vec3(1.04,1.01,.98));
  col=col*(1.-.168*dot(uv-.5,uv-.5)*2.);
  col+=vec3(.003,.007,.012)*(1.-clamp(lum*2.5,.0,1.));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(rnd-.5)/255.;
}`
export function filmPass(renderer){
  const w=1280,h=720
  const stage=new T.WebGLRenderTarget(w,h,{
    depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),
    samples:Math.min(renderer.capabilities.maxSamples,4)
  })
  const screen=new T.Scene()
  const flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const uniforms={
    pixels:{value:stage.texture},depth:{value:stage.depthTexture},dx:{value:new T.Vector2(1/w,1/h)},
    nearPlane:{value:.063},farPlane:{value:135},t:{value:0},submerged:{value:0},
    lightScreen:{value:new T.Vector2()},golden:{value:0},abyss:{value:0},
    invProjection:{value:new T.Matrix4()},eye:{value:new T.Matrix4()}
  }
  const shader=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:film,depthTest:false,depthWrite:false})
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),shader)
  plane.frustumCulled=false
  screen.add(plane)
  return function finish(scene,camera,clock,under,sun,gold,depth=0){
    renderer.setRenderTarget(stage)
    renderer.render(scene,camera)
    const point=sun.clone().multiplyScalar(90).add(camera.position).project(camera)
    uniforms.lightScreen.value.set((point.x+1)*.5,(point.y+1)*.5)
    uniforms.invProjection.value.copy(camera.projectionMatrixInverse)
    uniforms.eye.value.copy(camera.matrixWorld)
    uniforms.nearPlane.value=camera.near
    uniforms.farPlane.value=camera.far
    uniforms.submerged.value=under?(depth<0?2:1):0
    uniforms.golden.value=gold?1:0
    uniforms.abyss.value=depth
    uniforms.t.value=clock
    renderer.setRenderTarget(null)
    renderer.render(screen,flat)
  }
}
