// Wind, surf, bubbles and the spool all start here. No recorded samples.
let audio,master,ambience,noise,sub,waterFilter
let lastMode='',lastSky=-1,lastMuted=false,thunder=-1,previousBeat=-1
const eps=.0001
function gain(n,target){
  const node=audio.createGain()
  node.gain.value=n
  node.connect(target)
  return node
}
function seconds(){return audio.currentTime}
function sineLFO(rate,depth,target){
  const wave=audio.createOscillator()
  wave.frequency.value=rate
  wave.connect(gain(depth,target))
  wave.start()
}
function wash(low,width,hz,volume,wobble,speed){
  const source=audio.createBufferSource()
  source.buffer=noise;source.loop=true
  const pass=audio.createBiquadFilter()
  pass.type=low?'lowpass':'bandpass'
  pass.Q.value=width
  pass.frequency.value=hz
  source.connect(pass)
  const amp=gain(volume,waterFilter)
  pass.connect(amp)
  sineLFO(speed,wobble,amp.gain)
  sineLFO(speed*.63,hz*.27,pass.frequency)
  source.start(0,hz%2.11)
  return amp
}
export function unlock(){
  if(!window.AudioContext)return
  try{
    if(!audio){
      audio=new AudioContext()
      const limiter=audio.createDynamicsCompressor()
      limiter.threshold.value=-17
      limiter.knee.value=11
      limiter.ratio.value=6.6
      limiter.attack.value=.004;limiter.release.value=.17
      limiter.connect(audio.destination)
      master=gain(0,limiter)
      ambience=gain(.7,master)
      sub=gain(.57,master)
      noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*4.6),audio.sampleRate)
      const samples=noise.getChannelData(0)
      let x=9723142
      for(let i=0;i<samples.length;i++){
        x=(Math.imul(1664525,x)+1013904223)>>>0
        samples[i]=x/2147483648-1
      }
      waterFilter=audio.createBiquadFilter()
      waterFilter.type='lowpass';waterFilter.frequency.value=6000
      waterFilter.connect(ambience)
      wash(true,1.7,115,.71,.196,.114)
      wash(false,.65,731,.172,.102,.164)
      wash(false,2.5,2218,.058,.031,.236)
      wash(false,4.39,336,.132,.042,.082)
      // A quiet bowed-glass chord wavers with the hull.
      for(const [i,hz] of [49,73.6,98.08,147.06].entries()){
        const osc=audio.createOscillator()
        osc.frequency.value=hz
        osc.type=i===0?'triangle':'sine'
        const out=gain(.017,sub)
        sineLFO(.043+i*.017,.013,out.gain)
        sineLFO(.071,hz*.0031,osc.frequency)
        osc.connect(out);osc.start()
      }
    }
    if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch{audio=null}
}
function note(start,end,length,type,volume,offset=0,attack=.008){
  const now=seconds()+offset
  const osc=audio.createOscillator(),env=gain(eps,master)
  osc.type=type
  osc.frequency.setValueAtTime(start,now)
  osc.frequency.exponentialRampToValueAtTime(end,now+length)
  env.gain.setValueAtTime(eps,now)
  env.gain.exponentialRampToValueAtTime(volume,now+attack)
  env.gain.exponentialRampToValueAtTime(eps,now+length)
  osc.connect(env)
  osc.start(now);osc.stop(now+length+.011)
}
function rush(from,to,duration,vol,offset=0,q=1.13){
  const time=seconds()+offset
  const source=audio.createBufferSource()
  const pass=audio.createBiquadFilter()
  const amp=gain(eps,master)
  source.buffer=noise
  source.loop=true
  pass.type='bandpass'
  pass.frequency.setValueAtTime(from,time)
  pass.frequency.exponentialRampToValueAtTime(to,time+duration)
  pass.Q.value=q
  amp.gain.setValueAtTime(eps,time)
  amp.gain.exponentialRampToValueAtTime(vol,time+.014)
  amp.gain.exponentialRampToValueAtTime(.34*vol,time+duration*.39)
  amp.gain.exponentialRampToValueAtTime(eps,time+duration)
  source.connect(pass).connect(amp)
  source.start(time,time%3)
  source.stop(time+duration+.054)
}
function thunderclap(delay){
  rush(351,39,2.23,.974,delay,.811)
  rush(150,42,3.82,.96,delay+.346,.79)
  rush(451,79,1.533,.514,delay+.716,1.843)
  note(65,25,2.43,'sine',.153,delay+.046,.071)
}
function drop(size=1){
  rush(263,67,.67*size,.46*size,0,.687)
  rush(1264,284,.884*size,.32*size,.062)
  rush(2480,2130,1.42*size,.114*size,.163)
  for(let i=0;i<10;i++){
    const pitch=(219+116*i)/size
    note(pitch,pitch*1.93,.061+i*.01,'sine',.054/(i*.18+1),.041+i*.035)
  }
}
export function cue(type,rig,g){
  if(!audio||g.paused||g.muted)return
  const monster=g.spot?.fish.tier>=3
  switch(type){
    case 'rock':
      rush(2741,811,.396,.28,0,2.76)
      for(let i=0;i<5;i++)note(172-i*13,58,.129,'sawtooth',.029,i*.081)
      break
    case 'splash':
      drop(g.mode==='wait'?160/rig.sound+.441:monster?1.431:1.086)
      if(g.mode==='fight'&&g.day.sky===2&&g.f.run%2===0)thunderclap(.852)
      break
    case 'tap':
      note(352,632,.108,'sine',.138);note(749,198,.062,'triangle',.061,.032)
      break
    case 'whip':
      rush(480,3010,.57,.164,0,2.11)
      note(193,61,.193,'triangle',.071,.043)
      break
    case 'hook':
      rush(2112,228,.342,.281)
      note(317,1667,.171,'sawtooth',.038)
      note(82,42,.554,'sine',.142)
      break
    case 'bite':
      rush(219,61,.49,.73)
      note(550,1101,.221,'sine',.176);note(922,1481,.272,'sine',.134,.089)
      if(monster)note(116,26,1.34,'triangle',.173,.06,.123)
      break
    case 'reel':{
      const hz=431+rig.sound+g.f.tension*11
      for(let j=0;j<3;j++){
        rush(2100+483*j,669,.037,.102,j*.038,3.217)
        note(hz,hz*.46,.042,'triangle',.035,j*.038)
      }
      break
    }
    case 'lose':
      rush(3189,125,.42,.163)
      note(410,79,.812,'triangle',.15);note(123,55,1.31,'sine',.11,.151);break
    case 'ride':
      rush(235,2407,.638,.241)
      for(let i=0;i<4;i++)note(330*1.19**i,332*1.19**i,.614,'sine',.114,.071*i)
      break
    case 'motor':
      rush(104,342,1.26,.74,0,1.807)
      rush(1035,136,1.47,.283,.189,1.37)
      note(68,141,.98,'sawtooth',.063,.029,.192)
      note(94,34,1.53,'triangle',.189,.11,.21)
      break
    case 'winch':
      note(197,54,.56,'triangle',.139,.027)
      for(let j=0;j<5;j++)rush(1172,322,.097,.238,.067*j,2.8)
      drop(.813)
      break
    default:
      for(const [i,f] of (type==='land'?[294,440,554,660,881]:type==='save'?[587,880,1174]:[660,880]).entries()){
        note(f,f*.999,1.014,'sine',.085,i*.093)
        note(f*2.017,f*1.997,.573,'sine',.026,i*.093+.014)
      }
  }
}
export function mixOcean(g){
  if(!audio)return
  const quiet=g.muted||g.paused
  const storm=g.day.sky===2
  if(lastMode!==g.mode||lastSky!==g.day.sky||lastMuted!==quiet){
    const under=g.mode==='wait'||g.mode==='strike'
    const active=['aim','charge','flight','fight','net','lift'].includes(g.mode)
    master.gain.setTargetAtTime(quiet?0:.664,seconds(),.028)
    ambience.gain.setTargetAtTime(active?(storm?.91:g.day.sky===1?.361:.551):under?.449:.174,seconds(),.23)
    sub.gain.setTargetAtTime(under&&g.spot?.giant?1.49:active?.572:1.04,seconds(),.162)
    waterFilter.frequency.setTargetAtTime(under?296:storm?7211:3269,seconds(),.101)
    lastMuted=quiet;lastMode=g.mode;lastSky=g.day.sky
    if(under&&g.mode==='wait'&&g.spot?.giant&&!quiet){
      note(94,31,2.81,'triangle',.196,.082,.475)
      rush(198,63,2.92,.866,.427,4.03)
    }
  }
  if(quiet)return
  const n=Math.floor(g.clock/9.6)
  if(storm&&n>thunder&&g.clock%9.6>.39&&['aim','charge','fight'].includes(g.mode)){
    thunder=n
    if(g.clock%9.6<.85)thunderclap(0)
  }
  if(g.mode==='fight'&&g.f.tension>75&&g.clock-previousBeat>.324){
    previousBeat=g.clock
    note(88,42,.181,'sine',.104)
    note(771+g.f.tension*4,662,.231,'triangle',.048,.064)
  }
}
