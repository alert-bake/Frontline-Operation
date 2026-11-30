
const store=(()=>{let m={};try{const t="__t";localStorage.setItem(t,t);localStorage.removeItem(t);return localStorage}catch(e){return{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}}}})();
let COLS=7,mode='base';const ROWS=12,START_SUPPLY=60,HQ_MAX=10,STRIKE_KILLS=14;
const MODES={base:{name:'Base Game',cols:7,desc:'The base game, endless, with ranks.',col:'#4fc3ff'},compact:{name:'Compact',cols:5,desc:'Base gameplay but with less rows.',col:'#7cf0a0'},dark:{name:'Darkness Overtaken',cols:7,desc:'Eternal Midnight fell, now we have to survive, stronger enemies, but better support.',col:'#8a4fd8'}};
const TYPES={
 rifle:{cost:20,hp:6,range:3.3,rate:.55,dmg:1},
 sand:{cost:10,hp:22},
 arty:{cost:50,hp:4,range:7,rate:2.2,dmg:3.2,splash:.95},
 mg:{cost:35,hp:7,range:2.4,rate:.13,dmg:.45},
 mine:{cost:15,hp:1},
 depot:{cost:30,hp:10},
 sniper:{cost:60,hp:4,range:9,rate:2.4,dmg:9},
 flame:{cost:45,hp:8,range:1.8,rate:.12,dmg:.5},
 tesla:{cost:70,hp:5,range:3.2,rate:1.3,dmg:2},
 cannon:{cost:40,hp:8,range:3.8,rate:.9,dmg:2.5},
 ion:{cost:75,hp:5,range:2.8,rate:.8,dmg:.8},
 mortar:{cost:55,hp:4,range:6,rate:1.8,dmg:2}
};
const UNLOCK={mg:0,arty:0,mine:0,air:0,depot:0,sniper:0,flame:0,tesla:0,cannon:0,mortar:0,ion:0};
const UP={rifle:[['Hollow Point','Armor Piercing','Marksman','Deadeye'],['Fast Bolt','Long Barrel','Rapid Fire','Hail of Lead']],mg:[['Heavy Rounds','AP Belt','Tracer Fire','Minigun'],['Cooled Barrel','Drum Mag','Overdrive','Storm']],arty:[['HE Shells','Heavy Shells','Cluster','Nuke Shell'],['Auto-loader','Spotter','Rocket Pods','Barrage']],sniper:[['Match Rounds','AP Rounds','Anti-Materiel','One Shot'],['Bolt Action','Scope','Drone Spotter','Ghost']],flame:[['Napalm','Thermite','Inferno','Dragon Breath'],['Pressure','Long Nozzle','Twin Jets','Hellstorm']],tesla:[['Voltage','Overcharge','Chain Surge','Thunder God'],['Capacitors','Coil Range','Fast Arc','Storm Lord']],cannon:[['Heavy Shot','Piercing Shell','Siege Round','Titan Shell'],['Quick Load','Extended Barrel','Double Barrel','Gatling Cannon']],ion:[['Ion Charge','Disruptor','Shield Breaker','Overload'],['Cryo Field','Wide Field','Stasis','Time Lock']],mortar:[['Frag Shells','Big Blast','Napalm Mortar','Bunker Buster'],['Quick Crank','Long Tube','Salvo','Rain of Fire']],sand:[['Reinforced','Steel Plate','Bunker','Fortress'],['Barbed Wire','Spikes','Razor Coil','Shredder']],depot:[['Stockpile','Black Market','War Bonds','Treasury'],['Medic Tent','Field Hospital','Repair Crew','Miracle Ward']]};
const PCT={rifle:[['Crit Rounds',{crit:.2}],['Twin Shot',{multi:1}],['Executioner',{exec:.25}],['Bounty Hunter',{bounty:5,crit:.3}]],mg:[['Suppress',{slow:.6}],['Wide Spray',{multi:1}],['Shock Rounds',{slow:1.2,dmg:1.2}],['Lockdown',{multi:2,slow:2}]],arty:[['Wide Blast',{sp:1.3}],['Stun Shells',{slow:1.5}],['Firestorm',{burn:.4,sp:1.5}],['Scorched Earth',{burn:.8,sp:1.8}]],sniper:[['Crosshair',{crit:.3}],['Long Scope',{rng:2}],['Headhunter',{exec:.35}],['Bounty Contract',{bounty:10,exec:.45}]],flame:[['Smolder',{burn:.5}],['Choking Smoke',{slow:.8}],['Fuel Tank',{rng:.8,burn:1}],['Wildfire',{burn:1.6,rate:1.4}]],tesla:[['Arc Split',{chain:2}],['Stun Coil',{slow:.7}],['Storm Cloud',{chain:4,rng:.8}],['Thor',{chain:6,slow:1.2,dmg:1.3}]],cannon:[['Hot Shot',{burn:.3}],['Concussion',{slow:1}],['Execution Shell',{exec:.2}],['Siege Master',{burn:.7,exec:.3,multi:1}]],ion:[['Weaken',{vuln:.15}],['Deep Weaken',{vuln:.3}],['Entropy',{vuln:.45,rng:.8}],['Void',{vuln:.7,bounty:2}]],mortar:[['Smoke Shells',{slow:.8}],['Incendiary',{burn:.4}],['Wide Barrage',{sp:1.5}],['Hellfire',{burn:1,sp:1.7,rate:1.3}]],sand:[['Mend',{reg:.4}],['Self Repair',{reg:1}],['Fortify',{reg:2}],['Phoenix Wall',{reg:4}]],depot:[['Interest',{int:.01}],['Compound',{int:.02}],['Venture Fund',{int:.035}],['Wall Street',{int:.05}]]};
const PCL={},E0={};for(const t in PCT){UP[t][2]=PCT[t].map(x=>x[0]);const acc={};PCL[t]=[E0];for(const x of PCT[t]){Object.assign(acc,x[1]);PCL[t].push(Object.assign({},acc));}}
const SXP={rifle:{A:[{pierce:1},{pierce:2}],B:[{burst:2},{burst:4,dmg:.8}]},mg:{A:[{pierce:1},{pierce:2}],B:[{burst:3,dmg:.8},{burst:6,dmg:.7}]},sniper:{A:[{pierce:3},{pierce:6}],B:[{rng:1},{free:.35}]},cannon:{A:[{pierce:1},{pierce:2}],B:[{burst:2,dmg:.8},{burst:4,dmg:.7}]},arty:{A:[{cluster:3},{cluster:5,sp:1.2}],B:[{salvo:2},{salvo:4}]},mortar:{A:[{burn:.3},{burn:.6}],B:[{salvo:2},{salvo:4}]},flame:{A:[{burn:.6},{burn:1.2}],B:[{push:.12},{push:.25}]},tesla:{A:[{chain:1},{chain:2}],B:[{slow:.6},{slow:1.2}]},ion:{A:[{vuln:.1},{vuln:.25}],B:[{slowb:3},{slowb:5}]},sand:{A:[{reg:.8},{reg:2}],B:[{thorns:5},{thorns:14}]},depot:{A:[{int:.005},{int:.012}],B:[{},{}]}};
const PTN={rifle:['Marksman','Full Auto','Bounty'],mg:['Armor Belt','Suppressor','Shock'],arty:['Cluster','Rocket Pods','Firestorm'],sniper:['Anti-Materiel','Ghost','Contract'],flame:['Napalm','Pressure Jets','Wildfire'],tesla:['Overload','Stun Coil','Storm'],cannon:['Siege','Gatling','Executioner'],ion:['Disruptor','Cryo Field','Entropy'],mortar:['Incendiary','Salvo','Hellfire'],sand:['Bunker','Spikes','Phoenix'],depot:['Treasury','Field Medic','Bank']};
const pcm={},pcmax=(o,s)=>{for(const k in s)o[k]=Math.max(o[k]||0,s[k]);};
function pcmk(u){const o={},t=u.t;for(const [p,n] of [['A',u.pa],['B',u.pb]]){const a=SXP[t]&&SXP[t][p];if(a&&n>=3){const f={};for(let i=0;i<n-2;i++)Object.assign(f,a[i]);pcmax(o,f);}}if(PCL[t])pcmax(o,PCL[t][u.pc|0]);return o;}
const pcx=u=>{if(!PCL[u.t])return E0;const k=u.t+u.pa+u.pb+(u.pc|0);return pcm[k]||(pcm[k]=pcmk(u));};
const pv=(u,i)=>[u.pa,u.pb,u.pc|0][i];
const lockd=(u,i)=>{const p=[u.pa,u.pb,u.pc|0];return p[i]>=4||(p[i]>=2&&p.some((v,j)=>j!==i&&v>2));};
const SB={on:false,want:false,lane:false,sel:'inf',inf:true,invhq:true,open:false};
const DT={rifle:'Reliable all-rounder.',sand:'Cheap wall. Stalls enemies; tanks crush it.',arty:'Long-range splash shells.',mg:'Short range, very fast fire.',mine:'One-shot blast when stepped on.',depot:'THE best tower in the game. Earns supply, heals neighbours.',sniper:'Huge damage, targets the toughest enemy in range.',flame:'Burns every enemy in short range.',tesla:'Lightning chains between enemies, ignores armor.',cannon:'Balanced mid-range gun. Full damage vs armor.',ion:'Pulses everything in range and slows it 50%. Ignores armor.',mortar:'Cheap long-range splash. Great vs clumps.',air:'Airstrike: clears a lane. Charges from kills.'};
const DE={inf:'Basic foot soldier.',scout:'Fast and fragile.',tank:'Slow, heavy, crushes walls.',armor:'Rifles/MG/Sniper deal 55% less. Use artillery, flame, tesla or AP upgrades.',sapper:'Suicides into a tower or wall.',officer:'Speeds up nearby allies.',boss:'Juggernaut every 5 waves.',swarm:'Tiny, fast, come in numbers. Flame and artillery shred them.',medic:'Heals nearby enemies. Kill first, sniper loves this.',shield:'Heavy shield: rifles/MG/Sniper deal 70% less.',brute:'Wave 12+: massive and brutal.',ghost:'Wave 6+: cloaked, first hit does half damage.',regen:'Wave 8+: heals over time. Burst it down.',commando:'Wave 9+: elite, tough, hits hard.',leaper:'Wave 10+: hops over the first tower it meets.',insul:'Wave 7+: rubber-coated. Tesla deals 80% less. Use Cannon, Artillery, Flame or Mines.'};
const NAMES={sniper:'SNIPER',flame:'FLAMETHROWER',tesla:'TESLA COIL',mg:'MACHINE GUN',arty:'ARTILLERY',mine:'MINEFIELD',air:'AIRSTRIKE',depot:'SUPPLY DEPOT',cannon:'CANNON',ion:'ION CANNON',mortar:'MORTAR'};
const MODS=['BLITZ','HUMAN WAVE','ARMORED COLUMN','NIGHT RAID','SWARM RUSH','MEDIC CORPS','GHOST SQUAD','ELITE FORCE','REGENERATION','LEAP ASSAULT','GROUNDED'];
const RANKS=['RECRUIT','PRIVATE','CORPORAL','SERGEANT','LIEUTENANT','CAPTAIN','MAJOR','COLONEL','GENERAL','MARSHAL'];
const UC={sniper:'#ffffff',flame:'#ff9b3d',tesla:'#d6b8ff',rifle:'#4fc3ff',mg:'#b38cff',arty:'#7cf0c0',depot:'#ffd85a',cannon:'#ffb347',ion:'#6df0ff',mortar:'#c9e87c'};
const ETYPES={
 inf:{hp:3,spd:.55,dps:1.2,reward:3,dmgHQ:1,r:.3},
 scout:{hp:2,spd:1.15,dps:.8,reward:3,dmgHQ:1,r:.26},
 tank:{hp:15,spd:.3,dps:4,reward:10,dmgHQ:3,r:.4},
 armor:{hp:10,spd:.38,dps:2.5,reward:8,dmgHQ:2,r:.38,arm:.45},
 sapper:{hp:2.5,spd:.9,dps:0,reward:5,dmgHQ:1,r:.28},
 officer:{hp:6,spd:.45,dps:1,reward:12,dmgHQ:2,r:.34},
 swarm:{hp:1,spd:.85,dps:.5,reward:1,dmgHQ:1,r:.2},
 medic:{hp:5,spd:.4,dps:.6,reward:9,dmgHQ:1,r:.3},
 shield:{hp:9,spd:.35,dps:2,reward:9,dmgHQ:2,r:.36,arm:.3},
 brute:{hp:35,spd:.25,dps:6,reward:20,dmgHQ:4,r:.45},
 ghost:{hp:6,spd:.6,dps:1.5,reward:8,dmgHQ:2,r:.3},
 regen:{hp:14,spd:.4,dps:2,reward:10,dmgHQ:2,r:.36},
 commando:{hp:22,spd:.42,dps:5,reward:16,dmgHQ:3,r:.4,arm:.6},
 leaper:{hp:4,spd:.55,dps:1.2,reward:7,dmgHQ:1,r:.28},insul:{hp:16,spd:.4,dps:2,reward:11,dmgHQ:2,r:.37,emr:.2},
 boss:{hp:90,spd:.16,dps:10,reward:60,dmgHQ:5,r:.5}
};
const PAL={bg:'#132219',bg2:'#18301f',line:'#2a4a33',contour:'#1f3b28',own:'rgba(60,170,255,.13)',ownLine:'#4fc3ff',foe:'rgba(255,70,50,.06)',friend:'#4fc3ff',hostile:'#ff4a3a',gold:'#ffd85a',fire:'#ff9b3d'};
const cv=document.createElement('canvas');document.body.prepend(cv);const ctx=cv.getContext('2d');
const bgc=document.createElement('canvas'),bctx=bgc.getContext('2d');
let W=0,H=0,DPR=1,CS=30,OX=0,OY=0,topY=60,botY=60;
const $=id=>document.getElementById(id);
let best=+(store.getItem('flc_best')||0);
const SET_DEF={pmax:120,vol:50,shake:1,pop:1,dpr:1.5,flash:1,scan:1,vig:1,hpbar:1};
const sets=Object.assign({},SET_DEF);try{Object.assign(sets,JSON.parse(store.getItem('flc_set')||'{}'));}catch(e){}
sets.pmax=Math.max(60,Math.min(240,+sets.pmax||120));
let S;
function reset(){
 COLS=MODES[mode].cols;SB.on=SB.want;resize();
 S={supply:START_SUPPLY,hq:HQ_MAX,wave:0,frontier:mode==='dark'?ROWS-6:ROWS-4,cells:[],enemies:[],shells:[],toSpawn:[],spawnT:0,breakT:2,sel:'rifle',strike:0,streak:0,lastKill:-9,time:0,over:0,kills:0,cur:{c:COLS>>1,r:ROWS-2},botT:1,mod:'',newBest:false};
 for(let r=0;r<ROWS;r++)S.cells.push(new Array(COLS).fill(null));
 fx.length=0;texts.length=0;shake=0;stop=0;flash=0;
 hideBanner();updUI();S.pick=null;drawUp();
}
const fx=[],texts=[];let shake=0,stop=0,flash=0;
function part(x,y,vx,vy,life,col,size,kind){if(fx.length>sets.pmax)fx.shift();fx.push({x,y,vx,vy,life,max:life,col,size,kind:kind||0});}
function boom(x,y,n,big){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=(Math.random()*.9+.2)*(big?4:2.4);part(x,y,Math.cos(a)*s,Math.sin(a)*s,.3+Math.random()*.4,i%3?PAL.fire:'#fff3b0',.06+Math.random()*.08);}
 for(let i=0;i<n/2;i++)part(x,y,(Math.random()-.5)*.8,-Math.random()*.6,.8+Math.random()*.6,'rgba(90,90,80,.5)',.15+Math.random()*.15,1);
 part(x,y,0,0,.25,'#fff',big?1.4:.7,2);}
