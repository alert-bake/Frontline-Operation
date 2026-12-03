// Placement, combat actions and upgrades. Loaded in order by index.html.
// game
function unlocked(t) {
  return (UNLOCK[t] || 0) <= Math.max(best, S.wave);
}
// Roll the wave's enemy roster once, then let the simulation spawn this queue over time.
// Create an enemy using the current wave and mode scaling; optional coordinates support sandbox spawns.
// Handle both placement and selecting an occupied cell for upgrades.
function place(c, r) {
  if (S.over || r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
  const u = S.cells[r][c];
  if (u) {
    S.pick = { c, r };
    drawUp();
    tone(600, 0.05, 'square', 0.06);
    return;
  }
  if (!S.sel || r < S.frontier) return;
  const x = cx_(c),
    y = cy_(r);
  if (S.sel === 'air') {
    if (!unlocked('air') || S.strike < 1) {
      deny(x, y, 'CHARGING');
      return;
    }
    S.strike = 0;
    airstrike(c);
    S.sel = 'rifle';
    updUI();
    return;
  }
  if (!unlocked(S.sel)) {
    deny(x, y, 'LOCKED');
    return;
  }
  const T = TYPES[S.sel];
  if (S.supply < T.cost) {
    deny(x, y, 'NEED ' + T.cost);
    return;
  }
  S.supply -= T.cost;
  S.pick = null;
  drawUp();
  S.cells[r][c] = {
    t: S.sel,
    pa: 0,
    pb: 0,
    spent: T.cost,
    hp: T.hp,
    max: T.hp,
    cd: Math.random() * 0.3,
    punch: 1,
    aim: -Math.PI / 2,
  };
  for (let i = 0; i < 8; i++)
    part(x, y + CS * 0.3, (Math.random() - 0.5) * 2, -Math.random(), 0.4, '#9fc9a0', 0.05);
  tone(330, 0.08, 'square', 0.12);
  tone(660, 0.1, 'triangle', 0.1);
  if (sets.autoDeselect) S.sel = null;
  updUI();
}
function deny(x, y, s) {
  txt(x, y - CS * 0.3, s, '#ff8f7a', 0.8);
  tone(140, 0.12, 'square', 0.1);
}
function airstrike(c) {
  stop = 0.08;
  flash = 0.6;
  shake = 14;
  banner('AIRSTRIKE', 0.9);
  tone(900, 0.6, 'sawtooth', 0.1, 0.2);
  for (let r = -BALANCE.behavior.airstrike.rowsBeyondField; r < ROWS; r++)
    setTimeout(
      () => {
        if (!S || S.over) return;
        const x = cx_(c),
          y = cy_(r);
        boom(x, y, 14, true);
        shake = Math.max(shake, 8);
        noise(0.35, 0.35, 700);
        for (const e of S.enemies)
          if (
            Math.abs(e.c - c) <= BALANCE.behavior.airstrike.columnRadius &&
            Math.abs(e.y - r) < BALANCE.behavior.airstrike.rowRadius
          )
            hurt(
              e,
              e.c === c
                ? BALANCE.behavior.airstrike.directDamage
                : BALANCE.behavior.airstrike.splashDamage
            );
      },
      (r + BALANCE.behavior.airstrike.rowsBeyondField) * BALANCE.behavior.airstrike.delayPerRowMs
    );
}
// Central damage pipeline: apply upgrade effects, enemy defenses, rewards, and death handling here.
// An enemy reaching the HQ damages it and may push the frontier deeper into friendly territory.
let bannerT = 0;
function banner(s, t) {
  const b = $('banner');
  b.textContent = s;
  b.classList.add('on');
  bannerT = t;
}
function hideBanner() {
  $('banner').classList.remove('on');
  bannerT = 0;
}
let wikiOn = false;
// Upgrade prices scale with the tower's base cost and the next level on the chosen path.
function upCost(u, i) {
  return UPGRADE_REGISTRY.towers[u.t].paths[UPGRADE_PATHS[i]].upgrades[pv(u, i)].cost;
}
function escapeUpgradeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}
function upgradePlaceholder() {
  return '<svg viewBox="0 0 64 64" role="img" aria-label="Placeholder upgrade icon">' +
    '<rect x="5" y="5" width="54" height="54" rx="3" fill="none" stroke="#9fc9a0" stroke-width="2"/>' +
    '<path d="M10 10h44v44H10z" fill="none" stroke="#9fc9a0" stroke-width=".6" stroke-dasharray="2 3"/>' +
    '<text x="32" y="28" text-anchor="middle" fill="#9fc9a0" font-size="9" font-family="monospace">PLACE</text>' +
    '<text x="32" y="40" text-anchor="middle" fill="#9fc9a0" font-size="9" font-family="monospace">HOLDER</text></svg>';
}
function drawTargeting(u) {
  const el = $('targeting');
  if (!u) {
    el.style.display = 'none';
    el.innerHTML = '';
    return;
  }
  const modes = u.t === 'sniper'
    ? ['strongest', 'farthest', 'closest', 'weakest', 'basic']
    : u.t === 'rifle' && rifleAdvancedAvailable(u)
      ? ['basic', 'closest', 'farthest', 'strongest', 'weakest', 'advanced']
      : ['basic', 'closest', 'farthest', 'strongest', 'weakest'];
  const defaultMode = u.t === 'sniper' ? 'strongest' : 'basic';
  const mode = modes.includes(u.targetMode) ? u.targetMode : defaultMode;
  u.targetMode = mode;
  const index = modes.indexOf(mode);
  el.innerHTML =
    '<button type="button" data-target-step="-1" aria-label="Previous targeting mode">‹</button>' +
    '<span>TARGETING</span><strong>' + mode.toUpperCase() + '</strong>' +
    '<button type="button" data-target-step="1" aria-label="Next targeting mode">›</button>';
  el.style.display = 'flex';
  el.dataset.modeIndex = index;
}
function drawUp() {
  const p = S.pick,
    el = $('upg'),
    u = p && S.cells[p.r][p.c];
  if (!u) {
    S.pick = null;
    el.style.display = 'none';
    $('targeting').style.display = 'none';
    $('targeting').innerHTML = '';
    return;
  }
  const U = UPGRADE_REGISTRY.towers[u.t];
  let h = '<div class="ub ub-close" data-a="x" aria-label="Close upgrades">✕</div>';
  if (U)
    for (let i = 0; i < UPGRADE_PATHS.length; i++) {
      const path = UPGRADE_PATHS[i];
      if (!U.paths[path]) continue;
      const k = pv(u, i),
        upgrades = U.paths[path].upgrades,
        maxTier = upgrades.length,
        lk = lockd(u, i),
        next = upgrades[k],
        maxed = k >= maxTier,
        cost = maxed ? 0 : upCost(u, i),
        unavailable = !maxed && (lk || S.supply < cost),
        icon = next && next.icon
          ? '<img class="upgrade-art" src="assets/' + escapeUpgradeText(next.icon) + '" alt="">'
          : upgradePlaceholder();
      h += '<button type="button" class="ub upgrade-card' +
        (unavailable ? ' off' : '') + (maxed ? ' maxed' : '') +
        '" data-a="' + i + '" aria-label="' + escapeUpgradeText(maxed ? path + ' maxed' : path + ' ' + next.name) + '">' +
        '<span class="upgrade-path">' + path + ' · ' + k + '/' + maxTier + '</span>' +
        '<span class="upgrade-art-wrap">' + icon + '</span>' +
        '<strong class="upgrade-name">' + (maxed ? 'MAXED' : escapeUpgradeText(next.name)) + '</strong>' +
        '<span class="upgrade-cost">' + (maxed ? 'COMPLETE' : lk ? 'LOCKED' : '⛁ ' + cost) + '</span>' +
        (next && !maxed ? '<span class="upgrade-description">' + escapeUpgradeText(next.description) + '</span>' : '') +
        '</button>';
    }
  h += '<button type="button" class="ub ub-sell" data-a="s">SELL<br>⛁' + Math.floor(u.spent * 0.6) + '</button>';
  el.innerHTML = h;
  el.style.display = 'flex';
  drawTargeting(u);
}
// Apply one upgrade after checking path locks and available supply.
function buy(u, i) {
  const k = pv(u, i);
  if (lockd(u, i)) {
    deny(cx_(S.pick.c), cy_(S.pick.r), 'LOCKED');
    return;
  }
  const cost = upCost(u, i);
  if (S.supply < cost) {
    deny(cx_(S.pick.c), cy_(S.pick.r), 'NEED ' + cost);
    return;
  }
  S.supply -= cost;
  u.spent += cost;
  u[pathKey(i)] = k + 1;
  u.max =
    TYPES[u.t].hp *
    (1 +
      (u.t === 'sand' ? modeBalance().sandUpgradeHpBonus : BALANCE.combat.towerUpgradeHpBonus) *
        (u.pa + u.pb + (u.pc | 0) + (u.pd | 0)));
  u.hp = u.max;
  u.punch = 1;
  txt(cx_(S.pick.c), cy_(S.pick.r) - CS * 0.4, UPGRADE_REGISTRY.towers[u.t].paths[UPGRADE_PATHS[i]].upgrades[k].name, PAL.gold, 0.9);
  tone(450 + (u.pa + u.pb) * 110, 0.18, 'triangle', 0.15, 1.5);
  boom(cx_(S.pick.c), cy_(S.pick.r), 6);
  drawUp();
  updUI();
}
let pressedUpgradeCard = null;
$('upg').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  const b = e.target.closest('[data-a]');
  if (!b) return;
  pressedUpgradeCard = b;
  b.classList.add('show-description');
  if (b.setPointerCapture) b.setPointerCapture(e.pointerId);
});
$('upg').addEventListener('pointerup', (e) => {
  e.preventDefault();
  e.stopPropagation();
  const b = pressedUpgradeCard;
  pressedUpgradeCard = null;
  if (!b || !b.isConnected) return;
  b.classList.remove('show-description');
  const p = S.pick,
    u = p && S.cells[p.r][p.c];
  if (!u) return;
  const a = b.dataset.a;
  if (a === 'x') {
    S.pick = null;
    drawUp();
  } else if (a === 's') {
    S.supply += Math.floor(u.spent * 0.6);
    S.cells[p.r][p.c] = null;
    boom(cx_(p.c), cy_(p.r), 8);
    S.pick = null;
    drawUp();
    updUI();
  } else if (a !== undefined) buy(u, +a);
});
$('upg').addEventListener('pointercancel', () => {
  if (pressedUpgradeCard) pressedUpgradeCard.classList.remove('show-description');
  pressedUpgradeCard = null;
});
$('targeting').addEventListener('pointerdown', (e) => {
  const button = e.target.closest('[data-target-step]');
  if (!button) return;
  e.preventDefault();
  e.stopPropagation();
  const p = S.pick,
    u = p && S.cells[p.r][p.c],
    modes = u && u.t === 'sniper'
      ? ['strongest', 'farthest', 'closest', 'weakest', 'basic']
      : u && u.t === 'rifle' && rifleAdvancedAvailable(u)
        ? ['basic', 'closest', 'farthest', 'strongest', 'weakest', 'advanced']
        : ['basic', 'closest', 'farthest', 'strongest', 'weakest'];
  if (!u) return;
  const defaultMode = u.t === 'sniper' ? 'strongest' : 'basic';
  const current = modes.indexOf(u.targetMode || defaultMode);
  u.targetMode = modes[(current + Number(button.dataset.targetStep) + modes.length) % modes.length];
  drawTargeting(u);
  tone(520, 0.04, 'square', 0.05);
});
