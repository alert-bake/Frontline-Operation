// Game data and shared constants. Loaded in order by index.html.
const store=(()=>{let m={};try{const t="__t";localStorage.setItem(t,t);localStorage.removeItem(t);return localStorage}catch(e){return{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}}}})();
let COLS=7,mode='base';
const BALANCE={
 world:{rows:12,startSupply:60,hqMax:10,strikeKills:14,frontierRows:4,darkFrontierRows:6},
 waves:{baseCount:4,perWave:2,modifierFromWave:4,modifierChance:.55,enemyHpPerWave:.13,enemySpeedPerWave:.02,bossEvery:5,spawnInitialDelay:.5,spawnBase:1.7,spawnPerWave:.1,spawnMinimum:.42,spawnJitterMin:.6,spawnJitterRange:.8,humanWaveMultiplier:1.6},
 combat:{upgradeCostMultiplier:.6,upgradeCostMinimum:10,repairCost:5,towerRankHpBonus:.5,towerUpgradeHpBonus:.35,damagePerPathATier:.45,finalPathADamageMultiplier:1.5,fireRatePerPathBTier:.3,rangePerPathBTier:.35,streakWindow:1.6,streakBonusCap:5},
 economy:{passiveSupplyPerSecondPerOpenRow:.175,frontierBonusBase:10,frontierBonusPerRow:5,depotBasePayout:2,depotPayoutPerPathATier:1,depotDiminishingPerExtra:.05,depotMinimumMultiplier:.4,depotInterestCap:12,depotHealBase:1.5,depotHealPerPathBTier:.75},
 enemy:{regenPerSecond:1.5,medicHeal:2,medicInterval:1,slowSpeedMultiplier:.5,attackInterval:.5,tankVsWallMultiplier:2,ionSlowBase:1.5,ionSlowPerPathBTier:.5},
 modifiers:{blitzSpeedBonus:.35},
 modes:{
  base:{enemyHpMultiplier:1,enemySpeedMultiplier:1,depotMultiplier:1,depotHealMultiplier:1,sandUpgradeHpBonus:.35,frontierAdvances:true},
  compact:{enemyHpMultiplier:1,enemySpeedMultiplier:1,depotMultiplier:1,depotHealMultiplier:1,sandUpgradeHpBonus:.35,frontierAdvances:true},
  dark:{enemyHpMultiplier:2.5,enemySpeedMultiplier:1.5,depotMultiplier:1.5,depotHealMultiplier:1.5,sandUpgradeHpBonus:.5,frontierAdvances:false}
 }
};
const modeBalance=()=>BALANCE.modes[mode]||BALANCE.modes.base;
const ROWS=BALANCE.world.rows,START_SUPPLY=BALANCE.world.startSupply,HQ_MAX=BALANCE.world.hqMax,STRIKE_KILLS=BALANCE.world.strikeKills;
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
