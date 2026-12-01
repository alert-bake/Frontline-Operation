// Menus, settings and menu input. Loaded in order by index.html.
const MT = UI_TEXT.menu;
// Render a menu screen by replacing the menu container with the selected view.
function menuView(v) {
  const m = $('menu');
  inMenu = true;
  m.style.display = 'flex';
  if (v === 'play') {
    const rep = hasRun;
    m.innerHTML =
      '<div class="mt sm">' +
      MT.modeSelect +
      '</div>' +
      Object.keys(MODES)
        .map((k) => {
          const d = MODES[k];
          return (
            '<div class="mode" data-m="' +
            k +
            '" style="border-color:' +
            d.col +
            ';background:' +
            d.col +
            '22"><b style="color:' +
            d.col +
            '">' +
            d.name +
            '</b><span>' +
            d.desc +
            '</span><small>' +
            (rep
              ? armed === k
                ? MT.replaceRun
                : MT.newRun
              : fmt(MT.lanesBest, { lanes: d.cols, best: best })) +
            '</small></div>'
          );
        })
        .join('') +
      '<div class="mode" data-sb="1" style="border-color:#ffd85a;background:#ffd85a22"><b style="color:#ffd85a">' +
      fmt(MT.sandboxLabel, { state: SB.want ? MT.sandboxOn : MT.sandboxOff }) +
      '</b><span>' +
      MT.sandboxDescription +
      '</span></div>' +
      '<button class="mb" data-a="main">' +
      MT.back +
      '</button>';
    return;
  }
  if (v === 'settings')
    m.innerHTML =
      '<div class="mt sm">' +
      MT.settings +
      '</div><div class="sr"><label>' +
      MT.particleMax +
      ' <b id="v_pmax">' +
      sets.pmax +
      '</b></label><input type="range" data-k="pmax" min="60" max="240" step="30" value="' +
      sets.pmax +
      '"><label>' +
      MT.sfxVolume +
      ' <b id="v_vol">' +
      sets.vol +
      '%</b></label><input type="range" data-k="vol" min="0" max="100" step="5" value="' +
      sets.vol +
      '"><button class="mb" data-t="shake">' +
      MT.screenShake +
      ' <b>' +
      (sets.shake ? MT.sandboxOn : MT.sandboxOff) +
      '</b></button><button class="mb" data-t="pop">' +
      MT.damagePopups +
      ' <b>' +
      (sets.pop ? MT.sandboxOn : MT.sandboxOff) +
      '</b></button><button class="mb" data-t="flash">' +
      MT.hitFlash +
      ' <b>' +
      (sets.flash ? MT.sandboxOn : MT.sandboxOff) +
      '</b></button><button class="mb" data-t="hpbar">' +
      MT.enemyHealthBars +
      ' <b>' +
      (sets.hpbar ? MT.sandboxOn : MT.sandboxOff) +
      '</b></button><button class="mb" data-t="scan">' +
      MT.scanlines +
      ' <b>' +
      (sets.scan ? MT.sandboxOn : MT.sandboxOff) +
      '</b></button><button class="mb" data-t="vig">' +
      MT.vignette +
      ' <b>' +
      (sets.vig ? MT.sandboxOn : MT.sandboxOff) +
      '</b></button><button class="mb" data-t="dpr">' +
      MT.graphicsQuality +
      ' <b>' +
      UI_TEXT.graphics[sets.dpr] +
      '</b></button></div><button class="mb" data-a="main">' +
      MT.back +
      '</button>';
  else
    m.innerHTML =
      '<div class="mt">' +
      MT.title +
      '</div><div class="ms">' +
      MT.tagline +
      '</div>' +
      (hasRun
        ? '<button class="mb big" data-a="start">' +
          fmt(MT.resume, { wave: S.wave }) +
          '</button><button class="mb" data-a="play">' +
          MT.newRunButton +
          '</button>'
        : '<button class="mb big" data-a="play">' + MT.play + '</button>') +
      '<button class="mb" data-a="settings">' +
      MT.settingsButton +
      '</button><button class="mb" data-a="wiki">' +
      MT.wikiButton +
      '</button><div class="ms">' +
      fmt(MT.bestWave, { wave: best }) +
      '</div>';
}
// Start a run, optionally resetting state before entering gameplay.
function startPlay(fresh) {
  $('menu').style.display = 'none';
  inMenu = false;
  if (fresh || !hasRun) {
    reset();
  }
  hasRun = true;
}
$('menu').addEventListener('click', (e) => {
  const t = e.target.closest('[data-t]');
  if (t) {
    const k = t.dataset.t;
    sets[k] = k === 'dpr' ? (sets.dpr === 1 ? 1.5 : sets.dpr === 1.5 ? 2 : 1) : sets[k] ? 0 : 1;
    mset();
    if (k === 'dpr' || k === 'scan') resize();
    menuView('settings');
    return;
  }
  if (e.target.closest('[data-sb]')) {
    SB.want = !SB.want;
    menuView('play');
    return;
  }
  const md = e.target.closest('[data-m]');
  if (md) {
    const k = md.dataset.m;
    if (hasRun && armed !== k) {
      armed = k;
      menuView('play');
      return;
    }
    armed = '';
    mode = k;
    startPlay(true);
    return;
  }
  const a = e.target.closest('[data-a]');
  if (!a) return;
  armed = '';
  const v = a.dataset.a;
  if (v === 'start') startPlay();
  else if (v === 'wiki') openWiki(true);
  else menuView(v);
});
$('menu').addEventListener('input', (e) => {
  const k = e.target.dataset.k;
  if (!k) return;
  sets[k] = +e.target.value;
  $('v_' + k).textContent = sets[k] + (k === 'vol' ? '%' : '');
  mset();
  if (k === 'vol') tone(660, 0.08, 'square', 0.12);
});
$('mn').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  menuView('main');
});
// Cycle the simulation speed multiplier without changing the render frame rate.
function toggleSpeed() {
  spd = spd === 1 ? 2 : spd === 2 ? 3 : 1;
  $('ff').textContent = '▶ ' + spd + 'x';
  tone(500 + spd * 100, 0.05, 'square', 0.06);
}
$('wv').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (S.breakT > 0.2) {
    S.breakT = 0.1;
    tone(600, 0.08, 'square', 0.08);
  }
});
$('ff').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  toggleSpeed();
});
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') {
    if (e.code === 'Escape') openWiki(false);
    return;
  }
  if (e.code === 'KeyH') openWiki(!wikiOn);
  else if (e.code === 'KeyF') toggleSpeed();
  else if (e.code === 'Escape') {
    if (wikiOn) openWiki(false);
    else menuView('main');
    S.pick = null;
    drawUp();
  } else if ((e.code === 'KeyQ' || e.code === 'KeyE' || e.code === 'KeyR') && S.pick) {
    const u = S.cells[S.pick.r][S.pick.c];
    if (u && UP[u.t]) buy(u, e.code === 'KeyE' ? 1 : e.code === 'KeyR' ? 2 : 0);
  }
});
