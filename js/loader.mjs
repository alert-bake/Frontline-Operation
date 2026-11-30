// Loads static JSON before the classic game scripts.
const response=await fetch(new URL('../data/game.json',import.meta.url));
if(!response.ok)throw new Error('Could not load game data: '+response.status);
const gameData=await response.json();
if(!gameData||!gameData.BALANCE||!gameData.TYPES||!gameData.ETYPES)throw new Error('Game data is incomplete.');
window.GAME_DATA=gameData;
const scripts=['data.js','engine.js','actions.js','wiki.js','sandbox.js','menu.js','simulation.js','render.js','runtime.js'];
for(const file of scripts){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('./'+file,import.meta.url).href;script.onload=resolve;script.onerror=()=>reject(new Error('Could not load '+file));document.body.appendChild(script);});}
