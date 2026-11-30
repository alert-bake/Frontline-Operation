// Loads the data tree before the ordered classic game scripts.
const dataRoot=new URL('../data/',import.meta.url);
async function loadNode(node){
 if(typeof node==='string'){
  const response=await fetch(new URL(node,dataRoot));
  if(!response.ok)throw new Error('Could not load data/'+node+': '+response.status);
  return response.json();
 }
 if(node&&typeof node==='object'){
  const pairs=await Promise.all(Object.entries(node).map(async([key,value])=>[key,await loadNode(value)]));
  return Object.fromEntries(pairs);
 }
 throw new Error('Invalid data manifest entry.');
}
const manifestResponse=await fetch(new URL('manifest.json',dataRoot));
if(!manifestResponse.ok)throw new Error('Could not load data manifest: '+manifestResponse.status);
const parts=await loadNode(await manifestResponse.json());
const gameData={BALANCE:parts.BALANCE,...parts.TOWERS,...parts.ENEMIES,...parts.MODES,...parts.WAVES,...parts.PROGRESSION,...parts.UI,WIKI:{...parts.WIKI.strategies,...parts.WIKI.reference}};
if(!gameData.BALANCE||!gameData.TYPES||!gameData.ETYPES)throw new Error('Game data is incomplete.');
window.GAME_DATA=gameData;
const scripts=['data.js','engine.js','actions.js','wiki.js','sandbox.js','menu.js','simulation.js','render.js','runtime.js'];
for(const file of scripts){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('./'+file,import.meta.url).href;script.onload=resolve;script.onerror=()=>reject(new Error('Could not load '+file));document.body.appendChild(script);});}
