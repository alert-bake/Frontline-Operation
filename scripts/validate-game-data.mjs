import {readFileSync} from 'node:fs';
import {resolve,dirname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {strict as assert} from 'node:assert';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../data');
const manifest=JSON.parse(readFileSync(resolve(root,'manifest.json'),'utf8'));
function load(node,label='manifest'){
 if(typeof node==='string'){
  const path=resolve(root,node);
  assert.ok(path.startsWith(root+sep),'Data path escapes data/: '+node);
  return JSON.parse(readFileSync(path,'utf8'));
 }
 assert.ok(node&&typeof node==='object','Invalid manifest node: '+label);
 return Object.fromEntries(Object.entries(node).map(([k,v])=>[k,load(v,label+'.'+k)]));
}
const data=load(manifest);
const required=['BALANCE','MODES','TYPES','ETYPES','UPGRADE_REGISTRY','DT','DE','NAMES','MODS','RANKS','UC','PAL','UI_TEXT','WIKI','ASSETS'];
for(const key of required)assert.ok(data[key]&&typeof data[key]==='object','Missing game data section: '+key);
const wiki=data.WIKI;
for(const key of ['towerStrategy','enemyStrategy','waveModifiers','modeInfo','guide','updates'])assert.ok(wiki[key],'Missing wiki content: '+key);
assert.equal(typeof wiki.guide,'string');assert.equal(typeof wiki.updates,'string');
for(const key of Object.keys(data.TYPES)){assert.ok(data.DT[key],'Missing tower description: '+key);assert.ok(wiki.towerStrategy[key],'Missing tower strategy: '+key);}
const upgradeRegistry=data.UPGRADE_REGISTRY;
assert.equal(upgradeRegistry.version,1,'Unsupported upgrade registry version');
assert.ok(upgradeRegistry.towers&&typeof upgradeRegistry.towers==='object','Invalid upgrade registry towers');
for(const [tower,definition] of Object.entries(upgradeRegistry.towers)){
 assert.ok(data.TYPES[tower],'Upgrade registry references unknown tower: '+tower);
 const expectedPaths=tower==='rifle'?['A','B','C','D']:['A','B','C'];
 for(const path of expectedPaths){
  const expectedTiers=tower==='rifle'?5:4;
  const branch=definition.paths?.[path];
  assert.ok(branch&&typeof branch.name==='string'&&Array.isArray(branch.upgrades)&&branch.upgrades.length===expectedTiers,'Invalid upgrade path: '+tower+'/'+path);
  for(let i=0;i<branch.upgrades.length;i++){
   const upgrade=branch.upgrades[i];
   assert.equal(upgrade.path,path,'Incorrect path label: '+tower+'/'+path+'/'+(i+1));
   assert.equal(upgrade.tier,i+1,'Invalid tier sequence: '+tower+'/'+path);
   assert.ok(typeof upgrade.name==='string'&&upgrade.name.length,'Missing upgrade name: '+tower+'/'+path+'/'+(i+1));
   assert.ok(typeof upgrade.description==='string'&&upgrade.description.length,'Missing upgrade description: '+tower+'/'+path+'/'+(i+1));
   assert.ok(Number.isFinite(upgrade.cost)&&upgrade.cost>=0,'Invalid upgrade cost: '+tower+'/'+path+'/'+(i+1));
   assert.ok(upgrade.effects&&typeof upgrade.effects==='object','Missing special effects: '+tower+'/'+path+'/'+(i+1));
   assert.ok(upgrade.modifiers&&typeof upgrade.modifiers==='object','Missing stat modifiers: '+tower+'/'+path+'/'+(i+1));
  }
 }
}

for(const key of Object.keys(data.ETYPES)){assert.ok(data.DE[key],'Missing enemy description: '+key);assert.ok(wiki.enemyStrategy[key],'Missing enemy strategy: '+key);}
for(const key of Object.keys(data.MODES))assert.ok(wiki.modeInfo[key],'Missing mode wiki entry: '+key);
for(const [key,e] of Object.entries(wiki.towerStrategy))assert.ok(Array.isArray(e)&&e.length===3,'Invalid tower strategy: '+key);
for(const [key,e] of Object.entries(wiki.enemyStrategy))assert.ok(Array.isArray(e)&&e.length===2,'Invalid enemy strategy: '+key);
for(const e of wiki.waveModifiers)assert.ok(Array.isArray(e)&&e.length===5,'Invalid wave modifier entry');
console.log('Game data tree valid: '+Object.keys(data.TYPES).length+' towers, '+Object.keys(data.ETYPES).length+' enemies, '+Object.keys(data.MODES).length+' modes, '+wiki.waveModifiers.length+' modifiers, '+Object.values(upgradeRegistry.towers).reduce((n,t)=>n+Object.values(t.paths).reduce((m,p)=>m+p.upgrades.length,0),0)+' upgrades.');

for(const section of ['menu','sandbox','graphics'])assert.ok(data.UI_TEXT[section]&&typeof data.UI_TEXT[section]==='object','Missing UI text section: '+section);

for(const section of ['upgradeEffects','upgradeStats'])assert.ok(data.UI_TEXT.wiki?.[section]&&typeof data.UI_TEXT.wiki[section]==='object','Missing wiki text section: '+section);

const spawnRules=data.BALANCE.waves.spawnRules;
for(const key of ['scout','sapper','armor','officer','humanWave','tank','swarm','medic','shield','brute','ghost','regen','commando','leaper','insul','swarmRush','medicCorps'])assert.ok(spawnRules[key],'Missing wave spawn rule: '+key);

assert.ok(data.BALANCE.behavior?.enemy&&data.BALANCE.behavior?.tower&&data.BALANCE.behavior?.projectile&&data.BALANCE.behavior?.airstrike,'Missing simulation behavior data');

const assetGroups=data.ASSETS;
assert.equal(assetGroups.version,1,'Unsupported render asset manifest version');
for(const [group,entries] of Object.entries(assetGroups)){
 if(group==='version')continue;
 assert.ok(entries&&typeof entries==='object','Invalid asset group: '+group);
 for(const [name,entry] of Object.entries(entries)){
  assert.ok(/^[a-zA-Z0-9_.:-]+$/.test(name),'Invalid asset name: '+group+':'+name);
  const src=typeof entry==='string'?entry:entry?.src;
  assert.ok(typeof src==='string'&&/^[a-zA-Z0-9_./-]+\.(svg|png|jpe?g|webp|gif)$/i.test(src),'Invalid asset source: '+group+':'+name);
  if(typeof entry==='object'&&entry!==null){
   assert.ok(entry.fit==null||entry.fit==='contain'||entry.fit==='cover','Invalid asset fit: '+group+':'+name);
   const scale=entry.scale==null?1:Number(entry.scale);
   assert.ok(Number.isFinite(scale)&&scale>0&&scale<=8,'Invalid asset scale: '+group+':'+name);
  }
  assert.ok(!src.startsWith('/')&&!src.split('/').includes('..'),'Asset path escapes assets/: '+src);
  const assetRoot=resolve(root,'../assets');
  const path=resolve(assetRoot,src);
  assert.ok(path.startsWith(assetRoot+sep),'Asset path escapes assets/: '+src);
  assert.ok(readFileSync(path).length>0,'Empty asset file: '+src);
 }
}
console.log('Render assets valid: '+Object.values(assetGroups).reduce((n,g)=>n+Object.keys(g).length,0)+' registered assets.');