function txt(x,y,s,col,sz){if(!sets.pop)return;texts.push({x,y,s,col,sz:sz||1,life:1});}
// audio
let AC=null,MG=null;
function initAudio(){if(AC){if(AC.state==='suspended')AC.resume();return;}try{AC=new (window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=GRP.isMuted()?0:sets.vol/100;MG.connect(AC.destination);}catch(e){AC=null;}}
function tone(f,d,type,v,slide){if(!AC||!running)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(v||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(MG);o.start(t);o.stop(t+d+.02);}
let NB=null;
function noise(d,v,lp){if(!AC||!running)return;if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type='lowpass';f.frequency.value=lp||1200;g.gain.setValueAtTime(v||.3,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(MG);s.start(t);s.stop(t+d+.02);}
// layout
const vgc=document.createElement('canvas');
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(sets.dpr,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';
 topY=$('probeT').getBoundingClientRect().top+64;botY=H-$('probeB').getBoundingClientRect().top+(document.body.classList.contains('pc')?70:Math.min(96,W*.17)+Math.min(62,W*.12)+Math.min(56,W*.11)+28);
 CS=Math.floor(Math.min(W*.95/COLS,(H-topY-botY)/ROWS));OX=Math.floor((W-CS*COLS)/2);OY=Math.floor(topY+((H-topY-botY)-CS*ROWS)/2);
 bgc.width=W*DPR;bgc.height=H*DPR;bctx.setTransform(DPR,0,0,DPR,0,0);bctx.fillStyle=PAL.bg;bctx.fillRect(0,0,W,H);
 bctx.strokeStyle=PAL.contour;bctx.lineWidth=1.2;
 for(let k=0;k<9;k++){const cx=Math.random()*W,cy=Math.random()*H;for(let j=1;j<7;j++){bctx.beginPath();for(let a=0;a<=6.3;a+=.2){const rr=j*22*(1+.25*Math.sin(a*3+k)+.15*Math.cos(a*5+j));const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*.8;a?bctx.lineTo(x,y):bctx.moveTo(x,y);}bctx.closePath();bctx.stroke();}}
 if(sets.scan){bctx.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<H;y+=3)bctx.fillRect(0,y,W,1);}
 vgc.width=Math.ceil(W/2);vgc.height=Math.ceil(H/2);const vx=vgc.getContext('2d'),g=vx.createRadialGradient(vgc.width/2,vgc.height/2,vgc.height*.3,vgc.width/2,vgc.height/2,vgc.height*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');vx.fillStyle=g;vx.fillRect(0,0,vgc.width,vgc.height);
}
const cx_=c=>OX+(c+.5)*CS,cy_=r=>OY+(r+.5)*CS;
// game
function unlocked(t){return (UNLOCK[t]||0)<=Math.max(best,S.wave);}
function startWave(){S.wave++;const w=S.wave;S.mod=w>=4&&Math.random()<.55?MODS[Math.floor(Math.random()*MODS.length)]:'';
 let n=4+w*2;if(S.mod==='HUMAN WAVE')n=Math.round(n*1.6);S.toSpawn=[];
 for(let i=0;i<n;i++){let t='inf';const q=Math.random();
  if(w>=2&&q<.25)t='scout';else if((w>=6&&q<.36)||(S.mod==='NIGHT RAID'&&q<.55))t='sapper';else if((w>=7&&q<.46)||(S.mod==='ARMORED COLUMN'&&q<.65))t='armor';else if(w>=9&&q<.52)t='officer';
  if(S.mod==='HUMAN WAVE'&&Math.random()<.5)t='inf';
  if(w>=4&&i%6===5)t='tank';if(w>=8&&Math.random()<.1)t='tank';
  if(w>=3&&Math.random()<.1)t='swarm';if(w>=5&&Math.random()<.08)t='medic';if(w>=7&&Math.random()<.1)t='shield';if(w>=12&&Math.random()<.08)t='brute';
  if(w>=6&&Math.random()<.08)t='ghost';if(w>=8&&Math.random()<.08)t='regen';if(w>=9&&Math.random()<.07)t='commando';if(w>=10&&Math.random()<.08)t='leaper';
  if(S.mod==='GHOST SQUAD'&&Math.random()<.5)t='ghost';if(S.mod==='ELITE FORCE'&&Math.random()<.3)t='commando';if(S.mod==='REGENERATION'&&Math.random()<.35)t='regen';if(S.mod==='LEAP ASSAULT'&&Math.random()<.5)t='leaper';if(w>=7&&Math.random()<.09)t='insul';if(S.mod==='GROUNDED'&&Math.random()<.5)t='insul';
  if(S.mod==='SWARM RUSH'&&Math.random()<.7)t='swarm';if(S.mod==='MEDIC CORPS'&&Math.random()<.2)t='medic';
  S.toSpawn.push(t);if(t==='swarm'&&i%2)S.toSpawn.push('swarm','swarm');}
 if(w%5===0)S.toSpawn.splice(Math.floor(n/2),0,'boss');
 S.spawnT=.5;banner('WAVE '+w+(w%5===0?'\n☠ JUGGERNAUT ☠':'')+(S.mod?'\n⚠ '+S.mod:''),1.9);tone(220,.4,'sawtooth',.12,1.5);updUI();}
function spawn(t,lc,ly){const d=ETYPES[t],sc=1+.13*(Math.max(S.wave,1)-1);S.enemies.push({t,c:lc!==undefined?lc:t==='boss'?COLS>>1:Math.floor(Math.random()*COLS),y:ly!==undefined?ly:-.7,hp:d.hp*sc*(mode==='dark'?2.5:1),max:d.hp*sc*(mode==='dark'?2.5:1),spd:d.spd*(1+.02*S.wave)*(S.mod==='BLITZ'?1.35:1)*(mode==='dark'?1.5:1),atk:0,hit:0,jx:(Math.random()-.5)*.18,cloak:t==='ghost'});}
function place(c,r){if(S.over)return;if(r<S.frontier||r>=ROWS||c<0||c>=COLS)return;const x=cx_(c),y=cy_(r);
 if(S.sel==='air'){if(!unlocked('air')||S.strike<1){deny(x,y,'CHARGING');return;}S.strike=0;airstrike(c);S.sel='rifle';updUI();return;}
 if(!unlocked(S.sel)){deny(x,y,'LOCKED');return;}
 const T=TYPES[S.sel],u=S.cells[r][c];
 if(u){S.pick={c,r};drawUp();tone(600,.05,'square',.06);return;}
 if(u){if(u.t!==S.sel||u.t==='mine'||u.lvl>=3||u.t==='sand'&&u.hp>=u.max){deny(x,y,u.lvl>=3?'MAX':'OCCUPIED');return;}
  const cost=u.t==='sand'?5:T.cost*u.lvl;if(S.supply<cost){deny(x,y,'NEED '+cost);return;}
  S.supply-=cost;if(u.t!=='sand')u.lvl++;u.max=T.hp*(1+.5*(u.lvl-1));u.hp=u.max;u.punch=1;txt(x,y-CS*.4,u.t==='sand'?'REPAIRED':'RANK '+u.lvl,PAL.gold);tone(520+u.lvl*120,.15,'triangle',.15,1.5);updUI();return;}
 if(S.supply<T.cost){deny(x,y,'NEED '+T.cost);return;}
 S.supply-=T.cost;S.pick=null;drawUp();S.cells[r][c]={t:S.sel,pa:0,pb:0,spent:T.cost,hp:T.hp,max:T.hp,cd:Math.random()*.3,punch:1,aim:-Math.PI/2};
 for(let i=0;i<8;i++)part(x,y+CS*.3,(Math.random()-.5)*2,-Math.random(),.4,'#9fc9a0',.05);
 tone(330,.08,'square',.12);tone(660,.1,'triangle',.1);updUI();}
function deny(x,y,s){txt(x,y-CS*.3,s,'#ff8f7a',.8);tone(140,.12,'square',.1);}
function airstrike(c){stop=.08;flash=.6;shake=14;banner('AIRSTRIKE',.9);tone(900,.6,'sawtooth',.1,.2);
 for(let r=-1;r<ROWS;r++)setTimeout(()=>{if(!S||S.over)return;const x=cx_(c),y=cy_(r);boom(x,y,14,true);shake=Math.max(shake,8);noise(.35,.35,700);
  for(const e of S.enemies)if(Math.abs(e.c-c)<=1&&Math.abs(e.y-r)<.8)hurt(e,e.c===c?20:9);},(r+1)*55);}
function hurt(e,d,u){if(e.hp<=0)return;const D=ETYPES[e.t];if(e.vuln)d*=1+e.vuln;if(u&&(u.pc||u.pa>2||u.pb>2)){const x=pcx(u);if(x.crit&&Math.random()<x.crit)d*=3;if(x.exec&&e.t!=='boss'&&e.hp<D.hp*x.exec)d=e.hp+1;if(x.slow)e.slow=Math.max(e.slow||0,x.slow);if(x.burn){e.burn=3;e.bd=d*x.burn;}if(x.vuln)e.vuln=x.vuln;if(x.bounty&&e.hp-d<=0)S.supply+=x.bounty;}if(e.cloak){e.cloak=false;d*=.5;}if(D.emr&&u&&u.t==='tesla')d*=D.emr;if(D.arm&&u&&(u.t==='rifle'||u.t==='mg'||u.t==='sniper')&&u.pa<2)d*=D.arm;e.hp-=d;e.hit=.12;if(e.hp<=0){const x=cx_(e.c),y=cy_(e.y);S.kills++;
 if(e.t==='boss'){stop=.18;shake=20;flash=.7;banner('JUGGERNAUT DOWN!\n+60',1.4);for(let i=0;i<4;i++)boom(x+(Math.random()-.5)*CS*2,y+(Math.random()-.5)*CS*2,16,true);}
 S.streak=S.time-S.lastKill<1.6?S.streak+1:1;S.lastKill=S.time;const rew=D.reward+Math.min(5,S.streak-1);S.supply+=rew;
 if(unlocked('air'))S.strike=Math.min(1,S.strike+1/STRIKE_KILLS);
 boom(x,y,e.t==='tank'?22:10,e.t==='tank');txt(x,y,'+'+rew,PAL.gold,S.streak>2?1.2:.9);
 if(S.streak>=3)txt(x,y-CS*.5,'x'+S.streak+' STREAK',PAL.fire,1.1);
 tone(400*Math.pow(1.07,Math.min(S.streak,20)),.12,'triangle',.14,1.6);noise(.18,.2,1800);
 if(e.t==='tank'){stop=.06;shake=Math.max(shake,8);}updUI();}}
function breach(e){const D=ETYPES[e.t];if(!(SB.on&&SB.invhq))S.hq-=D.dmgHQ;e.hp=0;shake=12;flash=.4;tone(110,.5,'sawtooth',.2,.5);noise(.4,.4,500);
 if(S.frontier<ROWS-2&&mode!=='dark'){for(let c=0;c<COLS;c++)if(S.cells[S.frontier][c]){boom(cx_(c),cy_(S.frontier),8);S.cells[S.frontier][c]=null;}S.frontier++;txt(W/2,cy_(S.frontier),'TERRITORY LOST','#ff6b5a',1.2);}
 if(S.hq<=0)gameOver();updUI();}
function gameOver(){S.hq=0;S.over=2.8;const prev=best;if(S.wave>best){best=S.wave;store.setItem('flc_best',best);S.newBest=true;}
 banner(S.newBest?'NEW BEST!\nREACHED WAVE '+S.wave:'FRONT COLLAPSED\nWAVE '+S.wave+' · BEST '+best+(best-S.wave<=2?'\nSO CLOSE — '+(best-S.wave+1)+' MORE':''),3);
 for(let i=0;i<6;i++)setTimeout(()=>{if(S)boom(Math.random()*W,OY+CS*ROWS*Math.random(),14,true)},i*120);
 if(!GRP.isDemo())GRP.fail();tone(S.newBest?523:200,.8,'triangle',.18,S.newBest?2:.4);}
function waveClear(){const gain=S.frontier>2&&mode!=='dark';if(gain)S.frontier--;const bonus=10+5*(ROWS-S.frontier);S.supply+=bonus;S.breakT=3.2;
 banner('WAVE '+S.wave+' HELD\n'+(gain?'FRONTIER ADVANCED · ':'')+'+'+bonus+' SUPPLY',2);flash=.25;
 [523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.25,'triangle',.14),i*110));
 if(S.wave>best&&!GRP.isDemo()){best=S.wave;store.setItem('flc_best',best);}updUI();}
let bannerT=0;function banner(s,t){const b=$('banner');b.textContent=s;b.classList.add('on');bannerT=t;}
function hideBanner(){$('banner').classList.remove('on');bannerT=0;}
let wikiOn=false;
function upCost(u,i){return Math.max(10,Math.round(TYPES[u.t].cost*.6*(pv(u,i)+1)));}
function drawUp(){const p=S.pick,el=$('upg'),u=p&&S.cells[p.r][p.c];if(!u){S.pick=null;el.style.display='none';return;}
 const U=UP[u.t];let h='<div class="ub" data-a="x">✕<br>'+u.t.toUpperCase()+'</div>';
 if(U)for(let i=0;i<3;i++){const k=pv(u,i),lk=lockd(u,i);h+='<div class="ub'+(lk||S.supply<upCost(u,i)?' off':'')+'" data-a="'+i+'"><b>'+'ABC'[i]+' '+'●'.repeat(k)+'○'.repeat(4-k)+'</b><br>'+(k>=4?'MAXED':lk?'LOCKED':U[i][k]+'<br>⛁'+upCost(u,i))+'</div>';}
 h+='<div class="ub" data-a="s">SELL<br>⛁'+Math.floor(u.spent*.6)+'</div>';el.innerHTML=h;el.style.display='flex';}
function buy(u,i){const k=pv(u,i);if(lockd(u,i)){deny(cx_(S.pick.c),cy_(S.pick.r),'LOCKED');return;}const cost=upCost(u,i);if(S.supply<cost){deny(cx_(S.pick.c),cy_(S.pick.r),'NEED '+cost);return;}
 S.supply-=cost;u.spent+=cost;if(i===2)u.pc=k+1;else if(i)u.pb++;else u.pa++;u.max=TYPES[u.t].hp*(1+(mode==='dark'&&u.t==='sand'?.5:.35)*(u.pa+u.pb+(u.pc|0)));u.hp=u.max;u.punch=1;
 txt(cx_(S.pick.c),cy_(S.pick.r)-CS*.4,UP[u.t][i][k],PAL.gold,.9);tone(450+(u.pa+u.pb)*110,.18,'triangle',.15,1.5);boom(cx_(S.pick.c),cy_(S.pick.r),6);drawUp();updUI();}
$('upg').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const b=e.target.closest('[data-a]'),p=S.pick,u=p&&S.cells[p.r][p.c];if(!b||!u)return;const a=b.dataset.a;
 if(a==='x'){S.pick=null;drawUp();}else if(a==='s'){S.supply+=Math.floor(u.spent*.6);S.cells[p.r][p.c]=null;boom(cx_(p.c),cy_(p.r),8);S.pick=null;drawUp();updUI();}else buy(u,+a);});
