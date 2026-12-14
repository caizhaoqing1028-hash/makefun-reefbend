// Rows 0..8 are three tide pools of three feeding depths. The last four
// inhabitants follow live tags. Storm hunters move between a pair of coasts.
// Each entry specifies anatomy, escape pattern, reference mass, dock value,
// first-run strength, false takes, skin, and a distinguishing external feature.
const grounds=[
  [
    ['Blue mackerel','runner','dart',1.6,14,.76,1,'steel','chevrons'],
    ['Great white','shark','breach',1150,227,1.32,2,'white','countershade'],
    ['Wolf eel','eel','dive',18,81,1.17,3,'flint','rosettes'],
    ['Atlantic herring','herring','dart',.65,12,.69,1,'moon','stripe'],
    ['Blue marlin','bill','sprint',142,156,1.35,2,'indigo','needle'],
    ['Monkfish','lamp','trap',37,94,1.17,2,'mud','rags'],
    ['Black bass','bass','weave',3.4,26,.94,2,'moss','bars'],
    ['Shortfin mako','shark','sprint',213,179,1.42,1,'indigo','mako'],
    ['Atlantic cod','cod','dive',15,60,1.16,2,'kelp','barbel'],
    ['Megalodon','shark','sprint',18263,611,1.48,2,'white','scars'],
    ['Dunkleosteus','armour','crush',1240,475,1.34,3,'bronze','guillotine'],
    ['The Bellmaw','maw','trap',31400,1320,1.56,3,'black','candles'],
    ['Skybreaker Kun','kun','tide',52000,1810,1.63,1,'indigo','clouds']
  ],
  [
    ['Flying fish','glider','leap',.81,18,.8,1,'aqua','wings'],
    ['Barracuda','pike','sprint',29,87,1.27,2,'steel','slashes'],
    ['Giant moray','eel','coil',34,116,1.26,3,'mud','rosettes'],
    ['Pilot fish','runner','dart',2.5,27,.85,2,'moon','bars'],
    ['Tiger shark','shark','roll',681,224,1.33,3,'flint','tiger'],
    ['Goliath grouper','grouper','crush',316,178,1.29,3,'moss','rosettes'],
    ['French grunt','bream','weave',1.8,23,.86,1,'lemon','rays'],
    ['Sailfish','bill','sprint',65,122,1.21,1,'indigo','sail'],
    ['Red snapper','snapper','dive',8.5,53,1.07,2,'rose','line'],
    ['Xiphactinus','fang','breach',730,435,1.38,2,'steel','spikes'],
    ['Helicoprion','whorl','roll',484,521,1.44,2,'rust','spiral'],
    ['Keel Kraken','squid','bind',14600,1390,1.48,3,'wine','suckers'],
    ['Dragon carp','carp','vault',1890,1730,1.54,2,'gold','antlers']
  ],
  [
    ['Arctic char','trout','leap',3.2,25,.85,2,'ember','freckles'],
    ['Porbeagle','shark','breach',165,131,1.23,1,'steel','keel'],
    ['Greenland shark','shark','crush',805,266,1.31,3,'flint','blind'],
    ['Capelin','herring','dart',.18,13,.67,1,'moss','fringe'],
    ['Chinook salmon','trout','sprint',22,83,1.23,2,'jade','hook'],
    ['Halibut','sole','dive',97,149,1.31,3,'mud','marble'],
    ['Pink salmon','trout','leap',2.4,24,.92,2,'rose','hump'],
    ['Spotted wolffish','wolf','coil',12,94,1.19,2,'slate','spots'],
    ['Icefish','cod','weave',1.9,66,1.02,3,'ice','sail'],
    ['Leedsichthys','baleen','tide',18900,780,1.47,2,'slate','rakers'],
    ['Edestus','saw','crush',282,478,1.42,3,'ice','shears'],
    ['Glacier wyrm','wyrm','coil',11400,1410,1.58,2,'ice','icicles'],
    ['Moon koi','carp','vault',932,1900,1.52,1,'moon','lunar']
  ],
  [
    ['Lookdown','disk','roll',1.72,27,.86,1,'moon','streamers'],
    ['Wahoo','runner','sprint',47,101,1.26,1,'indigo','slashes'],
    ['Stonefish','grouper','trap',2.59,68,1.07,3,'mud','thorns'],
    ['Squirrelfish','bream','dart',.7,32,.91,3,'ember','eyes'],
    ['Hammerhead','hammer','weave',349,188,1.34,2,'slate','hammer'],
    ['Lionfish','lion','trap',1.21,55,.97,2,'rust','spines'],
    ['Roosterfish','jack','breach',8.2,51,1.12,2,'steel','comb'],
    ['Giant trevally','jack','roll',39,107,1.25,2,'flint','keel'],
    ['Yellowfin tuna','tuna','sprint',171,158,1.37,1,'lemon','sickles'],
    ['Cladoselache','shark','dart',38,377,1.29,1,'jade','twin'],
    ['Stethacanthus','anvil','crush',9,439,1.32,2,'wine','anvil'],
    ['Rift hydra','hydra','weave',9300,1475,1.51,3,'moss','trident'],
    ['Thunder Makara','dragon','tide',4120,1660,1.56,2,'gold','trunk']
  ],
  [
    ['Red mullet','bream','dart',1.2,21,.75,2,'rose','chin'],
    ['Blackfin tuna','tuna','sprint',17,71,1.12,2,'flint','finlets'],
    ['Viperfish','fang','trap',.93,89,1.19,3,'black','needles'],
    ['Hogfish','snapper','weave',6.3,38,.98,1,'rose','crest'],
    ['Swordfish','bill','vault',256,212,1.37,1,'slate','blade'],
    ['Frilled shark','frill','coil',17,112,1.27,2,'mud','frills'],
    ['Ocean sunfish','disk','roll',1020,206,1.19,3,'slate','clavus'],
    ['Blue shark','shark','weave',99,157,1.25,2,'indigo','wings'],
    ['Gulper eel','gulper','trap',2.28,122,1.18,2,'violet','sack'],
    ['Mawsonia','lobe','roll',610,504,1.4,2,'flint','lobes'],
    ['Hybodus','shark','breach',47,386,1.3,1,'rust','spurs'],
    ['Choir of Eyes','orb','bind',8900,1440,1.49,3,'violet','eyes'],
    ['Halo sunfish','disk','tide',3500,1940,1.59,2,'gold','halo']
  ],
  [
    ['Little tunny','tuna','dart',6.1,37,.94,1,'steel','scribble'],
    ['Thresher shark','shark','vault',254,161,1.27,2,'steel','scythe'],
    ['Fangtooth','fang','trap',.62,92,1.09,3,'bronze','fangs'],
    ['Dolphinfish','dorado','breach',24,74,1.07,1,'lime','spots'],
    ['Silky shark','shark','weave',190,136,1.23,2,'bronze','sweep'],
    ['Anglerfish','lamp','trap',8.4,132,1.24,3,'black','bulb'],
    ['Amberjack','jack','leap',31,104,1.16,2,'gold','mask'],
    ['Oilfish','runner','roll',35,115,1.22,3,'flint','keel'],
    ['Black swallower','gulper','dive',1.9,123,1.16,3,'wine','sackbelly'],
    ['Cretoxyrhina','shark','sprint',3540,692,1.46,2,'moon','knives'],
    ['Titanichthys','armour','crush',1080,477,1.41,3,'flint','shields'],
    ['Iron Nautilus','shell','roll',6740,1470,1.51,2,'rust','shell'],
    ['Star manta','ray','vault',5340,1920,1.49,1,'violet','stars']
  ],
  [
    ['Needlefish','pike','dart',1.6,27,.85,1,'aqua','beak'],
    ['Tarpon','herring','leap',94,129,1.27,2,'moon','plume'],
    ['Sawfish','saw','roll',296,191,1.34,3,'mud','saw'],
    ['Threadfin','runner','weave',4.3,41,.91,1,'steel','threads'],
    ['Bull shark','shark','crush',286,193,1.36,2,'flint','blunt'],
    ['Stingray','ray','dive',54,115,1.23,2,'mud','whip'],
    ['Bonefish','runner','sprint',4.8,42,.96,2,'jade','bones'],
    ['Alligator gar','pike','trap',81,125,1.29,3,'moss','plates'],
    ['Atlantic sturgeon','sturgeon','dive',183,172,1.27,3,'bronze','scutes'],
    ['Onchopristis','saw','coil',1640,619,1.44,3,'moss','saw'],
    ['Bothriolepis','armour','dive',7.1,418,1.31,2,'mud','arms'],
    ['Mangrove widow','spider','bind',4600,1330,1.54,3,'bronze','legs'],
    ['Jade oranda','carp','vault',758,1777,1.48,2,'jade','veil']
  ],
  [
    ['Rainbow runner','runner','dart',4.16,33,.89,1,'lemon','rays'],
    ['Giant manta','ray','vault',1380,246,1.28,2,'indigo','horns'],
    ['Coelacanth','lobe','roll',67,197,1.31,3,'indigo','lobes'],
    ['Parrotfish','bass','weave',4.36,51,.99,2,'aqua','mosaic'],
    ['Black marlin','bill','sprint',391,221,1.37,1,'black','rigid'],
    ['Goblin shark','goblin','trap',173,195,1.32,3,'rose','rostrum'],
    ['Flame angelfish','disk','roll',.26,46,.92,1,'ember','bars'],
    ['Oceanic whitetip','shark','breach',149,154,1.26,2,'bronze','tips'],
    ['Oarfish','ribbon','coil',156,192,1.29,3,'moon','crown'],
    ['Ptychodus','shark','crush',4100,667,1.43,2,'slate','pavement'],
    ['Bonnerichthys','baleen','tide',2140,608,1.39,3,'rust','rakers'],
    ['Cinder Leviathan','demon','crush',40500,1680,1.62,2,'ember','obsidian'],
    ['Phoenix fin','glider','vault',2210,2110,1.56,1,'ember','firebirds']
  ]
]
const stormFish=[
  ['Bluefin tuna','tuna','sprint',341,221,1.37,1,'indigo','gold finlets'],
  ['Salmon shark','shark','breach',283,238,1.39,2,'flint','spots'],
  ['Lancetfish','fang','trap',9.3,217,1.33,3,'steel','sail'],
  ['Opah','disk','roll',94,246,1.31,2,'rose','dots']
]
const colors={
  steel:'102338 426383 e5eee4 061423',white:'071323 445667 d3dcd0 091e29',
  moon:'1c3e56 a4c9d2 fcf8de 445f78',flint:'10141e 494952 bcb8a6 151720',
  indigo:'031023 0d5083 bfe7ee 07c1ec',aqua:'062449 0bafa3 cdeced 137197',
  wine:'1f0c24 782544 f0a283 e65138',rust:'341821 a94020 ffc784 391014',
  bronze:'241718 806345 ddccae 3a2114',moss:'102220 566e49 ead4aa 212916',
  kelp:'1b2214 82763e f6dc98 352916',mud:'15191b 625444 bda27a 23171b',
  black:'010612 192035 453540 9f6445',violet:'100d1c 392456 b797cb c0569c',
  rose:'431028 cc5353 fde5ce 7f1b2d',ember:'2c0f15 bb2917 ffc656 f48621',
  lemon:'073452 81a599 fee67a ffc22c',gold:'581b0e e4831b fcf2be fcb638',
  ice:'082947 76c2e7 e6fafd 12668c',slate:'0d202c 456575 e4ebd1 151e29',
  jade:'032a39 0d8f7c c8eba3 e5af38',lime:'075546 7eb634 ffea55 173e64'
}
export const behaviour={
  dart:['Dash','Turns after each short dash',1.12,1.15,3.85],
  dive:['Dive','Drills toward the nearer reef',1.12,1.72,2.76],
  leap:['Leap','A steady, high run',1,1.6,2.4],
  breach:['Breach','The landing pulls hardest',1.26,1.87,2.57],
  sprint:['Sprint','Front-loaded rush, then a short repeat',1.24,1.66,2.37],
  weave:['Weave','Switches twice, then stays',1.06,1.57,2.36],
  roll:['Roll','Two pulses with a quiet gap',1.11,1.92,2.73],
  tide:['Breaker','Rising swell, long recovery',1.51,2.02,3.19],
  vault:['Vault','Reverses after every crest',1.15,1.51,2.38],
  trap:['Ambush','A slow start hides a late lunge',1.35,1.77,2.61],
  coil:['Coil','Successive rushes shorten the safe lane',1.27,1.64,2.68],
  crush:['Crush','Keeps driving toward the same wall',1.42,1.81,2.81],
  bind:['Bind','Arms slow your sweep on the second pulse',1.32,1.83,2.82]
}
const jawForms=new Set('shark wolf pike lamp fang gulper maw demon hammer whorl saw goblin anvil armour frill kun baleen'.split(' '))
export const kinds=['Coastal','Hunter','Deep water','Prehistoric','Sea monster','Mythic','Storm hunter']
function entry(data,site,slot){
  const [name,form,style,kg,price,power,taps,skin,trait]=data
  const tier=slot<9?slot%3:slot<11?3:slot-7
  const depth=slot<9?1+slot%3:slot===9||slot===12?2:3
  const [,cue,warn,burst,rest]=behaviour[style]
  const paint=colors[skin].split(' ').map(c=>'#'+c)
  const id=slot===13?104+site/2:site*13+slot
  const size=Math.log(kg+1)
  const width=1+Math.sin(id*37)*.077
  return {id,slot,site,name,form,trait,style,kg,price,rate:price/kg,power,taps,depth,paint,
    cue,warn,burst,rest:id===0?4.6:rest+.035*(id%4),tier,kind:kinds[tier],jaws:jawForms.has(form),
    bite:id===0?1.6:1.51-power*.36+(id%4)*.044,
    width,length:Math.round(100*(form==='eel'||form==='ribbon'?2.1:1)*Math.cbrt(kg/17)*width)/100,
    pace:.63+1.22/(1+size*.322)}
}
export const fishery=grounds.flatMap((rows,i)=>rows.map((data,j)=>entry(data,i,j)))
stormFish.forEach((data,i)=>fishery.push(entry(data,i*2,13)))
export const resident=(site,slot)=>fishery[slot===13?104+Math.floor(site/2):13*site+slot]
export const giantFor=site=>resident(site,9)
