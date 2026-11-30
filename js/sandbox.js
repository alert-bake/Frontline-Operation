// Sandbox controls. Loaded in order by index.html.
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
const mset=()=>{store.setItem('flc_set',JSON.stringify(sets));if(MG)MG.gain.value=false?0:sets.vol/100;};
const QN={1:'LOW',1.5:'MEDIUM',2:'HIGH'};