const GUIDE_HTML=(()=>{
 const modes=MODS.join(' · ');
 return `<h2>HOW A RUN WORKS</h2><p>Enemies march down the grid at your HQ (♥${HQ_MAX}). You start with ⛁${START_SUPPLY} supply and may only build on rows behind the <b>frontier</b>. Hold a wave and the frontier advances, giving you more room and bonus supply. A breach costs HQ health, and enemies that get through push the frontier back and wipe a row. Your rank rises with the wave you reach.</p>
<h2>FIRST MINUTE</h2><p>1. Drop 2-3 <b>Depots</b> in the rear rows.<br>2. Put a <b>Rifle</b> and a <b>Wall</b> at the front.<br>3. Bury a <b>Mine</b> or two just ahead of the wall.<br>4. Every wave, reinvest: Depots up to about 8, then real firepower.</p>
<h2>ECONOMY</h2><p>A Depot costs ⛁30, pays about ⛁2 every 3 seconds and heals adjacent towers. Each extra Depot trims <i>all</i> Depot income by 5% (floor 40%), so <b>6-8 is the sweet spot</b>. Past about 10 you are only buying healing. Path A upgrades raise income, Path B boosts healing. Kills pay a bounty, and chaining kills within 1.6 seconds adds up to +5 each, so watch the streak counter. Use the WAVE chip to call the next wave early and the ▶ chip to fast-forward.</p>
<h2>BUILD A LINE</h2><p><b>Rear:</b> Depots, Artillery, Mortar, Sniper. <b>Middle:</b> Rifle, Cannon, Tesla, Ion, Flame. <b>Front:</b> Sand walls and Mines. Flame and Ion want to sit right behind a wall so stalled enemies stay in range.</p>
<h2>UPGRADES</h2><p>Tap a built tower to see range, upgrade or sell. Path A is damage, Path B is rate and range. You may take <b>one</b> path past tier 2, so commit to a role. Tier 2 of the damage path gives armor piercing on bullet towers.</p>
<h2>COUNTERS</h2><table class="wk"><tr><th>Enemy</th><th>Use</th></tr><tr><td>Armor / Shield</td><td>Artillery, Cannon, Flame, Tesla (bullets deal 55% / 70% less)</td></tr><tr><td>Swarm</td><td>Flame, Artillery, Mortar</td></tr><tr><td>Medic / Officer</td><td>Sniper first</td></tr><tr><td>Tank / Brute</td><td>Mines, Artillery, Sniper, Airstrike</td></tr><tr><td>Sapper</td><td>Kill early or let a Wall soak it</td></tr><tr><td>Ghost</td><td>Ion or Flame (first hit does half)</td></tr><tr><td>Regen</td><td>Sniper or Cannon burst</td></tr><tr><td>Insulator</td><td>Cannon, Artillery, Flame, Mines (Tesla deals 80% less)</td></tr><tr><td>Commando</td><td>Artillery, Mortar, Tesla</td></tr><tr><td>Leaper</td><td>A second line behind the wall</td></tr></table>
<h2>AIRSTRIKE</h2><p>It charges from kills (${STRIKE_KILLS} per charge) and clears a whole lane. Save it for bosses, which arrive every 5 waves, or a lane that is about to break.</p>
<h2>MINES</h2><p>10 damage, ignores resistances, one use. Great against Tanks and Insulators. Leapers hop over them.</p>
<h2>WAVE MODIFIERS</h2><p>From wave 4 some waves roll a modifier: ${modes}. Check the banner and adapt your next purchase.</p>
<h2>COMMON MISTAKES</h2><p>• Spending everything on guns and skipping Depots.<br>• Over-building Depots past 10.<br>• Relying on Tesla alone once Insulators show up (wave 7+).<br>• Using the Airstrike on a lone infantry.<br>• Leaving no second line against Leapers (wave 10+).</p>`;})();
const wcap=s=>s[0].toUpperCase()+s.slice(1);
const ename=t=>t==='insul'?'Insulator':wcap(t);
const tname=t=>wcap((NAMES[t]||t).toLowerCase());
const TW={rifle:['Infantry, Scouts, Sappers','Armor, Shield','Cheap backbone of the front line. Take Path A to pierce armor.'],sand:['Infantry, Sappers (stalls them)','Tanks, Brutes (crush it)','Pair with Flame so stalled enemies burn. Put Mines in front.'],arty:['Swarms, clumps, Armor','Fast Scouts, Leapers','Long-range splash. Keep it in the rear and protect it with walls.'],mg:['Infantry, Scouts','Armor, Shield','Fires extremely fast but short range. Needs a wall in front.'],mine:['Tanks, Insulators, Brutes','Leapers (hop over it)','Ignores all resistances. Bury a row in front of your Sand.'],depot:['Your economy','Sappers, Tanks','Earns supply and heals neighbours. Build 6-8 in the rear rows first.'],sniper:['Medics, Officers, Bosses','Swarms, Scouts','Always targets the toughest enemy in range.'],flame:['Swarms, Ghosts, Infantry','Anything out of range','Burns everything close. Excellent behind Sand walls.'],tesla:['Armor, groups, Ghosts','Insulators (80% resisted)','Chain lightning ignores armor but loses power each jump.'],cannon:['Armor, Insulators, Regen','Swarms','Full damage versus armor; the balanced answer to most things.'],ion:['Everything (slows 50%)','Nothing in particular','Pulses and slows all in range. Stack it before Flame or Mortar.'],mortar:['Clumps, Swarms, Commandos','Fast Scouts','Cheap long-range splash. Great value in numbers.'],air:['Bosses, whole lanes','Nothing (needs charge)','Charges from kills. Save it for a boss or a crowded lane.']};
const EW={inf:['Rifle, MG','Basic filler wave.'],scout:['Anything; Flame, MG','Rushes the weak side before your guns warm up.'],tank:['Mines, Cannon, Artillery','Crushes walls, so do not rely on Sand alone.'],armor:['Artillery, Flame, Tesla, Cannon','Bullet towers deal 55% less damage.'],sapper:['Kill early; Sand soaks it','Explodes on the first tower or wall it touches.'],officer:['Sniper','Speeds up allies nearby. Remove it first.'],boss:['Airstrike, Sniper, everything','Appears every 5 waves. Save your Strike charge.'],swarm:['Flame, Artillery, Mortar','Tiny and fast but only 1 HP each.'],medic:['Sniper','Heals other enemies. Kill it before the group.'],shield:['Artillery, Flame, Tesla','Rifles, MG and Sniper deal 70% less.'],brute:['Mines, Artillery, Sniper, Strike','Huge health and damage. Needs layered defence.'],ghost:['Ion, Flame','Cloaked: the first hit only does half damage.'],regen:['Sniper, Cannon burst','Heals over time, so chip damage fails.'],commando:['Artillery, Mortar, Tesla','Elite and tough; resists bullets heavily.'],leaper:['A second line behind the wall','Hops over the first tower. Mines do not stop it.'],insul:['Cannon, Artillery, Flame, Mines','Rubber-coated: Tesla deals 80% less.']};
const ico={};
function icon(t,foe){const k=(foe?'e':'t')+t;if(ico[k])return ico[k];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle=foe?'#2a1210':'#18301f';g.fillRect(0,0,128,128);g.strokeStyle='rgba(255,255,255,.06)';g.lineWidth=1;g.beginPath();for(let i=32;i<128;i+=32){g.moveTo(i,0);g.lineTo(i,128);g.moveTo(0,i);g.lineTo(128,i);}g.stroke();
 g.translate(64,64);g.lineCap='round';g.lineWidth=4;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,40,40,9,0,0,6.28);g.fill();
 if(foe){const s=22+ETYPES[t].r*60;g.fillStyle='#3a0d0a';g.strokeStyle=PAL.hostile;g.shadowColor=PAL.hostile;g.shadowBlur=14;g.beginPath();g.moveTo(0,-s);g.lineTo(s,0);g.lineTo(0,s);g.lineTo(-s,0);g.closePath();g.fill();g.stroke();g.shadowBlur=0;g.beginPath();
  if(t==='inf'){g.moveTo(-s*.4,-s*.4);g.lineTo(s*.4,s*.4);g.moveTo(s*.4,-s*.4);g.lineTo(-s*.4,s*.4);}else if(t==='scout'){g.moveTo(-s*.45,s*.45);g.lineTo(s*.45,-s*.45);}else if(t==='armor'){g.rect(-s*.4,-s*.4,s*.8,s*.8);}else if(t==='sapper'){g.fillStyle='#ffdd55';g.arc(0,0,s*.3,0,6.28);g.fill();}else if(t==='officer'){g.moveTo(0,-s*.5);g.lineTo(s*.45,s*.35);g.lineTo(-s*.45,s*.35);g.closePath();}else if(t==='boss'){g.ellipse(0,0,s*.6,s*.35,0,0,6.28);g.moveTo(s*.8,0);g.arc(0,0,s*.8,0,6.28);g.stroke();g.fillStyle=PAL.hostile;g.fillRect(-3,-s*.9,6,s*.6);}else if(t==='swarm'){g.arc(0,0,s*.25,0,6.28);}else if(t==='medic'){g.moveTo(-s*.45,0);g.lineTo(s*.45,0);g.moveTo(0,-s*.45);g.lineTo(0,s*.45);}else if(t==='shield'){g.rect(-s*.55,-s*.2,s*1.1,s*.4);g.rect(-s*.3,-s*.5,s*.6,s);}else g.ellipse(0,0,s*.55,s*.3,0,0,6.28);
  g.stroke();const gl={brute:'B',ghost:'G',regen:'+',commando:'★',leaper:'↑',insul:'ϟ'}[t];if(gl){g.fillStyle='#ffb0a0';g.font='bold 30px Courier New';g.textAlign='center';g.textBaseline='middle';g.fillText(gl,0,2);}}
 else if(t==='mine'){g.fillStyle='#5a4a26';g.beginPath();g.arc(0,0,22,0,6.28);g.fill();g.strokeStyle='#a8935c';g.stroke();g.fillStyle='#ff4a3a';g.fillRect(-5,-5,10,10);}
 else if(t==='sand'){g.fillStyle='#a8935c';g.strokeStyle='#5d4f2c';for(const[x,y]of[[-26,10],[0,10],[26,10],[-13,-14],[13,-14]]){g.beginPath();g.ellipse(x,y,17,12,0,0,6.28);g.fill();g.stroke();}}
 else if(t==='air'){g.fillStyle='#4fc3ff';g.font='70px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('✈',0,0);}
 else{const w=88,h=60,x=0,y=0;g.fillStyle='#0d2a40';g.fillRect(-w/2,-h/2,w,h);g.strokeStyle=UC[t];g.strokeRect(-w/2,-h/2,w,h);g.beginPath();
  if(t==='rifle'){g.moveTo(-w/2,-h/2);g.lineTo(w/2,h/2);g.moveTo(w/2,-h/2);g.lineTo(-w/2,h/2);}else if(t==='mg'){g.moveTo(-w/2,-9);g.lineTo(w/2,-9);g.moveTo(-w/2,9);g.lineTo(w/2,9);}else if(t==='flame'){g.moveTo(-w/2,h/2);g.lineTo(0,-h/2);g.lineTo(w/2,h/2);}else if(t==='tesla'){g.moveTo(-22,-h/2);g.lineTo(15,0);g.lineTo(-15,0);g.lineTo(22,h/2);}else if(t==='sniper'){g.arc(0,0,18,0,6.28);g.moveTo(-w/2,0);g.lineTo(w/2,0);}else if(t==='depot'){g.fillStyle=PAL.gold;g.fillRect(-22,-5,44,10);g.fillRect(-5,-22,10,44);}else{g.fillStyle=UC[t];g.arc(0,0,13,0,6.28);g.fill();}
  g.stroke();if(t!=='depot'){g.strokeStyle='#e8fbff';g.lineWidth=6;g.beginPath();g.moveTo(0,0);g.lineTo(34,-34);g.stroke();}}
 return ico[k]=c.toDataURL();}
