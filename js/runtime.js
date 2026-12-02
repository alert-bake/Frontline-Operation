// Browser lifecycle and input. Loaded in order by index.html.
// Standalone browser loop. Host lifecycle callbacks are not needed on GitHub Pages.
let running = false,
  raf = 0,
  last = 0,
  spd = 1,
  fps = 0,
  fpsFrames = 0,
  fpsStamp = 0;
// Browser animation loop: update gameplay with a capped delta, then render the latest state.
function loop(t) {
  if (!running) {
    raf = 0;
    return;
  }
  raf = requestAnimationFrame(loop);
  const dt = Math.min(0.033, (t - last) / 1000);
  last = t;
  fpsFrames++;
  if (t - fpsStamp >= 500) {
    fps = Math.round((fpsFrames * 1000) / Math.max(1, t - fpsStamp));
    fpsFrames = 0;
    fpsStamp = t;
  }
  if (!inMenu) update(dt * spd);
  render();
}
const startLoop = () => {
    if (raf) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  },
  stopLoop = () => {
    running = false;
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (sets.pauseHidden) stopLoop();
    if (AC && AC.state === 'running') AC.suspend();
  } else {
    if (AC && AC.state === 'suspended' && !inMenu) AC.resume();
    startLoop();
  }
});
// input
// Switch input/layout styling between touch-first and mouse/keyboard presentation.
function setUI(touch) {
  if (sets.inputMode === 'touch') touch = true;
  else if (sets.inputMode === 'desktop') touch = false;
  const pc = !touch;
  if (document.body.classList.contains('pc') !== pc) {
    document.body.classList.toggle('pc', pc);
    resize();
  }
  if (typeof applySettings === 'function') applySettings();
}
setUI(
  'ontouchstart' in window || navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches
);
if (typeof applySettings === 'function') applySettings();
addEventListener('pointerdown', (e) => {
  if (e.button === 0) setUI(e.pointerType !== 'mouse');
  initAudio();
});
$('controls').addEventListener('click', (e) => {
  const auto = e.target.closest('#auto-select-toggle');
  if (auto) {
    if (!S.sel || S.sel === 'air') return;
    sets.autoDeselect = sets.autoDeselect ? 0 : 1;
    mset();
    uiCache = '';
    updUI();
    tone(560, 0.05, 'square', 0.06);
    return;
  }
  const button = e.target.closest('.tower-btn');
  if (button) select(button.dataset.t);
});
// Convert pointer coordinates from the viewport into board column/row indices.
function cellAt(e) {
  return { c: Math.floor((e.clientX - OX) / CS), r: Math.floor((e.clientY - OY) / CS) };
}
cv.addEventListener(
  'pointerdown',
  (e) => {
    e.preventDefault();
    const p = cellAt(e);
    if (SB.on && SB.lane && p.c >= 0 && p.c < COLS && p.r >= 0 && p.r < S.frontier) {
      spawn(SB.sel, p.c, p.r + 0.5);
      tone(300, 0.08, 'square', 0.05, 1);
      return;
    }
    if (p.c >= 0 && p.c < COLS && p.r >= 0 && p.r < ROWS) {
      S.cur = p;
      place(p.c, p.r);
    }
  },
  { passive: false }
);
cv.addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType !== 'mouse') return;
    const p = cellAt(e);
    if (p.c >= 0 && p.c < COLS && p.r >= 0 && p.r < ROWS) S.cur = p;
  },
  { passive: false }
);
cv.addEventListener('pointerup', (e) => e.preventDefault(), { passive: false });
cv.addEventListener('pointercancel', (e) => e.preventDefault(), { passive: false });
cv.addEventListener('contextmenu', (e) => e.preventDefault());
const keys = {},
  GAME = [
    'Space',
    'Enter',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'KeyW',
    'KeyA',
    'KeyS',
    'KeyD',
    'KeyH',
    'Digit1',
    'Digit2',
    'Digit3',
    'Digit4',
    'Digit5',
    'Digit6',
    'Digit7',
    'Digit8',
    'Digit9',
    'Digit0',
  ];
addEventListener('keydown', (e) => {
  if (e.metaKey || e.altKey || e.ctrlKey || e.target.tagName === 'INPUT') return;
  if (GAME.includes(e.code)) e.preventDefault();
  setUI(false);
  initAudio();
  if (inMenu) {
    if (
      e.code === 'Enter' &&
      $('wiki').style.display !== 'block' &&
      $('menu').firstChild &&
      $('menu').querySelector('[data-a="play"]')
    )
      menuView('play');
    return;
  }
  keys[e.code] = 1;
  if (e.repeat && !e.code.startsWith('Arrow')) return;
  const cu = S.cur,
    m = {
      ArrowUp: [0, -1],
      KeyW: [0, -1],
      ArrowDown: [0, 1],
      KeyS: [0, 1],
      ArrowLeft: [-1, 0],
      KeyA: [-1, 0],
      ArrowRight: [1, 0],
      KeyD: [1, 0],
    }[e.code];
  if (m) {
    cu.c = Math.max(0, Math.min(COLS - 1, cu.c + m[0]));
    cu.r = Math.max(0, Math.min(ROWS - 1, cu.r + m[1]));
  } else if (e.code === 'Space' || e.code === 'Enter') place(cu.c, cu.r);
  else if ({ KeyZ: 1, KeyX: 1, KeyC: 1 }[e.code])
    select({ KeyZ: 'cannon', KeyX: 'ion', KeyC: 'mortar' }[e.code]);
  else {
    const i = [
      'Digit1',
      'Digit2',
      'Digit3',
      'Digit4',
      'Digit5',
      'Digit6',
      'Digit7',
      'Digit8',
      'Digit9',
      'Digit0',
    ].indexOf(e.code);
    if (i >= 0)
      select(
        ['rifle', 'sand', 'arty', 'air', 'mg', 'mine', 'depot', 'sniper', 'flame', 'tesla'][i]
      );
  }
});
addEventListener('keyup', (e) => {
  delete keys[e.code];
});
// Prevent held movement keys from sticking after focus or visibility changes.
const clearKeys = () => {
  for (const k in keys) delete keys[k];
};
addEventListener('blur', clearKeys);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearKeys();
});
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 100));
spd = +sets.startSpeed || 1;
$('ff').textContent = '▶ ' + spd + 'x';
resize();
reset();
menuView('main');
render();
startLoop();
