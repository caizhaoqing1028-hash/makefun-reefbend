let audio
export function unlock() {
  if(!window.AudioContext)return
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
}
function note(start,end,length,type,volume,offset=0){
  const now=audio.currentTime+offset
  const osc=audio.createOscillator(),env=audio.createGain()
  osc.type=type
  osc.frequency.setValueAtTime(start,now)
  osc.frequency.exponentialRampToValueAtTime(end,now+length)
  env.gain.setValueAtTime(.0001,now)
  env.gain.exponentialRampToValueAtTime(volume,now+.008)
  env.gain.exponentialRampToValueAtTime(.0001,now+length)
  osc.connect(env).connect(audio.destination)
  osc.start(now);osc.stop(now+length)
}
export function cue(type,rig) {
  if(!audio)return
  switch(type){
    case 'rock':
      for(let i=0;i<5;i++)note(196-i*12,64,.13,'sawtooth',.035,i*.085)
      break
    case 'splash':
      for(let i=0;i<11;i++)note(rig.sound+i*57,54+i*31,.17,'triangle',.05,i*.014)
      break
    case 'tap':note(522,300,.11,'sine',.14);break
    case 'whip':note(180,1370,.34,'triangle',.07);break
    case 'hook':note(231,1106,.17,'sawtooth',.033);break
    case 'bite':note(600,1200,.24,'sine',.19);note(910,1790,.31,'sine',.13,.11);break
    case 'reel':note(970,210,.045,'triangle',.045);break
    case 'lose':note(410,92,.55,'triangle',.17);break
    default:
      for(const [i,f] of (type==='land'?[392,494,587,784,988]:[660,880]).entries())note(f,f,.42,'sine',.114,i*.086)
  }
}