let wp='main',wq='';
const WL=(p,s)=>'<a data-p="'+p+'">'+s+'</a>';
const wimg=(t,foe,n)=>'<img src="'+icon(t,foe)+'"'+(n?'':' alt=""')+'>';
const row=(k,v)=>'<tr><th>'+k+'</th><td>'+v+'</td></tr>';
const firstWave=t=>{const m=/Wave (\d+)\+/.exec(DE[t]);return m?+m[1]:t==='boss'?5:1;};
const TLIST=Object.keys(DT),ELIST=Object.keys(DE);
const grid=(l,foe)=>'<div class="gr">'+l.map(t=>'<a data-p="'+(foe?'e:':'t:')+t+'">'+wimg(t,foe)+(foe?ename(t):tname(t))+'</a>').join('')+'</div>';
function statLine(t,p,n){const hp='+35% max HP per tier.';let s;if(p===0)s=t==='depot'?'+1 supply per payout (now +'+n+').':t==='sand'?'Wall durability only.':'+45% damage per tier (now +'+45*n+'%).'+(n===2&&['rifle','mg','sniper'].includes(t)?' Bullets stop being reduced by armor.':'')+(n===4?' Final tier gives an extra x1.5 damage.':'');else if(p===1)s=t==='depot'?'Heals neighbours +0.75 HP more per pulse (now +'+(.75*n).toFixed(2)+').':t==='sand'?'Wall durability only.':'+30% fire rate and +0.35 range per tier (now +'+30*n+'% / +'+(.35*n).toFixed(2)+').'+(t==='ion'?' Slow lasts +0.5s longer per tier.':'');else s='';return (s?s+' ':'')+hp;}
const FDS={crit:v=>Math.round(v*100)+'% chance to deal triple damage',multi:v=>'hits '+v+' extra enemy(ies) in range each shot',exec:v=>'instantly kills non-Juggernauts below '+Math.round(v*100)+'% HP',slow:v=>'slows hit enemies for '+v+'s',burn:v=>'ignites for 3s, burning '+Math.round(v*100)+'% of the hit damage every second',bounty:v=>'+⛁'+v+' per kill',sp:v=>'splash radius x'+v,rng:v=>'+'+v+' range',rate:v=>'fire rate x'+v,dmg:v=>'damage x'+v,chain:v=>'+'+v+' extra chain jumps',vuln:v=>'enemies take +'+Math.round(v*100)+'% damage from everything',reg:v=>'heals itself '+v+' HP/s',int:v=>'earns '+(v*100).toFixed(1)+'% of banked supply on each payout (max ⛁12)',pierce:v=>'shots pass through up to '+v+' more enemies in the lane (70% damage)',burst:v=>'fires '+v+'-round bursts (full auto)',salvo:v=>'launches '+v+' extra shells at random enemies (70% damage)',cluster:v=>'splits into '+v+' bomblets (45% damage) around the target',push:v=>'knocks enemies back '+v+' tiles per tick',thorns:v=>'deals '+v+' damage/s to adjacent enemies',free:v=>Math.round(v*100)+'% chance to reload instantly',slowb:v=>'slow lasts '+v+'s'};
function fdesc(f){return Object.keys(f).filter(k=>FDS[k]).map(k=>FDS[k](f[k])).join('; ');}
function pathTable(t,p){const T=TYPES[t],nm=PTN[t][p];let r='<div class="sh">Path '+'ABC'[p]+' — '+nm+'</div><table class="wk"><tr><th>Tier</th><th>Name</th><th>Cost</th><th>Effect</th></tr>';let prev={};for(let i=0;i<4;i++){let f={};if(p===2)f=PCT[t][i][1];else if(SXP[t]&&i>=2){f=Object.assign({},SXP[t][p?'B':'A'][i-2]);}
 const cost=Math.max(10,Math.round(T.cost*.6*(i+1)));let d=p===2?'Special: '+fdesc(f)+(i?' (replaces earlier values where higher).':'.'):statLine(t,p,i+1);if(p<2&&i>=2){const x=fdesc(f);if(x)d+=' <b>Special:</b> '+x+'.';}else if(p<2)d=d;if(p===2)d+=' '+statLine(t,2,i+1);r+='<tr><td>'+(i+1)+'</td><td>'+UP[t][p][i]+'</td><td>⛁'+cost+'</td><td>'+d+'</td></tr>';}return r+'</table>';}
function towerPage(t){const T=TYPES[t],tw=TW[t];let r='<table class="ib"><caption>'+tname(t)+'</caption><tr><td colspan="2">'+wimg(t,0)+'</td></tr>'+row('Type',t==='air'?'Ability':'Tower');
 if(t==='air')r+=row('Cost','Kill charge');else if(T){r+=row('Cost','⛁ '+T.cost)+row('Health',T.hp);if(T.range)r+=row('Range',T.range+' tiles')+row('Reload',T.rate+'s')+row('Damage',T.dmg)+row('DPS',(T.dmg/T.rate).toFixed(1));if(T.splash)r+=row('Splash',T.splash+' tiles');}
 if(t==='mine')r+=row('Damage','10 (one use)');r+='</table><div class="cr">'+WL('main','Main page')+' › '+WL('towers','Towers')+' › '+tname(t)+'</div><div class="wt">'+tname(t)+'</div><p><b>'+tname(t)+'</b> — '+DT[t]+'</p>';
 r+='<div class="sh">Strategy</div><p>'+tw[2]+'</p><p class="good">▲ Strong against: '+tw[0]+'</p><p class="bad">▼ Weak against: '+tw[1]+'</p>';
 if(UP[t])r+='<div class="sh">Upgrades</div><p>Each tower has three paths. You may take any path to tier 2, but only <b>one</b> path can go beyond tier 2. Costs are 60% of base price times the tier number. Every tier also adds +35% max HP.</p>'+[0,1,2].map(p=>pathTable(t,p)).join('');
 return r+'<div class="sh">See also</div><p>'+TLIST.filter(x=>x!==t).slice(0,4).map(x=>WL('t:'+x,tname(x))).join(' · ')+'</p>';}
function enemyPage(t){const D=ETYPES[t],ew=EW[t];let r='<table class="ib"><caption>'+ename(t)+'</caption><tr><td colspan="2">'+wimg(t,1)+'</td></tr>'+row('Type','Enemy')+row('Health',D.hp)+row('Speed',D.spd)+row('Damage/s',D.dps)+row('HQ damage',D.dmgHQ)+row('Bounty','⛁ '+D.reward)+row('First seen','Wave '+firstWave(t));
 if(D.arm)r+=row('Bullet damage',Math.round(D.arm*100)+'%');if(D.emr)r+=row('Tesla damage',Math.round(D.emr*100)+'%');
 r+='</table><div class="cr">'+WL('main','Main page')+' › '+WL('enemies','Enemies')+' › '+ename(t)+'</div><div class="wt">'+ename(t)+'</div><p><b>'+ename(t)+'</b> — '+DE[t]+'</p><div class="sh">Behaviour</div><p>'+ew[1]+'</p><div class="sh">Counters</div><p class="good">▲ Best answers: '+ew[0]+'</p>';
 return r+'<div class="sh">See also</div><p>'+ELIST.filter(x=>x!==t).slice(0,4).map(x=>WL('e:'+x,ename(x))).join(' · ')+'</p>';}
const WV=[['BLITZ','From wave 4','All enemies move 35% faster.',['scout','inf'],'Slow them with Ion and stack Flame or MG near the front so they die before reaching your line.'],['HUMAN WAVE','From wave 4','60% more units, half of them basic infantry.',['inf'],'Splash wins: Artillery, Mortar and Flame. Walls buy time.'],['ARMORED COLUMN','From wave 4','Up to 65% of the wave is Armor.',['armor'],'Bullets do 55% less. Use Cannon, Artillery, Flame and Tesla.'],['NIGHT RAID','From wave 4','Many Sappers that explode on your first tower.',['sapper'],'Kill them early or feed them cheap Sand walls in front.'],['SWARM RUSH','From wave 4','70% of the wave becomes Swarm, spawning in triples.',['swarm'],'Flame, Artillery and Mortar clear them. Snipers are wasted.'],['MEDIC CORPS','From wave 4','Many Medics healing the rest of the wave.',['medic','inf'],'Snipe the Medics first, then the group is easy.'],['GHOST SQUAD','From wave 4','Half the wave is cloaked Ghosts.',['ghost'],'The first hit does half damage. Ion and Flame strip the cloak fast.'],['ELITE FORCE','From wave 4','Commandos appear in 30% of spawns.',['commando'],'Artillery, Mortar and Tesla. Bullets are heavily resisted.'],['REGENERATION','From wave 4','Many Regen units that heal over time.',['regen'],'Burst damage: Sniper and Cannon. Chip damage fails.'],['LEAP ASSAULT','From wave 4','Half the wave are Leapers that hop your first tower.',['leaper'],'Build a second line behind the wall. Mines will not stop them.'],['GROUNDED','From wave 4','Half the wave are rubber-coated Insulators.',['insul'],'Tesla deals 80% less. Use Cannon, Artillery, Flame and Mines.']];
function wavePage(){let r='<div class="cr">'+WL('main','Main page')+' \u203a Waves</div><div class="wt">Waves</div><p>Waves are endless. Each one is bigger and tougher than the last: enemy health grows 13% per wave and speed 2%. Clearing a wave advances the frontier and pays bonus supply.</p>';
 r+='<div class="sh">Standard waves</div><p>Wave size is 4 + 2 per wave number. New enemy types join as you climb:</p><table class="wk"><tr><th></th><th>Enemy</th><th>Appears</th></tr>'+ELIST.slice().sort((a,b)=>firstWave(a)-firstWave(b)).map(t=>'<tr><td>'+wimg(t,1)+'</td><td>'+WL('e:'+t,ename(t))+'</td><td>Wave '+firstWave(t)+'+</td></tr>').join('')+'</table>';
 r+='<div class="sh">Juggernaut waves</div><p>Every 5th wave adds a <b>Boss</b> to the middle of the queue. Save your Airstrike for it. Boss waves can also roll a modifier.</p>';
 r+='<div class="sh">Wave modifiers</div><p>From wave 4, about 55% of waves roll one modifier, shown in the banner and the top bar.</p>';
 for(const m of WV)r+='<table class="wk"><tr><th colspan="2">'+m[0]+' <small style="color:#9cc3a0">\u00b7 '+m[1]+'</small></th></tr><tr><td style="width:96px">'+m[3].map(t=>'<img style="display:inline-block;width:40px;height:40px" src="'+icon(t,1)+'">').join('')+'</td><td><b>Effect:</b> '+m[2]+'<br><b class="good">Counter:</b> '+m[4]+'</td></tr></table>';
 return r;}
