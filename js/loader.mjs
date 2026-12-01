// Loads the data tree before the ordered classic game scripts.
// Bump this when publishing data changes so browsers cannot keep stale JSON.
const DATA_VERSION='1.0.0';
const loading=document.getElementById('loading');
const loadingStatus=document.getElementById('loading-status');
function setLoadingStatus(message){if(loadingStatus)loadingStatus.textContent=message;}
function finishLoading(){if(loading)loading.classList.add('hidden');}
function failLoading(error){if(loading){loading.classList.add('error');setLoadingStatus('Loading failed: '+(error&&error.message?error.message:String(error)));const track=loading.querySelector('.loading-track');if(track)track.remove();}}
const dataRoot=new URL('../data/',import.meta.url);
function dataUrl(path){
 const url=new URL(path,dataRoot);
 url.searchParams.set('v',DATA_VERSION);
 return url;
}
async function loadNode(node){
 if(typeof node==='string'){
  const response=await fetch(dataUrl(node),{cache:'no-store'});
  if(!response.ok)throw new Error('Could not load data/'+node+': '+response.status);
  return response.json().catch(error=>{throw new Error('Invalid JSON in data/'+node+': '+error.message);});
 }
 if(node&&typeof node==='object'){
  const pairs=await Promise.all(Object.entries(node).map(async([key,value])=>[key,await loadNode(value)]));
  return Object.fromEntries(pairs);
 }
 throw new Error('Invalid data manifest entry.');
}
try{
setLoadingStatus('Loading game data...');
const manifestResponse=await fetch(dataUrl('manifest.json'),{cache:'no-store'});
if(!manifestResponse.ok)throw new Error('Could not load data manifest: '+manifestResponse.status);
const gameData=await loadNode(await manifestResponse.json());
if(!gameData.BALANCE||!gameData.TYPES||!gameData.ETYPES||!gameData.WIKI)throw new Error('Game data is incomplete.');
window.GAME_DATA=gameData;
const scripts=['data.js','engine.js','actions.js','waves.js','combat.js','wiki-icons.js','wiki.js','sandbox.js','menu.js','simulation.js','simulation-ui.js','render-assets.js','render.js','runtime.js'];
for(const file of scripts){setLoadingStatus('Loading '+file+'...');await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('./'+file,import.meta.url).href;script.onload=resolve;script.onerror=()=>reject(new Error('Could not load '+file));document.body.appendChild(script);});}
finishLoading();
}catch(error){console.error('Frontline Operation failed to load:',error);failLoading(error);}
