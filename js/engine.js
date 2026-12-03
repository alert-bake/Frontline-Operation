// Canvas, state, audio and layout. Loaded in order by index.html.
const cv = document.createElement('canvas');
document.body.prepend(cv);
const ctx = cv.getContext('2d');
const bgc = document.createElement('canvas'),
  bctx = bgc.getContext('2d');
let W = 0,
  H = 0,
  DPR = 1,
  CS = 30,
  OX = 0,
  OY = 0,
  topY = 60,
  botY = 60;
const $ = (id) => document.getElementById(id);
let best = +(store.getItem('flc_best') || 0);
const SET_DEF = {
  pmax: 120,
  vol: 50,
  shake: 1,
  pop: 1,
  dpr: 1.5,
  flash: 1,
  scan: 1,
  vig: 1,
  hpbar: 1,
  reduceMotion: 0,
  reduceFlash: 0,
  largeText: 0,
  highContrast: 0,
  largeTouch: 0,
  inputMode: 'auto',
  startSpeed: 1,
  keyHints: 1,
  pauseHidden: 1,
  autoDeselect: 0,
  showFPS: 0,
  rtx: 0,
  debugTools: 0,
  tinyFishCompatibility: 0,
  forceLegacySkins: 0,
};
const sets = Object.assign({}, SET_DEF);
try {
  Object.assign(sets, JSON.parse(store.getItem('flc_set') || '{}'));
} catch (e) {}
sets.pmax = Math.max(60, Math.min(240, +sets.pmax || 120));
sets.dpr = [1, 1.5, 2].includes(+sets.dpr) ? +sets.dpr : 1.5;
sets.vol = Math.max(0, Math.min(100, +sets.vol || 0));
sets.inputMode = ['auto', 'touch', 'desktop'].includes(sets.inputMode) ? sets.inputMode : 'auto';
sets.startSpeed = [1, 2, 3].includes(+sets.startSpeed) ? +sets.startSpeed : 1;
let S;
// Build a fresh run from the selected mode, then clear every transient visual/gameplay effect.
function reset() {
  COLS = MODES[mode].cols;
  SB.on = SB.want;
  resize();
  S = {
    supply: START_SUPPLY,
    hq: HQ_MAX,
    wave: 0,
    frontier:
      ROWS -
      (modeBalance().frontierAdvances
        ? BALANCE.world.frontierRows
        : BALANCE.world.darkFrontierRows),
    cells: [],
    enemies: [],
    shells: [],
    toSpawn: [],
    spawnT: 0,
    breakT: 2,
    sel: 'rifle',
    strike: 0,
    streak: 0,
    lastKill: -9,
    time: 0,
    over: 0,
    kills: 0,
    cur: { c: COLS >> 1, r: ROWS - 2 },
    botT: 1,
    mod: '',
    newBest: false,
  };
  for (let r = 0; r < ROWS; r++) S.cells.push(new Array(COLS).fill(null));
  fx.length = 0;
  texts.length = 0;
  shake = 0;
  stop = 0;
  flash = 0;
  hideBanner();
  updUI();
  S.pick = null;
  drawUp();
}
const fx = [],
  texts = [];
let shake = 0,
  stop = 0,
  flash = 0;
// Particle and text arrays are shared with the simulation and renderer.
function part(x, y, vx, vy, life, col, size, kind) {
  if (fx.length > sets.pmax) fx.shift();
  fx.push({ x, y, vx, vy, life, max: life, col, size, kind: kind || 0 });
}
function boom(x, y, n, big) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28,
      s = (Math.random() * 0.9 + 0.2) * (big ? 4 : 2.4);
    part(
      x,
      y,
      Math.cos(a) * s,
      Math.sin(a) * s,
      0.3 + Math.random() * 0.4,
      i % 3 ? PAL.fire : '#fff3b0',
      0.06 + Math.random() * 0.08
    );
  }
  for (let i = 0; i < n / 2; i++)
    part(
      x,
      y,
      (Math.random() - 0.5) * 0.8,
      -Math.random() * 0.6,
      0.8 + Math.random() * 0.6,
      'rgba(90,90,80,.5)',
      0.15 + Math.random() * 0.15,
      1
    );
  part(x, y, 0, 0, 0.25, '#fff', big ? 1.4 : 0.7, 2);
}
function txt(x, y, s, col, sz) {
  if (!sets.pop) return;
  texts.push({ x, y, s, col, sz: sz || 1, life: 1 });
}
// audio
let AC = null,
  MG = null;