function modesList(){return '<div class="cr">'+WL('main','Main page')+' \u203a Modes</div><div class="wt">Game modes</div><p>Pick a mode from the Play menu. Tap a mode to read its entry.</p>'+Object.keys(MODES).map(k=>{const m=MODES[k];return '<a data-p="m:'+k+'" style="display:block;text-decoration:none;margin:10px 0;padding:14px;border:2px solid '+m.col+';border-radius:8px;background:'+m.col+'22"><b style="color:'+m.col+';font-size:1.3em;letter-spacing:2px">'+m.name.toUpperCase()+'</b><br><span style="color:#d8e8d4">'+m.desc+'</span><br><small style="color:#ffd85a">'+m.cols+' lanes \u00b7 read entry \u203a</small></a>';}).join('')+'<a data-p="sandbox" style="display:block;text-decoration:none;margin:10px 0;padding:14px;border:2px solid #ffd85a;border-radius:8px;background:#ffd85a22"><b style="color:#ffd85a;font-size:1.3em;letter-spacing:2px">SANDBOX</b><br><span style="color:#d8e8d4">A toggle that works with any mode. Spawn enemies, set money and HQ.</span><br><small style="color:#ffd85a">toggle \u00b7 read entry \u203a</small></a>';}
function modePage(k){const m=MODES[k];const info={base:['The full battlefield: seven lanes wide, twelve rows deep. Plenty of room for wide Depot banks, layered defence and second lines. The reference experience that every other mode is balanced against.','Wide lines let you spread Depots, walls and splash towers. Flank coverage matters: enemies can spawn in any of the seven lanes.','Players learning the game, economy builders and rank chasers.'],compact:['The same rules, enemies, waves and ranks on a narrower grid: five lanes instead of seven. Everything is closer together, so enemies are concentrated and every tile matters.','Splash towers (Artillery, Mortar, Flame) get much stronger because enemies clump. Space is tight, so fewer Depots fit: favour quality over quantity. Bosses and Leapers have less room to be dodged.','Veterans wanting a tighter, faster challenge and bigger tiles on small screens.'],dark:['Eternal Midnight has fallen. You begin with six rows of land and the frontier never moves: breaches cost HQ health only, and clearing a wave does not advance it. The first three rows of enemy territory are swallowed by darkness, so enemies are invisible until they reach row four.','Enemies have 2.5x health and move 1.5x faster. In return, Depots earn and heal 1.5x as much, and Sandbag walls gain +50% max HP per upgrade tier instead of +35%. Build a deep economy, use Ion slows and long-range splash (Artillery, Mortar) to hit enemies you cannot see yet, and keep Mines and walls at the front.','Experienced players who want a tense, high-health survival challenge.']}[k];
 return '<table class="ib" style="border-color:'+m.col+'"><caption style="background:'+m.col+'">'+m.name+'</caption>'+row('Lanes',m.cols)+row('Rows',ROWS)+row('Tiles',m.cols*ROWS)+row('Waves','Endless')+row('Ranks','Yes')+'</table><div class="cr">'+WL('main','Main page')+' \u203a '+WL('modes','Modes')+' \u203a '+m.name+'</div><div class="wt">'+m.name+'</div><p><b>'+m.name+'</b> \u2014 '+m.desc+'</p><div class="sh">Overview</div><p>'+info[0]+'</p><div class="sh">Strategy</div><p>'+info[1]+'</p><div class="sh">Recommended for</div><p>'+info[2]+'</p><div class="sh">See also</div><p>'+Object.keys(MODES).filter(x=>x!==k).map(x=>WL('m:'+x,MODES[x].name)).join(' \u00b7 ')+' \u00b7 '+WL('guides','Strategy guides')+'</p>';}
function wikiBody(){
 if(wq){const q=wq.toLowerCase(),hits=[];for(const t of TLIST)if((tname(t)+DT[t]).toLowerCase().includes(q))hits.push(['t:'+t,tname(t),DT[t],wimg(t,0)]);for(const t of ELIST)if((ename(t)+DE[t]).toLowerCase().includes(q))hits.push(['e:'+t,ename(t),DE[t],wimg(t,1)]);
  return '<div class="wt">Search results</div>'+(hits.length?'<table class="wk">'+hits.map(h=>'<tr><td style="width:40px">'+h[3]+'</td><td>'+WL(h[0],h[1])+'<br><small>'+h[2]+'</small></td></tr>').join('')+'</table>':'<p>No pages match "'+wq.replace(/[<&]/g,'')+'".</p>');}
 if(wp[1]===':'){const id=wp.slice(2);return wp[0]==='t'?towerPage(id):wp[0]==='m'?modePage(id):enemyPage(id);}
 if(wp==='modes')return modesList();
 if(wp==='sandbox')return '<table class="ib" style="border-color:#ffd85a"><caption style="background:#ffd85a;color:#000">Sandbox</caption>'+row('Type','Toggle')+row('Works with','Any mode')+row('Waves','Paused')+row('Money','Infinite (default)')+row('HQ','Infinite (default)')+'</table><div class="cr">'+WL('main','Main page')+' \u203a '+WL('modes','Modes')+' \u203a Sandbox</div><div class="wt">Sandbox</div><p><b>Sandbox</b> \u2014 a testing toggle in the Play menu. Switch it on, then choose Base Game, Compact or Darkness Overtaken to start a run with the sandbox panel.</p><div class="sh">Spawning</div><p>A row of buttons spawns any enemy, including the Juggernaut. With <b>Pick lane</b> OFF the enemy appears in a random lane. With it ON, select an enemy and tap the enemy territory of a lane to place it there.</p><div class="sh">Resources</div><p>Set money and HQ health with the SET buttons. Infinite money and Infinite HQ are ON by default; setting a value turns the matching toggle off. Clear enemies removes everything on the field.</p><div class="sh">Notes</div><p>Waves do not start while the sandbox is active. Perfect for testing upgrade paths, counters and mode rules such as Darkness Overtaken.</p><div class="sh">See also</div><p>'+WL('modes','All modes')+' \u00b7 '+WL('enemies','Enemies')+'</p>';
 if(wp==='towers')return '<div class="cr">'+WL('main','Main page')+' › Towers</div><div class="wt">Towers</div><p>Every defensive structure you can build on your side of the frontier.</p><table class="wk"><tr><th></th><th>Name</th><th>Cost</th><th>Role</th></tr>'+TLIST.map(t=>'<tr><td>'+wimg(t,0)+'</td><td>'+WL('t:'+t,tname(t))+'</td><td>'+(TYPES[t]?'⛁'+TYPES[t].cost:'—')+'</td><td><small>'+DT[t]+'</small></td></tr>').join('')+'</table>';
 if(wp==='enemies')return '<div class="cr">'+WL('main','Main page')+' › Enemies</div><div class="wt">Enemies</div><p>Hostile units marching down the grid toward your HQ.</p><table class="wk"><tr><th></th><th>Name</th><th>HP</th><th>Speed</th><th>Wave</th></tr>'+ELIST.map(t=>'<tr><td>'+wimg(t,1)+'</td><td>'+WL('e:'+t,ename(t))+'</td><td>'+ETYPES[t].hp+'</td><td>'+ETYPES[t].spd+'</td><td>'+firstWave(t)+'+</td></tr>').join('')+'</table>';
 if(wp==='updates')return '<div class="cr">'+WL('main','Main page')+' \u203a Update log</div><div class="wt">Update log</div><div class="sh">V1.6.0 \u2014 Current</div><p><small>Darkness Overtaken, more settings and a performance pass.</small></p><p><b class="good">Added</b></p><ul><li>New mode Darkness Overtaken (dark purple): six starting rows, the frontier never moves, and the first 3 enemy rows are hidden by darkness. Enemies have 2.5x health and 1.5x speed; Depots earn and heal 1.5x; Sandbag walls gain +50% HP per tier (instead of +35%).</li><li>Wiki entries for Darkness Overtaken and Sandbox.</li><li>New settings: hit and strike flash, enemy health bars, scanlines, screen vignette.</li></ul><p><b style="color:#ffd85a">Changed</b></p><ul><li>Officer aura check now skips work when no Officer is alive.</li><li>Scanlines, vignette and flashes can be switched off to save fill cost on weak phones.</li></ul><div class="sh">V1.5.0 \u2014 Previous</div><p><small>Unique paths and full upgrade documentation.</small></p><p><b class="good">Added</b></p><ul><li>Every tower path now plays differently at tier 3 and 4: Rifle Full Auto (burst fire), Rifle/MG/Sniper/Cannon piercing rounds, Artillery cluster bomblets and rocket-pod salvos, Mortar salvos and incendiary shells, Flame pressure jets (knockback) and napalm, Ion freeze fields and disruptor weakening, Tesla stun coil, Sandbag spikes (contact damage) and bunker regen, Depot interest, Sniper Ghost (free reloads).</li><li>Named paths per tower (for example Marksman, Full Auto, Bounty) in the wiki.</li><li>Tower wiki pages now document every upgrade: cost, exact stat gains and special effect.</li></ul><p><b class="good">Changed</b></p><ul><li>Any tier 3+ upgrade now triggers on-hit specials, not only path C.</li></ul><div class="sh">V1.4.0 \u2014 Previous</div><p><small>Path C for every tower and Sandbox.</small></p><p><b class="good">Added</b></p><ul><li>Path C on all 11 upgradable towers: crits, executes, bounties, burn, stun, slow, weaken, interest, wall regen and wider blasts. Only one path may pass tier 2.</li><li>Sandbox toggle in the Play menu, works with any mode: spawn any enemy or Juggernaut, optional lane picking, set money and HQ, infinite money and HQ (on by default), clear enemies. Waves are paused.</li></ul><p><b style="color:#ffd85a">Changed</b></p><ul><li>Upgrade bar has three paths. New key: R buys Path C.</li></ul><hr><div class="sh">V1.3.0 \u2014 Previous</div><p><small>Compact mode and Modes wiki.</small></p><p><b class="good">Added</b></p><ul><li>Compact mode: base gameplay on 5 lanes instead of 7, with bigger tiles.</li><li>Mode select menu: Base Game (blue) and Compact (green) cards.</li><li>Modes wiki tab with a button per mode that opens its own entry page.</li></ul><p><b style="color:#ffd85a">Changed</b></p><ul><li>Main menu shows a single Resume button during a run, with New Run opening the mode list.</li><li>Starting a new run while one is active needs a second tap to confirm.</li></ul><div class="sh">V1.2.0 \u2014 Previous</div><p><small>Run resume and the Waves wiki section.</small></p><p><b class="good">Added</b></p><ul><li>Waves wiki tab: scaling rules, when each enemy appears, Juggernaut waves and all 11 modifiers with icons, effects and counters.</li><li>Resume button on the main menu when a run is in progress. The game is paused while you are in the menu.</li><li>Start New Run button in the Play menu, shown only while a run exists.</li></ul><p><b class="bad">Fixed</b></p><ul><li>Tapping Base Game during a run no longer resets it; it returns you to your run.</li></ul><div class="sh">V1.1.0 \u2014 Previous</div><p><small>Main menu, settings and a full strategy rewrite.</small></p><p><b class="good">Added</b></p><ul><li>Main menu with Play, Settings and Wiki buttons. The game now opens on the menu.</li><li>Play menu with the Base Game mode (blue card): endless, with ranks. Shows your best wave.</li><li>Settings: particle max (60 to 240), SFX volume, screen shake on/off, popups on/off and graphics quality (low, medium, high).</li><li>Settings are saved and restored the next time you play.</li><li>Menu chip in the top bar to return to the main menu mid-run.</li></ul><p><b style="color:#ffd85a">Changed</b></p><ul><li>Strategy guides fully rewritten: first-minute build order, economy numbers, build line layout, upgrade rules, counters table, airstrike and mine advice, common mistakes.</li><li>Guide numbers (HQ health, starting supply, strike charge) are read from live game data.</li><li>Wiki chip in the top bar shortened to a single question mark to make room.</li><li>Effect particle cap and pixel density now follow your settings.</li></ul><p><b class="bad">Removed / Fixed</b></p><ul><li>Removed the outdated 14-Depot opening and Tesla wall advice. Depot income has diminishing returns, so 6 to 8 is best.</li><li>Removed the old Depot-is-everything guide text.</li></ul><div class="sh">V1.0.0 \u2014 Initial release</div><p><small>Baseline release with the wiki overhaul and performance pass.</small></p><p><b class="good">Added</b></p><ul><li>Full wiki: Main page, Towers, Enemies, Guides and this Update log.</li><li>Individual page for every tower and enemy with an infobox (stats, cost, first wave), strategy notes, strengths and weaknesses.</li><li>Generated images for every tower and enemy, shown in tables, grids and infoboxes.</li><li>Upgrade tables on tower pages with Path A and Path B per tier.</li><li>Live search across tower and enemy names and descriptions.</li><li>Clickable cross-links, breadcrumbs and See also lists.</li></ul><p><b style="color:#ffd85a">Changed</b></p><ul><li>Wiki restyled from a single info page into a navigable encyclopedia with a tab bar.</li><li>Stats on wiki pages are read from live game data, so they always match the game.</li><li>Render resolution capped at 1.5x pixel density (was 2x), cutting fill cost on high-density phones.</li><li>Effect particle cap lowered from 240 to 120.</li><li>Vignette is now pre-rendered once at half resolution and stretched, instead of rebuilding a gradient every frame.</li></ul><p><b class="bad">Removed / Fixed</b></p><ul><li>Removed per-frame glow shadow blur on enemies and lines, the largest cause of lag.</li><li>Fixed keyboard shortcuts firing while typing in the wiki search box.</li><li>Fixed the old wiki close button being tied to a one-time listener.</li></ul><div class="sh">Next</div><p>New entries will be listed here above V1.0.0 with each update.</p>';
 if(wp==='waves')return wavePage();
 if(wp==='guides')return '<div class="cr">'+WL('main','Main page')+' › Guides</div><div class="wt">Strategy guides</div>'+GUIDE_HTML;
 return '<div class="wt">Welcome to the Frontline Wiki</div><p>The free field manual for the war on the grid. Hold the frontier, protect your HQ, and learn every <b>'+TLIST.length+' towers</b> and <b>'+ELIST.length+' enemy types</b>.</p><p>New? Read '+WL('t:depot','Supply Depot')+' first, then the '+WL('guides','strategy guides')+'.</p><div class="sh">Towers</div>'+grid(TLIST,0)+'<div class="sh">Enemies</div>'+grid(ELIST,1)+'<div class="sh">Wave modifiers</div><p>From wave 4: '+MODS.join(' · ')+'. See '+WL('waves','Waves')+' for details.</p><div class="sh">Ranks</div><p>'+RANKS.join(' › ')+'</p>';}
