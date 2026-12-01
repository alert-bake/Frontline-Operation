// Simulation-facing HUD and tower selection UI. Loaded after simulation.js.
// Refresh HUD and tower buttons; light updates skip DOM writes when displayed values are unchanged.
function updUI(light) {
  const s =
    Math.floor(S.supply) +
    '|' +
    S.hq +
    '|' +
    S.wave +
    '|' +
    S.sel +
    '|' +
    ((S.strike * 20) | 0) +
    S.mod;
  if (light && s === uiCache) return;
  uiCache = s;
  $('sup').textContent = '⛁ ' + Math.floor(S.supply);
  $('wv').textContent = 'WAVE ' + Math.max(1, S.wave);
  $('hq').textContent = 'HQ ♥' + S.hq;
  $('sub').textContent =
    RANKS[Math.min(9, Math.floor(best / 2))] +
    (best ? ' · BEST ' + best : '') +
    ' · RANK ' +
    Math.min(10, Math.max(1, Math.floor(S.wave / 2) + 1)) +
    (S.mod ? ' · ' + S.mod : '');
  towerButtons.forEach((b) => {
    const t = b.dataset.t;
    b.classList.toggle('sel', S.sel === t);
    b.classList.toggle('lock', !unlocked(t));
    b.classList.toggle('poor', t !== 'air' && S.supply < TYPES[t].cost);
    if (t === 'air') b.querySelector('i').style.width = S.strike * 100 + '%';
  });
}
// Toggle a tower type selection and clear any currently open upgrade panel.
function select(t) {
  S.sel = S.sel === t ? null : t;
  S.pick = null;
  drawUp();
  tone(700, 0.05, 'square', 0.06);
  updUI();
}
