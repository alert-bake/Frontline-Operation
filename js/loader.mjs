// Loads the data tree before the ordered classic game scripts.
// Progress counts each JSON resource and each successfully loaded script.
const DATA_VERSION='1.0.0';
const loading=document.getElementById('loading');
const loadingStatus=document.getElementById('loading-status');
const loadingCount=document.getElementById('loading-count');
const loadingPercent=document.getElementById('loading-percent');
const loadingFill=document.getElementById('loading-progress-fill');
const turretCanvas=document.getElementById('loading-turret');
const turretName=document.getElementById('loading-turret-name');
const turretCtx=turretCanvas&&turretCanvas.getContext('2d');
const dataRoot=new URL('../data/',import.meta.url);
const scripts=['data.js','engine.js','actions.js','waves.js','combat.js','wiki-icons.js','wiki.js','sandbox.js','menu.js','simulation.js','simulation-ui.js','render-assets.js','render.js','runtime.js','debug-tools.js'];
const displayNames={rifle:'RIFLE',mg:'MACHINE GUN',mine:'MINEFIELD',depot:'SUPPLY DEPOT',cannon:'CANNON',sniper:'SNIPER',flame:'FLAMETHROWER',tesla:'TESLA COIL',ion:'ION CANNON',arty:'ARTILLERY',mortar:'MORTAR',sand:'WALL'};
const turretTypes=Object.keys(displayNames);
let turretIndex=0;
let loaded=0;
let total=0;
let animationFrame=0;
function setLoadingStatus(message){if(loadingStatus)loadingStatus.textContent=message;}
function setProgress(){
 const percent=total?Math.min(100,Math.floor(loaded/total*100)):0;
 if(loadingCount)loadingCount.textContent=loaded+' / '+total+' OBJECTS';
 if(loadingPercent)loadingPercent.textContent=percent+'%';
 if(loadingFill)loadingFill.style.width=percent+'%';
}
function markLoaded(label){
 loaded++;
 setProgress();
 setLoadingStatus('Loaded: '+label);
}
function countFiles(node){
 if(typeof node==='string')return 1;
 if(node&&typeof node==='object')return Object.values(node).reduce((sum,value)=>sum+countFiles(value),0);
 return 0;
}
function drawLoadingTurret(time){
 if(!turretCtx)return;
 const ctx=turretCtx;
 const type=turretTypes[Math.floor(time/1000)%turretTypes.length];
 if(turretName)turretName.textContent=displayNames[type];
 ctx.clearRect(0,0,48,48);
 const colors={rifle:'#4fc3ff',mg:'#8fe8ff',mine:'#ffd85a',depot:'#7cf0a0',cannon:'#ff9b3d',sniper:'#b9a4ff',flame:'#ff8a5c',tesla:'#4fe8ff',ion:'#d18bff',arty:'#e6c36a',mortar:'#a8c7a0',sand:'#c5ad77'};
 const color=colors[type]||'#4fc3ff';
 ctx.save();
 ctx.translate(24,24);
 ctx.fillStyle='#08170f';
 ctx.strokeStyle='#3d6b4a';
 ctx.lineWidth=2;
 ctx.fillRect(-13,8,26,8);
 ctx.strokeRect(-13,8,26,8);
 ctx.fillStyle='#183323';
 ctx.fillRect(-9,4,18,7);
 ctx.strokeStyle=color;
 ctx.fillStyle='#10281b';
 ctx.lineWidth=2;
 if(type==='mine'||type==='sand'){
  ctx.beginPath();ctx.arc(0,1,10,0,Math.PI*2);ctx.fill();ctx.stroke();
  if(type==='mine'){ctx.fillStyle='#ff6b5a';ctx.fillRect(-2,-2,4,4);}
  else {ctx.fillStyle=color;ctx.fillRect(-8,-2,6,5);ctx.fillRect(2,-2,6,5);}
 }else{
  ctx.beginPath();ctx.arc(0,1,10,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.save();
  ctx.rotate(time*0.003);
  ctx.fillStyle=color;
  ctx.fillRect(-3,-19,6,20);
  ctx.fillRect(-5,-19,10,4);
  ctx.restore();
  ctx.fillStyle='#d8f5c8';
  ctx.fillRect(-2,-1,4,4);
 }
 ctx.restore();
}
function animateTurret(time){
 drawLoadingTurret(time);
 animationFrame=requestAnimationFrame(animateTurret);
}
if(turretCtx)animationFrame=requestAnimationFrame(animateTurret);
function finishLoading(){
 if(loading)loading.classList.add('hidden');
 cancelAnimationFrame(animationFrame);
}
function failLoading(error){
 console.error('Frontline Operation failed to load:',error);
 if(loading){
  loading.classList.add('error');
  setLoadingStatus('Loading failed: '+(error&&error.message?error.message:String(error)));
 }
}
function dataUrl(path){
 const url=new URL(path,dataRoot);
 url.searchParams.set('v',DATA_VERSION);
 return url;
}
async function loadNode(node,path='data'){
 if(typeof node==='string'){
  const label=path+'/'+node;
  setLoadingStatus('Loading: '+label);
  const response=await fetch(dataUrl(node),{cache:'no-store'});
  if(!response.ok)throw new Error('Could not load '+label+': '+response.status);
  const data=await response.json().catch(error=>{throw new Error('Invalid JSON in '+label+': '+error.message);});
  markLoaded(label);
  return data;
 }
 if(node&&typeof node==='object'){
  const pairs=await Promise.all(Object.entries(node).map(async([key,value])=>[key,await loadNode(value,path+'/'+key)]));
  return Object.fromEntries(pairs);
 }
 throw new Error('Invalid data manifest entry at '+path+'.');
}
function validateUpgradeRegistry(registry){
 if(!registry||registry.version!==1||!registry.towers||typeof registry.towers!=='object')throw new Error('Invalid upgrade registry header.');
 for(const [tower,definition] of Object.entries(registry.towers)){
  if(!definition.paths||typeof definition.paths!=='object')throw new Error('Missing upgrade paths for '+tower+'.');
  const expectedPaths=tower==='rifle'?['A','B','C','D']:['A','B','C'];
  const expectedTiers=tower==='rifle'?5:4;
  for(const path of expectedPaths){
   const branch=definition.paths[path];
   if(!branch||typeof branch.name!=='string'||!Array.isArray(branch.upgrades)||branch.upgrades.length!==expectedTiers)throw new Error('Invalid '+path+' upgrade path for '+tower+'.');
   for(let i=0;i<branch.upgrades.length;i++){
    const upgrade=branch.upgrades[i];
    if(upgrade.path!==path||upgrade.tier!==i+1||typeof upgrade.name!=='string'||typeof upgrade.description!=='string'||!upgrade.description||!Number.isFinite(upgrade.cost)||upgrade.cost<0||!upgrade.effects||typeof upgrade.effects!=='object'||!upgrade.modifiers||typeof upgrade.modifiers!=='object')throw new Error('Invalid '+path+' tier '+(i+1)+' upgrade for '+tower+'.');
   }
  }
 }
}
try{
 setLoadingStatus('Loading: data/manifest.json');
 const manifestResponse=await fetch(dataUrl('manifest.json'),{cache:'no-store'});
 if(!manifestResponse.ok)throw new Error('Could not load data manifest: '+manifestResponse.status);
 const manifest=await manifestResponse.json();
 total=countFiles(manifest)+1+scripts.length;
 markLoaded('data/manifest.json');
 const gameData=await loadNode(manifest);
 if(!gameData.BALANCE||!gameData.TYPES||!gameData.ETYPES||!gameData.WIKI)throw new Error('Game data is incomplete.');
 validateUpgradeRegistry(gameData.UPGRADE_REGISTRY);
 window.GAME_DATA=gameData;
 for(const file of scripts){
  setLoadingStatus('Loading: js/'+file);
  await new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=new URL('./'+file,import.meta.url).href;
   script.onload=()=>{markLoaded('js/'+file);resolve();};
   script.onerror=()=>reject(new Error('Could not load js/'+file));
   document.body.appendChild(script);
  });
 }
 setProgress();
 finishLoading();
}catch(error){failLoading(error);}