function wikiFill(){const w=$('wiki');$('wb').innerHTML=wikiBody();const s=wq?'':wp[1]===':'?({t:'towers',m:'modes'}[wp[0]]||'enemies'):wp;w.querySelectorAll('.wn a').forEach(a=>a.classList.toggle('on',a.dataset.p===s));w.scrollTop=0;}
function openWiki(on,p){wikiOn=on;const w=$('wiki');w.style.display=on?'block':'none';if(!on){if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();return;}if(p)wp=p;wq='';
 w.innerHTML='<div class="wh"><b class="wl" data-p="main">★ FRONTLINE WIKI</b><span class="wx" data-x="1">✕ CLOSE</span></div><input id="wsq" placeholder="Search towers, enemies…" autocomplete="off"><div class="wn"><a data-p="main">Main</a><a data-p="towers">Towers</a><a data-p="enemies">Enemies</a><a data-p="waves">Waves</a><a data-p="modes">Modes</a><a data-p="guides">Guides</a><a data-p="updates">Log</a></div><div id="wb"></div>';wikiFill();}
$('wiki').addEventListener('click',e=>{if(e.target.closest('[data-x]')){openWiki(false);return;}const a=e.target.closest('[data-p]');if(!a)return;wp=a.dataset.p;wq='';$('wsq').value='';wikiFill();});
$('wiki').addEventListener('input',e=>{if(e.target.id!=='wsq')return;wq=e.target.value.trim();wikiFill();});
$('wk').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();openWiki(!wikiOn);});
let inMenu=true,hasRun=false,armed='';
function sbxRender(){const el=$('sbx');if(!SB.on){el.style.display='none';return;}el.style.display='block';const on=v=>v?' class="on"':'';let h='<div class="sbt" data-s="tog">SANDBOX '+(SB.open?'\u25be':'\u25b8')+'</div>';
 if(SB.open)h+='<div class="sbp"><div class="sbr">'+ELIST.map(t=>'<button data-s="e:'+t+'"'+on(SB.lane&&SB.sel===t)+'>'+(t==='boss'?'Juggernaut':ename(t))+'</button>').join('')+'</div><button data-s="lane"'+on(SB.lane)+'>Pick lane: '+(SB.lane?'ON \u2014 tap enemy area':'OFF (random)')+'</button><div class="sbr"><label>Money <input id="sbm" type="number" value="'+Math.min(99999,Math.floor(S.supply))+'"></label><button data-s="setm">SET</button></div><div class="sbr"><label>HQ <input id="sbh" type="number" value="'+S.hq+'"></label><button data-s="seth">SET</button></div><div class="sbr"><button data-s="inf"'+on(SB.inf)+'>Infinite money '+(SB.inf?'ON':'OFF')+'</button><button data-s="inv"'+on(SB.invhq)+'>Infinite HQ '+(SB.invhq?'ON':'OFF')+'</button></div><button data-s="clr">Clear enemies</button></div>';el.innerHTML=h;}
$('sbx').addEventListener('pointerdown',e=>e.stopPropagation());
$('sbx').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const k=b.dataset.s;
 if(k==='tog')SB.open=!SB.open;else if(k[0]==='e'&&k[1]===':'){const t=k.slice(2);if(SB.lane)SB.sel=t;else spawn(t);}
 else if(k==='lane')SB.lane=!SB.lane;else if(k==='inf')SB.inf=!SB.inf;else if(k==='inv')SB.invhq=!SB.invhq;
 else if(k==='setm'){SB.inf=false;S.supply=Math.max(0,+$('sbm').value||0);}else if(k==='seth'){SB.invhq=false;S.hq=Math.max(1,Math.min(999,+$('sbh').value||1));}
 else if(k==='clr')S.enemies=[];
 sbxRender();updUI();});
const mset=()=>{store.setItem('flc_set',JSON.stringify(sets));if(MG)MG.gain.value=GRP.isMuted()?0:sets.vol/100;};
const QN={1:'LOW',1.5:'MEDIUM',2:'HIGH'};
const CP=10000;let SRC='';
function codeView(m){const n=Math.ceil(SRC.length/CP);let h='<div class="mt">SOURCE</div><div class="ms">'+SRC.length.toLocaleString()+' chars \u00b7 '+n+' parts</div><div class="cl">';for(let i=0;i<n;i++){const a=i*CP,b=Math.min(SRC.length,a+CP);h+='<button class="cp" data-c="'+i+'"><span>PART '+(i+1)+'/'+n+'<small>'+a.toLocaleString()+' \u2013 '+b.toLocaleString()+'</small></span><b>COPY</b></button>';}m.innerHTML=h+'</div><button class="mb" data-a="main">\u2039 BACK</button>';}
function copyText(s){const ta=document.createElement('textarea');ta.value=s;ta.style.cssText='position:fixed;left:0;top:0;opacity:0';document.body.appendChild(ta);ta.focus();ta.select();let ok=false;try{ok=document.execCommand('copy');}catch(e){}ta.remove();if(!ok&&navigator.clipboard)navigator.clipboard.writeText(s).catch(()=>{});return ok;}
$('menu').addEventListener('click',e=>{const c=e.target.closest('[data-c]');if(!c)return;const i=+c.dataset.c;copyText(SRC.slice(i*CP,(i+1)*CP));c.classList.add('ok');c.lastChild.textContent='COPIED \u2713';});
function menuView(v){const m=$('menu');inMenu=true;m.style.display='flex';if(v==='code'){codeView(m);return;}
 if(v==='play'){const rep=hasRun;m.innerHTML='<div class="mt sm">SELECT MODE</div>'+Object.keys(MODES).map(k=>{const d=MODES[k];return '<div class="mode" data-m="'+k+'" style="border-color:'+d.col+';background:'+d.col+'22"><b style="color:'+d.col+'">'+d.name+'</b><span>'+d.desc+'</span><small>'+(rep?(armed===k?'TAP AGAIN TO REPLACE YOUR RUN':'Starts a new run'):d.cols+' LANES \u00b7 BEST WAVE '+best)+'</small></div>';}).join('')+'<div class="mode" data-sb="1" style="border-color:#ffd85a;background:#ffd85a22"><b style="color:#ffd85a">Sandbox: '+(SB.want?'ON':'OFF')+'</b><span>Toggle it, then pick a mode. Spawn enemies, set money and HQ.</span></div>'+'<button class="mb" data-a="main">\u2039 BACK</button>';return;}
 if(v==='settings')m.innerHTML='<div class="mt sm">SETTINGS</div><div class="sr"><label>Particle max <b id="v_pmax">'+sets.pmax+'</b></label><input type="range" data-k="pmax" min="60" max="240" step="30" value="'+sets.pmax+'"><label>SFX volume <b id="v_vol">'+sets.vol+'%</b></label><input type="range" data-k="vol" min="0" max="100" step="5" value="'+sets.vol+'"><button class="mb" data-t="shake">Screen shake <b>'+(sets.shake?'ON':'OFF')+'</b></button><button class="mb" data-t="pop">Damage and supply popups <b>'+(sets.pop?'ON':'OFF')+'</b></button><button class="mb" data-t="flash">Hit and strike flash <b>'+(sets.flash?'ON':'OFF')+'</b></button><button class="mb" data-t="hpbar">Enemy health bars <b>'+(sets.hpbar?'ON':'OFF')+'</b></button><button class="mb" data-t="scan">Scanlines <b>'+(sets.scan?'ON':'OFF')+'</b></button><button class="mb" data-t="vig">Screen vignette <b>'+(sets.vig?'ON':'OFF')+'</b></button><button class="mb" data-t="dpr">Graphics quality <b>'+QN[sets.dpr]+'</b></button></div><button class="mb" data-a="main">‹ BACK</button>';
 else m.innerHTML='<div class="mt">FRONTLINE</div><div class="ms">Hold the grid. Protect the HQ.</div>'+(hasRun?'<button class="mb big" data-a="start">▶ RESUME WAVE '+S.wave+'</button><button class="mb" data-a="play">✚ NEW RUN</button>':'<button class="mb big" data-a="play">▶ PLAY</button>')+'<button class="mb" data-a="settings">⚙ SETTINGS</button><button class="mb" data-a="wiki">? WIKI</button><button class="mb rb" data-a="code"><span>=</span></button><div class="ms">BEST WAVE '+best+'</div>';}
function startPlay(fresh){$('menu').style.display='none';inMenu=false;if(GRP.isDemo()){hasRun=true;GRP.takeover();return;}if(fresh||!hasRun){reset();GRP.start();}hasRun=true;}
$('menu').addEventListener('click',e=>{const t=e.target.closest('[data-t]');if(t){const k=t.dataset.t;sets[k]=k==='dpr'?(sets.dpr===1?1.5:sets.dpr===1.5?2:1):sets[k]?0:1;mset();if(k==='dpr'||k==='scan')resize();menuView('settings');return;}
if(e.target.closest('[data-sb]')){SB.want=!SB.want;menuView('play');return;}const md=e.target.closest('[data-m]');if(md){const k=md.dataset.m;if(hasRun&&armed!==k){armed=k;menuView('play');return;}armed='';mode=k;startPlay(true);return;}
 const a=e.target.closest('[data-a]');if(!a)return;armed='';const v=a.dataset.a;if(v==='start')startPlay();else if(v==='wiki')openWiki(true);else menuView(v);});