// Audio is initialized lazily from user input so browsers allow playback.
function initAudio() {
  if (AC) {
    if (AC.state === 'suspended') AC.resume();
    return;
  }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    MG = AC.createGain();
    MG.gain.value = sets.vol / 100;
    MG.connect(AC.destination);
  } catch (e) {
    AC = null;
  }
}
function tone(f, d, type, v, slide) {
  if (!AC || !running) return;
  const t = AC.currentTime,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type || 'square';
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
  g.gain.setValueAtTime(v || 0.15, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(MG);
  o.start(t);
  o.stop(t + d + 0.02);
}
let NB = null;
function noise(d, v, lp) {
  if (!AC || !running) return;
  if (!NB) {
    NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const a = NB.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  const t = AC.currentTime,
    s = AC.createBufferSource(),
    f = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = NB;
  f.type = 'lowpass';
  f.frequency.value = lp || 1200;
  g.gain.setValueAtTime(v || 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(f);
  f.connect(g);
  g.connect(MG);
  s.start(t);
  s.stop(t + d + 0.02);
}
// layout
const vgc = document.createElement('canvas');
// Recompute canvas resolution and board geometry; coordinates below are in CSS pixels.
function resize() {
  W = innerWidth;
  H = innerHeight;
  DPR = Math.min(sets.dpr, devicePixelRatio || 1);
  cv.width = W * DPR;
  cv.height = H * DPR;
  cv.style.width = W + 'px';
  cv.style.height = H + 'px';
  topY = $('probeT').getBoundingClientRect().top + 64;
  botY =
    H -
    $('probeB').getBoundingClientRect().top +
    (document.body.classList.contains('pc')
      ? 70
      : Math.min(48, W * 0.14) + 2 * Math.min(52, W * 0.16) + 22);
  CS = Math.floor(Math.min((W * 0.95) / COLS, (H - topY - botY) / ROWS));
  OX = Math.floor((W - CS * COLS) / 2);
  OY = Math.floor(topY + (H - topY - botY - CS * ROWS) / 2);
  bgc.width = W * DPR;
  bgc.height = H * DPR;
  bctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  bctx.fillStyle = PAL.bg;
  bctx.fillRect(0, 0, W, H);
  bctx.strokeStyle = PAL.contour;
  bctx.lineWidth = 1.2;
  for (let k = 0; k < 9; k++) {
    const cx = Math.random() * W,
      cy = Math.random() * H;
    for (let j = 1; j < 7; j++) {
      bctx.beginPath();
      for (let a = 0; a <= 6.3; a += 0.2) {
        const rr = j * 22 * (1 + 0.25 * Math.sin(a * 3 + k) + 0.15 * Math.cos(a * 5 + j));
        const x = cx + Math.cos(a) * rr,
          y = cy + Math.sin(a) * rr * 0.8;
        a ? bctx.lineTo(x, y) : bctx.moveTo(x, y);
      }
      bctx.closePath();
      bctx.stroke();
    }
  }
  if (sets.scan) {
    bctx.fillStyle = 'rgba(0,0,0,.25)';
    for (let y = 0; y < H; y += 3) bctx.fillRect(0, y, W, 1);
  }
  vgc.width = Math.ceil(W / 2);
  vgc.height = Math.ceil(H / 2);
  const vx = vgc.getContext('2d'),
    g = vx.createRadialGradient(
      vgc.width / 2,
      vgc.height / 2,
      vgc.height * 0.3,
      vgc.width / 2,
      vgc.height / 2,
      vgc.height * 0.75
    );
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,.6)');
  vx.fillStyle = g;
  vx.fillRect(0, 0, vgc.width, vgc.height);
  if (typeof syncDomUnderlayLayout === 'function') syncDomUnderlayLayout();
}
const cx_ = (c) => OX + (c + 0.5) * CS,
  cy_ = (r) => OY + (r + 0.5) * CS;
