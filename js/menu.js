// Menus, settings and menu input. Loaded in order by index.html.
const MT = UI_TEXT.menu;
let settingsTab = 'graphics';
let debugTab = 'gameplay';
function setDebugWave(value) {
  const wave = Math.max(1, Math.min(9999, Math.floor(Number(value) || 1)));
  if (!S) { DEBUG_CHEATS.pendingWave = wave; return; }
  S.wave = wave - 1;
  S.enemies = [];
  S.shells = [];
  S.toSpawn = [];
  S.over = 0;
  if (S.hq <= 0) S.hq = HQ_MAX;
  fx.length = 0;
  texts.length = 0;
  S.breakT = 0;
  S.mod = '';
  startWave();
  updUI();
}
function resetSettings() {
  settingsTab = 'graphics';
  debugTab = 'gameplay';
  const previousCheats = { ...DEBUG_CHEATS };
  Object.assign(DEBUG_CHEATS, {
    ignoreCrosspath: false, attackSpeed: 1, damage: 1, range: 1,
    enemyHealth: 1, enemySpeed: 1, supply: 1, enemyArmor: 1,
    enemyCount: 1, hqDamage: 1, pendingWave: 0,
  });
  if (S) {
    for (const enemy of S.enemies) {
      if (previousCheats.enemyHealth > 0) { enemy.hp /= previousCheats.enemyHealth; enemy.max /= previousCheats.enemyHealth; }
      if (previousCheats.enemySpeed > 0) enemy.spd /= previousCheats.enemySpeed;
      if (previousCheats.enemyArmor > 0) enemy.armor /= previousCheats.enemyArmor;
      if (previousCheats.damage > 0 && enemy.burn > 0) enemy.bd /= previousCheats.damage;
    }
  }
  Object.assign(sets, SET_DEF);
  mset();
  uiCache = '';
  updUI();
  setUI(sets.inputMode === 'touch' || (sets.inputMode === 'auto' && ('ontouchstart' in window || navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches)));
  if (MG) MG.gain.value = sets.vol / 100;
  applySettings();
  resize();
  menuView('settings');
}
function applySettings() {
  document.body.classList.toggle('large-text', !!sets.largeText);
  document.body.classList.toggle('high-contrast', !!sets.highContrast);
  document.body.classList.toggle('large-touch', !!sets.largeTouch);
  $('keys').style.display = !inMenu && sets.keyHints && document.body.classList.contains('pc') ? 'block' : 'none';
}
// Render a menu screen by replacing the menu container with the selected view.
function menuView(v) {
  const m = $('menu');
  m.classList.toggle('settings-view', v === 'settings');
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
  if (v === 'settings') {
    const tabs = [
      ['graphics', 'GRAPHICS'], ['audio', 'AUDIO'], ['accessibility', 'ACCESSIBILITY'],
      ['controls', 'CONTROLS'], ['gameplay', 'GAMEPLAY'], ['interface', 'INTERFACE']
    ];
    if (sets.debugTools) tabs.push(['debug', 'DEBUG']);
    const toggle = (key, label, desc) =>
      '<button class="mb stoggle" data-t="' + key + '" aria-label="' + label + '"><span><b>' + label +
      '</b><small>' + desc + '</small></span><strong>' + (sets[key] ? 'ON' : 'OFF') + '</strong></button>';
    const slider = (key, label, min, max, step, suffix) =>
      '<label class="slabel" for="setting_' + key + '">' + label + ' <b id="v_' + key + '">' + sets[key] + (suffix || '') +
      '</b></label><input class="srange" id="setting_' + key + '" aria-label="' + label + '" type="range" data-k="' + key + '" min="' + min +
      '" max="' + max + '" step="' + step + '" value="' + sets[key] + '">';
    let body = '';
    if (settingsTab === 'graphics') {
      body = slider('pmax', 'Particle limit', 60, 240, 30, '') +
        toggle('shake', 'Screen shake', 'Camera movement on impacts') +
        toggle('pop', 'Damage and supply popups', 'Floating combat text') +
        toggle('flash', 'Hit and strike flash', 'Full-screen impact flash') +
        toggle('hpbar', 'Enemy health bars', 'Show damaged enemy health') +
        toggle('scan', 'Scanlines', 'Background CRT effect') +
        toggle('vig', 'Screen vignette', 'Darkened screen edges') +
        toggle('rtx', 'RTX mode', 'Fake RTX: adds bloom lighting only, not ray tracing') +
        '<button class="mb" data-t="dpr"><span><b>Graphics quality</b><small>Canvas resolution</small></span><strong>' +
        ({1:'LOW',1.5:'MEDIUM',2:'HIGH'}[sets.dpr] || 'MEDIUM') + ' ↻</strong></button>';
    } else if (settingsTab === 'audio') {
      body = slider('vol', 'Sound effects volume', 0, 100, 5, '%') +
        '<p class="snote">Game sounds currently share one volume channel.</p>';
    } else if (settingsTab === 'accessibility') {
      body = toggle('reduceMotion', 'Reduce motion', 'Reduce camera shake and impact movement') +
        toggle('reduceFlash', 'Reduce flashing', 'Suppress full-screen flashes') +
        toggle('largeText', 'Larger interface text', 'Increase menu and HUD text size') +
        toggle('highContrast', 'High contrast', 'Strengthen interface borders and text') +
        toggle('largeTouch', 'Larger touch targets', 'Make tower buttons easier to tap');
    } else if (settingsTab === 'controls') {
      body = '<button class="mb" data-t="inputMode"><span><b>Input preference</b><small>Choose the control layout</small></span><strong>' +
        ({auto:'AUTO',touch:'TOUCH',desktop:'DESKTOP'}[sets.inputMode] || 'AUTO') + ' ↻</strong></button>' +
        '<p class="snote">Keyboard shortcuts remain available on desktop. Custom keybinds are not implemented yet.</p>';
    } else if (settingsTab === 'gameplay') {
      body = '<button class="mb" data-t="startSpeed"><span><b>Starting simulation speed</b><small>Speed applied when a run begins</small></span><strong>' +
        sets.startSpeed + 'x ↻</strong></button>' +
        toggle('pauseHidden', 'Pause when tab is hidden', 'Stop simulation when switching apps or tabs') +
        toggle('autoDeselect', 'Deselect after placement', 'Return to no tower selection after placing') +
        '<p class="snote">The in-game speed button still cycles through 1x, 2x and 3x.</p>';
    } else if (settingsTab === 'debug') {
      const debugTabs = [['gameplay', 'GAMEPLAY'], ['diagnostics', 'DIAGNOSTICS'], ['misc', 'MISC']];
      const cheatSlider = (key, label, min, max, step) =>
        '<label class="slabel" for="debug-' + key + '">' + label + ' <b id="debug-value-' + key + '">' + DEBUG_CHEATS[key] + 'x</b></label>' +
        '<input class="srange" id="debug-' + key + '" data-cheat="' + key + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + DEBUG_CHEATS[key] + '">';
      let debugBody = '';
      if (debugTab === 'gameplay') {
        debugBody = '<div class="debug-tool"><b>SET WAVE</b><small>Jump directly to a wave. Current run enemies and queued spawns are cleared.</small>' +
          '<div class="debug-inline"><input id="debug-wave-value" type="number" min="1" max="9999" step="1" value="' + (S ? Math.max(1, S.wave) : DEBUG_CHEATS.pendingWave || 1) + '">' +
          '<button class="mb" data-set-wave="1">SET WAVE</button></div></div>' +
          '<div class="debug-tool"><b>CROSSPATH OVERRIDE</b><small>Allows every upgrade path to reach tier 5 simultaneously. Yes, 5-5-5-5.</small>' +
          '<button class="mb stoggle" data-cheat-toggle="ignoreCrosspath"><span><b>Ignore crosspath restrictions</b><small>Disable the normal crosspath lock.</small></span><strong>' + (DEBUG_CHEATS.ignoreCrosspath ? 'ON' : 'OFF') + '</strong></button></div>' +
          '<div class="debug-tool"><b>GLOBAL GAMEPLAY MULTIPLIERS</b><small>Most changes apply immediately. Enemy count affects waves started after changing it.</small>' +
          cheatSlider('attackSpeed', 'Global attack speed', 0.1, 10, 0.1) +
          cheatSlider('damage', 'Global tower damage', 0.1, 10, 0.1) +
          cheatSlider('range', 'Global tower range', 0.25, 4, 0.05) +
          cheatSlider('enemyHealth', 'Enemy health', 0.1, 10, 0.1) +
          cheatSlider('enemySpeed', 'Enemy movement speed', 0.1, 5, 0.1) +
          cheatSlider('enemyArmor', 'Enemy armor', 0.1, 5, 0.1) +
          cheatSlider('enemyCount', 'Enemies per wave', 0.1, 3, 0.1) +
          cheatSlider('hqDamage', 'Enemy HQ damage', 0.1, 5, 0.1) +
          cheatSlider('supply', 'Supply gain', 0, 10, 0.1) + '</div>';
      } else if (debugTab === 'diagnostics') {
        debugBody = '<div class="debug-tool"><b>FAKE LOADING SCREEN</b><small>Load fake objects at a controlled rate to test progress UI and frame pacing.</small>' +
          '<label class="slabel" for="debug-load-count">Object count <b id="debug-load-count-value">1000</b></label><input class="srange" id="debug-load-count" type="range" min="10" max="1000" step="10" value="1000">' +
          '<label class="slabel" for="debug-load-speed">Objects per second <b id="debug-load-speed-value">50</b></label><input class="srange" id="debug-load-speed" type="range" min="1" max="250" step="1" value="50">' +
          '<button class="mb" data-debug="loading">RUN LOADING TEST</button></div>' +
          '<div class="debug-tool"><b>ASSET DUMP</b><small>Checks registered images for load and decode integrity. Normal mode renders each image for inspection; accelerated mode skips rendering and processes assets as fast as possible.</small><label class="debug-check"><input id="debug-accelerated-dump" type="checkbox"> <span><strong>Accelerated Dumping</strong><small>Skip visual rendering and remove the one-second delay.</small></span></label><button class="mb" data-debug="assets">START ASSET DUMP</button></div>' +
          '<div class="debug-tool"><b>CANVAS STRESS TEST</b><small>Draw moving shapes on an isolated test canvas.</small>' +
          '<label class="slabel" for="debug-stress-count">Draw operations <b id="debug-stress-count-value">2000</b></label><input class="srange" id="debug-stress-count" type="range" min="100" max="10000" step="100" value="2000">' +
          '<button class="mb" data-debug="stress">RUN CANVAS TEST</button></div>' +
          '<button class="mb" data-debug="diagnostics">SHOW RUNTIME DIAGNOSTICS</button>' +
          '<p class="snote">These tests use isolated diagnostic surfaces and do not intentionally modify the game board.</p>';
      } else {
        debugBody = toggle('forceLegacySkins', 'Force Legacy Skins', 'Forces use of old turret assets when available.') +
          '<p class="snote">Miscellaneous developer switches live here. Gameplay cheats are under Gameplay; renderer and performance tests are under Diagnostics.</p>';
      }
      body = '<div class="debug-stab">' + debugTabs.map(([key, label]) =>
        '<button class="s-tab debug-subtab' + (debugTab === key ? ' on' : '') + '" data-debug-tab="' + key + '" aria-pressed="' + (debugTab === key) + '">' + label + '</button>'
      ).join('') + '</div>' + debugBody;
    } else if (settingsTab === 'interface') {
      body = toggle('keyHints', 'Keyboard hints', 'Show desktop shortcut reminders') +
        toggle('showFPS', 'Performance counter', 'Display approximate frames per second') +
        toggle('debugTools', 'Debug Tools', 'Enables debug tab with certain shenanigans') +
        toggle('tinyFishCompatibility', 'Tiny Fish Compatibility', 'Adds invisible HTML DOM underlays beneath the canvas for browser automation.') +
        '<p class="snote">The HUD and tower controls remain visible during gameplay.</p>';
    } else {
      body = toggle('keyHints', 'Keyboard hints', 'Show desktop shortcut reminders') +
        toggle('showFPS', 'Performance counter', 'Display approximate frames per second');
    }
    m.innerHTML = '<div class="mt sm">SETTINGS</div><div class="stab">' +
      tabs.map(([key, label]) => '<button class="s-tab' + (settingsTab === key ? ' on' : '') +
      '" data-tab="' + key + '" aria-pressed="' + (settingsTab === key) + '">' + label + '</button>').join('') +
      '</div><div class="sr">' + body + '</div><button class="mb s-reset" data-reset="1">RESET ALL SETTINGS</button><button class="mb s-back" data-a="main">‹ BACK</button>';
    const activeTab = m.querySelector('.s-tab.on');
    if (activeTab) activeTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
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
  spd = +sets.startSpeed || 1;
  $('ff').textContent = '▶ ' + spd + 'x';
  $('menu').style.display = 'none';
  inMenu = false;
  applySettings();
  if (fresh || !hasRun) {
    reset();
    if (DEBUG_CHEATS.pendingWave > 0) {
      const pendingWave = DEBUG_CHEATS.pendingWave;
      DEBUG_CHEATS.pendingWave = 0;
      S.wave = pendingWave - 1;
      startWave();
    }
  }
  hasRun = true;
}
$('menu').addEventListener('click', (e) => {
  const debugAction = e.target.closest('[data-debug]');
  if (debugAction && window.FO_DEBUG) { window.FO_DEBUG.run(debugAction.dataset.debug); return; }
  const debugSubtab = e.target.closest('[data-debug-tab]');
  if (debugSubtab) { debugTab = debugSubtab.dataset.debugTab; menuView('settings'); return; }
  const cheatToggle = e.target.closest('[data-cheat-toggle]');
  if (cheatToggle) { const key = cheatToggle.dataset.cheatToggle; DEBUG_CHEATS[key] = !DEBUG_CHEATS[key]; menuView('settings'); return; }
  if (e.target.closest('[data-set-wave]')) { setDebugWave($('debug-wave-value')?.value); menuView('settings'); return; }
  if (e.target.closest('[data-reset]')) { resetSettings(); return; }
  const t = e.target.closest('[data-t]');
  if (e.target.closest('[data-tab]')) {
    settingsTab = e.target.closest('[data-tab]').dataset.tab;
    menuView('settings');
    return;
  }
  if (t) {
    const k = t.dataset.t;
    if (k === 'dpr') sets.dpr = sets.dpr === 1 ? 1.5 : sets.dpr === 1.5 ? 2 : 1;
    else if (k === 'inputMode') sets.inputMode = ({auto:'touch',touch:'desktop',desktop:'auto'}[sets.inputMode] || 'auto');
    else if (k === 'startSpeed') sets.startSpeed = sets.startSpeed === 1 ? 2 : sets.startSpeed === 2 ? 3 : 1;
    else sets[k] = sets[k] ? 0 : 1;
    mset();
    if (k === 'tinyFishCompatibility' && typeof syncDomUnderlayState === 'function') syncDomUnderlayState();
    if (k === 'autoDeselect') { uiCache = ''; updUI(); }
    applySettings();
    if (k === 'inputMode') setUI(sets.inputMode === 'touch' || (sets.inputMode === 'auto' && ('ontouchstart' in window || navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches)));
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
  const cheat = e.target.dataset.cheat;
  if (cheat && Object.prototype.hasOwnProperty.call(DEBUG_CHEATS, cheat)) {
    const previous = DEBUG_CHEATS[cheat];
    DEBUG_CHEATS[cheat] = Math.max(Number(e.target.min), Math.min(Number(e.target.max), Number(e.target.value)));
    if (S && previous > 0 && cheat === 'enemyHealth') {
      const ratio = DEBUG_CHEATS.enemyHealth / previous;
      for (const enemy of S.enemies) { enemy.hp *= ratio; enemy.max *= ratio; }
    } else if (S && previous > 0 && cheat === 'enemySpeed') {
      const ratio = DEBUG_CHEATS.enemySpeed / previous;
      for (const enemy of S.enemies) enemy.spd *= ratio;
    } else if (S && previous > 0 && cheat === 'enemyArmor') {
      const ratio = DEBUG_CHEATS.enemyArmor / previous;
      for (const enemy of S.enemies) enemy.armor *= ratio;
    } else if (S && previous > 0 && cheat === 'damage') {
      const ratio = DEBUG_CHEATS.damage / previous;
      for (const enemy of S.enemies) if (enemy.burn > 0 && enemy.bd > 0) enemy.bd *= ratio;
    }
    const output = $('debug-value-' + cheat);
    if (output) output.textContent = String(Number(DEBUG_CHEATS[cheat].toFixed(2))) + 'x';
    return;
  }
  const k = e.target.dataset.k;
  if (!k) return;
  sets[k] = +e.target.value;
  $('v_' + k).textContent = sets[k] + (k === 'vol' ? '%' : '');
  mset();
  if (k === 'vol') {
    if (MG) MG.gain.value = sets.vol / 100;
    tone(660, 0.08, 'square', 0.12);
  }
  applySettings();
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

$('menu').addEventListener('input', (e) => {
  const pairs = { 'debug-load-count': 'debug-load-count-value', 'debug-load-speed': 'debug-load-speed-value', 'debug-stress-count': 'debug-stress-count-value' };
  const target = pairs[e.target.id];
  if (target) { const output = $(target); if (output) output.textContent = e.target.value; }
});