$('menu').addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;sets[k]=+e.target.value;$('v_'+k).textContent=sets[k]+(k==='vol'?'%':'');mset();if(k==='vol')tone(660,.08,'square',.12);});
$('mn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();menuView('main');});
function toggleSpeed(){spd=spd===1?2:spd===2?3:1;$('ff').textContent='▶ '+spd+'x';tone(500+spd*100,.05,'square',.06);}
$('wv').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(S.breakT>.2){S.breakT=.1;tone(600,.08,'square',.08);}});
$('ff').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();toggleSpeed();});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'){if(e.code==='Escape')openWiki(false);return;}if(e.code==='KeyH')openWiki(!wikiOn);else if(e.code==='KeyF')toggleSpeed();else if(e.code==='Escape'){openWiki(false);S.pick=null;drawUp();}else if((e.code==='KeyQ'||e.code==='KeyE'||e.code==='KeyR')&&S.pick){const u=S.cells[S.pick.r][S.pick.c];if(u&&UP[u.t])buy(u,e.code==='KeyE'?1:e.code==='KeyR'?2:0);}});
function update(dt){
 if(wikiOn)return;
 if(bannerT>0&&(bannerT-=dt)<=0)hideBanner();
 if(stop>0){stop-=dt;return;}
 S.time+=dt;shake=Math.max(0,shake-dt*40);flash=Math.max(0,flash-dt*2);
 for(const f of fx){f.life-=dt;f.x+=f.vx*CS*dt;f.y+=f.vy*CS*dt;if(f.kind!==1){f.vx*=.92;f.vy*=.92;}}
 for(let i=fx.length-1;i>=0;i--)if(fx[i].life<=0)fx.splice(i,1);
 for(const t of texts){t.life-=dt;t.y-=dt*CS*.8;}for(let i=texts.length-1;i>=0;i--)if(texts[i].life<=0)texts.splice(i,1);
 if(S.over){S.over-=dt;if(S.over<=0){reset();if(!GRP.isDemo())GRP.start();}return;}
 S.supply+=dt*.35*(ROWS-S.frontier)*.5;
 if(GRP.isDemo())bot(dt);
 if(S.breakT>0){S.breakT-=dt;if(S.breakT<=0)startWave();}
 else if(S.toSpawn.length){S.spawnT-=dt;if(S.spawnT<=0){spawn(S.toSpawn.shift());S.spawnT=Math.max(.42,1.7-S.wave*.1)*(.6+Math.random()*.8);}}
 else if(!S.enemies.length)waveClear();
 const offs=S.enemies.filter(o=>o.t==='officer'&&o.hp>0);
 for(const e of S.enemies){if(e.hp<=0)continue;e.hit=Math.max(0,e.hit-dt);const D=ETYPES[e.t];if(e.t==='regen'&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+dt*1.5);
  if(e.t==='medic'){e.mt=(e.mt||0)-dt;if(e.mt<=0){e.mt=1;for(const o of S.enemies)if(o!==e&&o.hp>0&&Math.abs(o.c-e.c)<=1&&Math.abs(o.y-e.y)<1.6){o.hp=Math.min(o.max,o.hp+2);part(cx_(o.c),cy_(o.y),0,-1,.4,'#7dff8a',.07);}}}const rr=Math.floor(e.y)+1;const u=rr>=0&&rr<ROWS?S.cells[rr][e.c]:null;
  if(u&&e.t==='leaper'&&!e.jumped&&u.t!=='mine'&&rr-e.y<.85){e.jumped=true;e.y=rr+.15;part(cx_(e.c),cy_(rr),0,-1,.4,'#fff',.1);continue;}
  const boost=offs.length&&offs.some(o=>o!==e&&Math.abs(o.c-e.c)<=1&&Math.abs(o.y-e.y)<1.6)?1.35:1;e.boost=boost>1;
  if(u&&u.t==='mine'&&rr-e.y<.6){detonate(e.c,rr,10);continue;}
  if(u&&e.t==='sapper'&&rr-e.y<.85){u.hp-=u.t==='sand'?30:12;u.hurt=.2;e.hp=0;boom(cx_(e.c),cy_(e.y),12);noise(.3,.35,700);shake=Math.max(shake,6);if(u.hp<=0){S.cells[rr][e.c]=null;boom(cx_(e.c),cy_(rr),10);}continue;}
  if(u&&rr-e.y<.85){e.atk-=dt;if(e.atk<=0){e.atk=.5;u.hp-=D.dps*.5*(e.t==='tank'&&u.t==='sand'?2:1);u.hurt=.15;if(u.t==='sand'&&u.pb)hurt(e,u.pb*.5);part(cx_(e.c),cy_(rr)-CS*.3,(Math.random()-.5)*2,-1,.25,'#ffe08a',.04);tone(e.t==='tank'?90:180,.05,'square',.05);
   if(u.hp<=0){S.cells[rr][e.c]=null;boom(cx_(e.c),cy_(rr),10);noise(.25,.25,900);shake=Math.max(shake,5);}}}
  else{if(e.slow>0)e.slow-=dt;e.y+=e.spd*boost*(e.slow>0?.5:1)*dt;if(e.y>ROWS-.2)breach(e);}}
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const u=S.cells[r][c];if(!u)continue;u.punch=Math.max(0,u.punch-dt*4);u.hurt=Math.max(0,(u.hurt||0)-dt);
  const T=TYPES[u.t];if(u.pc&&pcx(u).reg)u.hp=Math.min(u.max,u.hp+pcx(u).reg*dt);if(u.t==='depot'){u.cd-=dt;if(u.cd<=0){u.cd=3;let nD=0;for(const row of S.cells)for(const q of row)if(q&&q.t==='depot')nD++;const g=Math.round((mode==='dark'?1.5:1)*((2+u.pa)*Math.max(.4,1-.05*(nD-1))+Math.min(12,S.supply*(pcx(u).int||0)))*10)/10;S.supply+=g;u.punch=.5;txt(cx_(c),cy_(r)-CS*.3,'+'+g,PAL.gold,.7);
   for(const[dc,dr]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=S.cells[r+dr]&&S.cells[r+dr][c+dc];if(n&&n.hp<n.max){n.hp=Math.min(n.max,n.hp+(1.5+.75*u.pb)*(mode==='dark'?1.5:1));part(cx_(c+dc),cy_(r+dr),0,-1,.5,'#7dff8a',.06);}}}continue;}
if(u.t==='sand'&&pcx(u).thorns){const th=pcx(u).thorns*dt;for(const e of S.enemies)if(e.hp>0&&Math.abs(e.c-c)<1.1&&Math.abs(e.y-r)<1.1)hurt(e,th);}
  if(!T.rate)continue;u.cd-=dt;if(u.cd>0)continue;let tg=null,bestY=-99;const px_=pcx(u),rg=T.range+.35*u.pb+(px_.rng||0);
  for(const e of S.enemies){if(e.hp<=0||e.y<-.3)continue;const dx=e.c-c,dy=e.y-r;if(dx*dx+dy*dy<=rg*rg){const k=u.t==='sniper'?e.hp:e.y;if(k>bestY){bestY=k;tg=e;}}}
  if(!tg){u.cd=.1;u.bq=0;continue;}{const ncd=T.rate/(1+.3*u.pb)/(px_.rate||1);if(px_.burst){if(!(u.bq>0))u.bq=px_.burst;u.bq--;u.cd=u.bq>0?.07:ncd*1.2;}else u.cd=ncd;if(px_.free&&Math.random()<px_.free)u.cd=.15;}u.aim=Math.atan2(cy_(tg.y)-cy_(r),cx_(tg.c)-cx_(c));const dmg=T.dmg*(1+.45*u.pa)*(u.pa>=4?1.5:1)*(px_.dmg||1);
  if(u.t==='flame'){u.punch=.2;for(const e of S.enemies)if(e.hp>0&&e.y>-.3){const dx=e.c-c,dy=e.y-r;if(dx*dx+dy*dy<=rg*rg){hurt(e,dmg,u);if(px_.push)e.y=Math.max(-.6,e.y-px_.push);}}for(let i=0;i<4;i++)part(cx_(c)+Math.cos(u.aim)*CS*.4,cy_(r)+Math.sin(u.aim)*CS*.4,Math.cos(u.aim)*3+Math.random()-.5,Math.sin(u.aim)*3+Math.random()-.5,.25,i%2?'#ff9b3d':'#ffe08a',.1);noise(.05,.05,900);}
  else if(u.t==='ion'){u.punch=.5;fx.push({x:cx_(c),y:cy_(r),life:.3,max:.3,kind:2,size:rg});for(const e of S.enemies)if(e.hp>0&&e.y>-.3){const dx=e.c-c,dy=e.y-r;if(dx*dx+dy*dy<=rg*rg){hurt(e,dmg,u);e.slow=Math.max(1.5+u.pb*.5,px_.slowb||0);}}tone(500,.15,'sine',.08,.4);}
  else if(u.t==='tesla'){let px=cx_(c),py=cy_(r),cur=tg;const hit=[];for(let k=0;k<3+(u.pa>>1)+(px_.chain||0)&&cur;k++){hit.push(cur);const ex=cx_(cur.c),ey=cy_(cur.y);fx.push({x:px,y:py,x2:ex,y2:ey,life:.12,max:.12,kind:3,col:'#d6b8ff'});hurt(cur,dmg*(1-.15*k),u);px=ex;py=ey;let nx=null,nd=2.6;for(const e of S.enemies)if(e.hp>0&&!hit.includes(e)){const d=(e.c-cur.c)**2+(e.y-cur.y)**2;if(d<nd){nd=d;nx=e;}}cur=nx;}u.punch=.4;tone(300+Math.random()*80,.08,'sawtooth',.05,2);}
  else if(u.t==='rifle'||u.t==='mg'||u.t==='sniper'||u.t==='cannon'){const mg=u.t==='mg';if(u.t==='sniper'){shake=Math.max(shake,3);noise(.12,.25,2500);}fx.push({x:cx_(c),y:cy_(r),x2:cx_(tg.c)+tg.jx*CS+(mg?(Math.random()-.5)*CS*.3:0),y2:cy_(tg.y),life:.08,max:.08,kind:3,col:mg?'#e0ccff':'#bff6ff'});u.punch=mg?.15:.3;hurt(tg,dmg,u);if(px_.multi){let n=px_.multi;for(const e of S.enemies){if(n<=0)break;if(e!==tg&&e.hp>0&&e.y>-.3&&(e.c-c)**2+(e.y-r)**2<=rg*rg){n--;fx.push({x:cx_(c),y:cy_(r),x2:cx_(e.c),y2:cy_(e.y),life:.08,max:.08,kind:3,col:'#ffd0f0'});hurt(e,dmg,u);}}}if(px_.pierce){let n=px_.pierce;for(const e of S.enemies){if(n<=0)break;if(e!==tg&&e.hp>0&&e.y>-.3&&Math.abs(e.c-tg.c)<.6&&(e.c-c)**2+(e.y-r)**2<=rg*rg){n--;fx.push({x:cx_(tg.c),y:cy_(tg.y),x2:cx_(e.c),y2:cy_(e.y),life:.08,max:.08,kind:3,col:'#fff2a0'});hurt(e,dmg*.7,u);}}}tone(mg?700+Math.random()*100:1100+Math.random()*200,.03,'square',mg?.025:.04,.4);}
  else{const ty=tg.y+tg.spd*.7;S.shells.push({x0:cx_(c),y0:cy_(r),c:tg.c,y:ty,t:0,dmg,u});u.punch=.6;noise(.15,.25,400);
   for(let k=0;k<(px_.salvo|0);k++){const o=S.enemies[(Math.random()*S.enemies.length)|0];if(o&&o.hp>0&&o.y>-.3&&(o.c-c)**2+(o.y-r)**2<=rg*rg)S.shells.push({x0:cx_(c),y0:cy_(r),c:o.c,y:o.y+o.spd*.7,t:-.08*(k+1),dmg:dmg*.7,u});}
   for(let k=0;k<(px_.cluster|0);k++)S.shells.push({x0:cx_(c),y0:cy_(r),c:tg.c+(Math.random()-.5)*2.4,y:ty+(Math.random()-.5)*2.4,t:-.05*(k+1),dmg:dmg*.45,u});}}
 for(const e of S.enemies)if(e.burn>0){e.burn-=dt;hurt(e,e.bd*dt);}if(SB.on){S.breakT=99;if(SB.inf)S.supply=99999;}if(SB.on!==SB.shown){SB.shown=SB.on;sbxRender();}
 for(const s of S.shells){s.t+=dt/.7;if(s.t>=1){const x=cx_(s.c),y=cy_(s.y);boom(x,y,14,false);shake=Math.max(shake,4);noise(.3,.3,800);
  const sm=(s.u&&pcx(s.u).sp)||1;for(const e of S.enemies){const dx=e.c-s.c,dy=e.y-s.y;if(dx*dx+dy*dy<TYPES.arty.splash*TYPES.arty.splash*1.6*sm*sm)hurt(e,s.dmg,s.u);}}}
 S.shells=S.shells.filter(s=>s.t<1);S.enemies=S.enemies.filter(e=>e.hp>0);
 updUI(true);
}
function detonate(c,r,dmg){S.cells[r][c]=null;const x=cx_(c),y=cy_(r);boom(x,y,18,true);shake=Math.max(shake,9);noise(.4,.4,600);tone(70,.3,'sawtooth',.15,.5);
 for(const o of S.enemies){const dx=o.c-c,dy=o.y-r;if(dx*dx+dy*dy<1.6)hurt(o,dmg);}}
function bot(dt){S.botT-=dt;if(S.botT>0)return;S.botT=.8+Math.random();const opts=['rifle','rifle','sand'];if(unlocked('mg'))opts.push('mg');if(unlocked('arty')&&S.supply>60)opts.push('arty');S.sel=opts[Math.floor(Math.random()*opts.length)];
 const r=S.sel==='arty'?ROWS-1-Math.floor(Math.random()*2):S.frontier+Math.floor(Math.random()*Math.min(3,ROWS-S.frontier));const c=Math.floor(Math.random()*COLS);
 if(S.supply>=TYPES[S.sel].cost&&!S.cells[r][c])place(c,r);S.cur={c,r};}
let uiCache='';
function updUI(light){const s=Math.floor(S.supply)+'|'+S.hq+'|'+S.wave+'|'+S.sel+'|'+(S.strike*20|0)+S.mod;if(light&&s===uiCache)return;uiCache=s;
 $('sup').textContent='⛁ '+Math.floor(S.supply);$('wv').textContent='WAVE '+Math.max(1,S.wave);$('hq').textContent='HQ ♥'+S.hq;
 $('sub').textContent=RANKS[Math.min(9,Math.floor(best/2))]+(best?' · BEST '+best:'')+' · RANK '+Math.min(10,Math.max(1,Math.floor(S.wave/2)+1))+(S.mod?' · '+S.mod:'');
 document.querySelectorAll('.btn').forEach(b=>{const t=b.dataset.t;b.classList.toggle('sel',S.sel===t);b.classList.toggle('lock',false);b.classList.toggle('poor',t!=='air'&&S.supply<TYPES[t].cost);if(t==='air')b.querySelector('i').style.width=(S.strike*100)+'%';});}
function select(t){S.sel=t;tone(700,.05,'square',.06);updUI();}
// render
function rr(x,y,w,h){ctx.fillRect(x-w/2,y-h/2,w,h);}
function render(){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.drawImage(bgc,0,0,W,H);
 const sx=(Math.random()-.5)*shake*sets.shake,sy=(Math.random()-.5)*shake*sets.shake;ctx.translate(sx,sy);
 const gw=CS*COLS,gh=CS*ROWS,fy=OY+S.frontier*CS,t=performance.now()/1000;
 ctx.fillStyle=PAL.foe;ctx.fillRect(OX,OY,gw,fy-OY);ctx.fillStyle=PAL.own;ctx.fillRect(OX,fy,gw,OY+gh-fy);
 ctx.strokeStyle=PAL.line;ctx.lineWidth=1;ctx.beginPath();for(let c=0;c<=COLS;c++){ctx.moveTo(OX+c*CS,OY);ctx.lineTo(OX+c*CS,OY+gh);}for(let r=0;r<=ROWS;r++){ctx.moveTo(OX,OY+r*CS);ctx.lineTo(OX+gw,OY+r*CS);}ctx.stroke();
 ctx.fillStyle='rgba(255,74,58,.35)';ctx.font=`bold ${CS*.28}px Courier New`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('▼ HOSTILE ADVANCE ▼',W/2,OY+CS*.3);
 ctx.save();ctx.strokeStyle=PAL.ownLine;ctx.lineWidth=2.5;ctx.setLineDash([8,6]);ctx.lineDashOffset=-t*20;ctx.beginPath();ctx.moveTo(OX,fy);ctx.lineTo(OX+gw,fy);ctx.stroke();ctx.restore();
 ctx.fillStyle='rgba(79,195,255,.7)';ctx.font=`bold ${CS*.24}px Courier New`;ctx.textAlign='left';ctx.fillText('FRONTIER',OX+3,fy+CS*.18);
 ctx.fillStyle='rgba(79,195,255,.25)';ctx.fillRect(OX,OY+gh-3,gw,3);
 const cu=S.cur;if(document.body.classList.contains('pc')||GRP.isDemo()){const ok=cu.r>=S.frontier;ctx.strokeStyle=ok?PAL.gold:'#ff6b5a';ctx.lineWidth=2;ctx.strokeRect(OX+cu.c*CS+2,OY+cu.r*CS+2,CS-4,CS-4);}
 {let rc=null,rg=0;const pk=S.pick&&S.cells[S.pick.r][S.pick.c];if(pk&&TYPES[pk.t].range){rc=S.pick;rg=TYPES[pk.t].range+.35*pk.pb;}else if(TYPES[S.sel]&&TYPES[S.sel].range&&(document.body.classList.contains('pc')||GRP.isDemo())){rc=S.cur;rg=TYPES[S.sel].range;}
  if(rc){ctx.fillStyle='rgba(255,216,90,.07)';ctx.strokeStyle='rgba(255,216,90,.5)';ctx.lineWidth=1.5;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(cx_(rc.c),cy_(rc.r),rg*CS,0,6.28);ctx.fill();ctx.stroke();ctx.setLineDash([]);}}
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const u=S.cells[r][c];if(!u)continue;const x=cx_(c),y=cy_(r),s=CS*(.72+u.punch*.12);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,y+CS*.32,s*.45,CS*.1,0,0,6.28);ctx.fill();
  if(u.t==='mine'){ctx.fillStyle='#5a4a26';ctx.beginPath();ctx.arc(x,y,s*.2,0,6.28);ctx.fill();ctx.strokeStyle='#a8935c';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle=Math.sin(t*6+c)>0?'#ff4a3a':'#600';ctx.fillRect(x-2,y-2,4,4);continue;}
  if(u.t==='sand'){ctx.fillStyle=u.hurt?'#fff':'#a8935c';for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x+(i-1)*s*.3,y+s*.1,s*.18,s*.13,0,0,6.28);ctx.fill();}for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(x+(i-.5)*s*.3,y-s*.1,s*.18,s*.13,0,0,6.28);ctx.fill();}ctx.strokeStyle='#5d4f2c';ctx.lineWidth=1;ctx.stroke();}
  else{const w=s,h=s*.68;ctx.fillStyle=u.hurt?'#fff':'#0d2a40';ctx.fillRect(x-w/2,y-h/2,w,h);ctx.strokeStyle=UC[u.t];ctx.lineWidth=2;ctx.strokeRect(x-w/2,y-h/2,w,h);
   ctx.beginPath();if(u.t==='rifle'){ctx.moveTo(x-w/2,y-h/2);ctx.lineTo(x+w/2,y+h/2);ctx.moveTo(x+w/2,y-h/2);ctx.lineTo(x-w/2,y+h/2);ctx.stroke();}else if(u.t==='mg'){ctx.moveTo(x-w/2,y-h*.15);ctx.lineTo(x+w/2,y-h*.15);ctx.moveTo(x-w/2,y+h*.15);ctx.lineTo(x+w/2,y+h*.15);ctx.stroke();}else if(u.t==='flame'){ctx.moveTo(x-w/2,y+h/2);ctx.lineTo(x,y-h/2);ctx.lineTo(x+w/2,y+h/2);ctx.stroke();}else if(u.t==='tesla'){ctx.moveTo(x-w/4,y-h/2);ctx.lineTo(x+w/6,y);ctx.lineTo(x-w/6,y);ctx.lineTo(x+w/4,y+h/2);ctx.stroke();}else if(u.t==='sniper'){ctx.arc(x,y,h*.3,0,6.28);ctx.moveTo(x-w/2,y);ctx.lineTo(x+w/2,y);ctx.stroke();}else if(u.t==='depot'){ctx.fillStyle=PAL.gold;rr(x,y,w*.5,h*.18);rr(x,y,h*.18,h*.6);}else{ctx.fillStyle='#7cf0c0';ctx.arc(x,y,h*.22,0,6.28);ctx.fill();}
   ctx.strokeStyle=u.t==='depot'?'rgba(0,0,0,0)':'#e8fbff';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(u.aim)*s*.45,y+Math.sin(u.aim)*s*.45);ctx.stroke();
   ctx.fillStyle='#ff7ad9';for(let i=0;i<(u.pc|0);i++)ctx.fillRect(x-w/2-6,y-h/2+3+i*7,4,5);ctx.fillStyle=PAL.gold;for(let i=0;i<u.pa;i++)ctx.fillRect(x-w/2+3+i*7,y-h/2-6,5,4);ctx.fillStyle='#4fe8ff';for(let i=0;i<u.pb;i++)ctx.fillRect(x-w/2+3+i*7,y+h/2+2,5,4);}
  if(u.hp<u.max){ctx.fillStyle='#300';ctx.fillRect(x-s/2,y+s*.42,s,3);ctx.fillStyle='#5f5';ctx.fillRect(x-s/2,y+s*.42,s*u.hp/u.max,3);}}
 for(const e of S.enemies){const D=ETYPES[e.t],x=cx_(e.c)+e.jx*CS,y=cy_(e.y)+Math.sin(t*10+e.c)*1.2,s=CS*D.r*1.25;
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,y+s*.9,s*.8,s*.25,0,0,6.28);ctx.fill();
  ctx.save();ctx.translate(x,y);if(e.cloak)ctx.globalAlpha=.4;ctx.fillStyle=e.hit?'#fff':'#3a0d0a';ctx.strokeStyle=PAL.hostile;ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(0,-s);ctx.lineTo(s,0);ctx.lineTo(0,s);ctx.lineTo(-s,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.beginPath();
  if(e.t==='inf'){ctx.moveTo(-s*.4,-s*.4);ctx.lineTo(s*.4,s*.4);ctx.moveTo(s*.4,-s*.4);ctx.lineTo(-s*.4,s*.4);ctx.stroke();}
  else if(e.t==='scout'){ctx.moveTo(-s*.45,s*.45);ctx.lineTo(s*.45,-s*.45);ctx.stroke();}
  else if(e.t==='armor'){ctx.rect(-s*.4,-s*.4,s*.8,s*.8);ctx.stroke();}
  else if(e.t==='sapper'){ctx.fillStyle=Math.sin(t*15)>0?'#ffdd55':PAL.hostile;ctx.arc(0,0,s*.3,0,6.28);ctx.fill();}
  else if(e.t==='officer'){ctx.moveTo(0,-s*.5);ctx.lineTo(s*.45,s*.35);ctx.lineTo(-s*.45,s*.35);ctx.closePath();ctx.stroke();ctx.globalAlpha=.25+.1*Math.sin(t*5);ctx.beginPath();ctx.arc(0,0,CS*1.4,0,6.28);ctx.stroke();ctx.globalAlpha=1;}
  else if(e.t==='boss'){ctx.ellipse(0,0,s*.6,s*.35,0,0,6.28);ctx.moveTo(s*.8,0);ctx.arc(0,0,s*.8,0,6.28);ctx.stroke();ctx.fillStyle=PAL.hostile;ctx.fillRect(-2,-s*.9,4,s*.6);}
  else if(e.t==='swarm'){ctx.arc(0,0,s*.25,0,6.28);ctx.stroke();}else if(e.t==='medic'){ctx.moveTo(-s*.45,0);ctx.lineTo(s*.45,0);ctx.moveTo(0,-s*.45);ctx.lineTo(0,s*.45);ctx.stroke();}else if(e.t==='shield'){ctx.rect(-s*.55,-s*.2,s*1.1,s*.4);ctx.rect(-s*.3,-s*.5,s*.6,s);ctx.stroke();}else{ctx.ellipse(0,0,s*.55,s*.3,0,0,6.28);ctx.stroke();}ctx.restore();
  if(e.boost){ctx.fillStyle=PAL.gold;ctx.fillRect(x+s*.7,y-s,3,3);}
  if(sets.hpbar&&e.hp<e.max){ctx.fillStyle='#300';ctx.fillRect(x-s,y-s-6,s*2,3);ctx.fillStyle=PAL.hostile;ctx.fillRect(x-s,y-s-6,s*2*e.hp/e.max,3);}}
 for(const s of S.shells){if(s.t<0)continue;const x1=cx_(s.c),y1=cy_(s.y),x=s.x0+(x1-s.x0)*s.t,y=s.y0+(y1-s.y0)*s.t-Math.sin(s.t*Math.PI)*CS*2;
  ctx.fillStyle='rgba(255,155,61,.25)';ctx.beginPath();ctx.arc(x1,y1,CS*.5*(s.t),0,6.28);ctx.fill();ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.arc(x,y,3,0,6.28);ctx.fill();}
 for(const f of fx){const a=Math.max(0,f.life/f.max);ctx.globalAlpha=a;
  if(f.kind===3){ctx.strokeStyle=f.col;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x2,f.y2);ctx.stroke();}
  else if(f.kind===2){ctx.strokeStyle='#fff3b0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,CS*f.size*(1-a)+2,0,6.28);ctx.stroke();}
  else{ctx.fillStyle=f.col;const z=CS*f.size*(f.kind===1?(2-a):1);ctx.fillRect(f.x-z/2,f.y-z/2,z,z);}}
 ctx.globalAlpha=1;ctx.textAlign='center';
 for(const tx of texts){ctx.globalAlpha=Math.min(1,tx.life*2);ctx.font=`bold ${CS*.36*tx.sz}px Courier New`;ctx.fillStyle='#000';ctx.fillText(tx.s,tx.x+1,tx.y+1);ctx.fillStyle=tx.col;ctx.fillText(tx.s,tx.x,tx.y);}
 ctx.globalAlpha=1;ctx.setTransform(DPR,0,0,DPR,0,0);
 if(mode==='dark'){const dh=CS*3,g=ctx.createLinearGradient(0,OY+dh,0,OY+dh+CS*.7);g.addColorStop(0,'#0a0314');g.addColorStop(1,'rgba(10,3,20,0)');ctx.fillStyle='#0a0314';ctx.fillRect(OX,OY,gw,dh);ctx.fillStyle=g;ctx.fillRect(OX,OY+dh,gw,CS*.7);ctx.fillStyle='rgba(160,110,255,'+(.25+.1*Math.sin(t*2))+')';ctx.font='bold '+(CS*.26)+'px Courier New';ctx.textAlign='center';ctx.fillText('ETERNAL MIDNIGHT',W/2,OY+dh*.5);}
 if(sets.flash&&flash>0){ctx.fillStyle=`rgba(255,220,160,${flash*.5})`;ctx.fillRect(0,0,W,H);}
 if(S.hq<=3&&!S.over){ctx.fillStyle=`rgba(255,40,30,${.08+.06*Math.sin(t*6)})`;ctx.fillRect(0,0,W,H);}
 if(sets.vig)ctx.drawImage(vgc,0,0,W,H);
}
// loop + GRP
let running=false,raf=0,last=0,spd=1;
function loop(t){if(!running){raf=0;return;}raf=requestAnimationFrame(loop);const dt=Math.min(0.033,(t-last)/1000);last=t;if(!inMenu||GRP.isDemo())update(dt*spd);render();}
const startLoop=()=>{if(raf)return;running=true;last=performance.now();raf=requestAnimationFrame(loop);},stopLoop=()=>{running=false;if(raf){cancelAnimationFrame(raf);raf=0;}};
GRP.on('showcase',()=>{GRP.showcase();reset();S.supply=90;});
GRP.on('activate',()=>{GRP.activate();startLoop();if(AC&&AC.state==='suspended')AC.resume();});
GRP.on('takeover',()=>{GRP.takeover();reset();GRP.start();});
GRP.on('pause',()=>{GRP.pause();stopLoop();if(AC&&AC.state==='running')AC.suspend();});
GRP.on('mute',()=>{GRP.mute();if(MG)MG.gain.value=0;});
GRP.on('unmute',()=>{GRP.unmute();if(MG)MG.gain.value=sets.vol/100;});
GRP.on('context',p=>{const b=p&&p.save&&p.save.best;if(b>best){best=b;store.setItem('flc_best',best);updUI();}});
GRP.provide('save',()=>best>0?{state:{best}}:null);
addEventListener('pointerdown',()=>{if(GRP.isDemo())GRP.takeover();},{capture:true});
// input
function setUI(touch){const pc=!touch;if(document.body.classList.contains('pc')!==pc){document.body.classList.toggle('pc',pc);resize();}}
setUI(('ontouchstart' in window)||navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches);
addEventListener('pointerdown',e=>{if(e.button===0)setUI(e.pointerType!=='mouse');initAudio();});
document.querySelectorAll('.btn').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();select(b.dataset.t);},{passive:false}));
function cellAt(e){return{c:Math.floor((e.clientX-OX)/CS),r:Math.floor((e.clientY-OY)/CS)};}
cv.addEventListener('pointerdown',e=>{e.preventDefault();const p=cellAt(e);if(SB.on&&SB.lane&&p.c>=0&&p.c<COLS&&p.r>=0&&p.r<S.frontier){spawn(SB.sel,p.c,p.r+.5);tone(300,.08,'square',.05,1);return;}if(p.c>=0&&p.c<COLS&&p.r>=0&&p.r<ROWS){S.cur=p;place(p.c,p.r);}},{passive:false});
cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const p=cellAt(e);if(p.c>=0&&p.c<COLS&&p.r>=0&&p.r<ROWS)S.cur=p;},{passive:false});
cv.addEventListener('pointerup',e=>e.preventDefault(),{passive:false});cv.addEventListener('pointercancel',e=>e.preventDefault(),{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
const keys={},GAME=['Space','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','KeyH','Digit8','Digit9','Digit0','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0'];
addEventListener('keydown',e=>{if(e.metaKey||e.altKey||e.ctrlKey||e.target.tagName==='INPUT')return;if(GAME.includes(e.code))e.preventDefault();setUI(false);initAudio();if(inMenu){if(e.code==='Enter'&&$('wiki').style.display!=='block'&&$('menu').firstChild&&$('menu').querySelector('[data-a="play"]'))menuView('play');return;}if(GRP.isDemo())GRP.takeover();keys[e.code]=1;if(e.repeat&&!e.code.startsWith('Arrow'))return;
 const cu=S.cur,m={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[e.code];
 if(m){cu.c=Math.max(0,Math.min(COLS-1,cu.c+m[0]));cu.r=Math.max(0,Math.min(ROWS-1,cu.r+m[1]));}
 else if(e.code==='Space'||e.code==='Enter')place(cu.c,cu.r);
 else if({KeyZ:1,KeyX:1,KeyC:1}[e.code])select({KeyZ:'cannon',KeyX:'ion',KeyC:'mortar'}[e.code]);
 else{const i=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0'].indexOf(e.code);if(i>=0)select(['rifle','sand','arty','air','mg','mine','depot','sniper','flame','tesla'][i]);}});
addEventListener('keyup',e=>{delete keys[e.code];});
const clearKeys=()=>{for(const k in keys)delete keys[k];};addEventListener('blur',clearKeys);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeys();});
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,100));
SRC='<!DOCTYPE html>\n'+document.documentElement.outerHTML;resize();reset();menuView('main');if(!GRP.hasHost())GRP.start();
render();GRP.markReady();requestAnimationFrame(loop);
if(!GRP.hasHost())startLoop();
