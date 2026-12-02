// Placement, combat actions and upgrades. Loaded in order by index.html.
// game
function unlocked(t) {
  return (UNLOCK[t] || 0) <= Math.max(best, S.wave);
}
// Roll the wave's enemy roster once, then let the simulation spawn this queue over time.
// Create an enemy using the current wave and mode scaling; optional coordinates support sandbox spawns.
// Handle both placement and selecting an occupied cell for upgrades.
function place(c, r) {
  if (S.over || !S.sel) return;
  if (r < S.frontier || r >= ROWS || c < 0 || c >= COLS) return;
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
  const T = TYPES[S.sel],
    u = S.cells[r][c];
  if (u) {
    S.pick = { c, r };
    drawUp();
    tone(600, 0.05, 'square', 0.06);
    return;
  }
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
function drawUp() {
  const p = S.pick,
    el = $('upg'),
    u = p && S.cells[p.r][p.c];
  if (!u) {
    S.pick = null;
    el.style.display = 'none';
    return;
  }
  const U = UPGRADE_REGISTRY.towers[u.t];
  let h = '<div class="ub" data-a="x">✕<br>' + u.t.toUpperCase() + '</div>';
  if (U)
    for (let i = 0; i < UPGRADE_PATHS.length; i++) {
      const path = UPGRADE_PATHS[i];
      if (!U.paths[path]) continue;
      const k = pv(u, i),
        maxTier = U.paths[path].upgrades.length,
        lk = lockd(u, i);
      h +=
        '<div class="ub' +
        (lk || S.supply < upCost(u, i) ? ' off' : '') +
        '" data-a="' +
        i +
        '"><b>' +
        UPGRADE_PATHS[i] +
        ' ' +
        '●'.repeat(k) +
        '○'.repeat(maxTier - k) +
        '</b><br>' +
        (k >= maxTier ? 'MAXED' : lk ? 'LOCKED' : '<span title="' + U.paths[path].upgrades[k].description.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;') + '">' + U.paths[path].upgrades[k].name + '</span><br>⛁' + upCost(u, i)) +
        '</div>';
    }
  h += '<div class="ub" data-a="s">SELL<br>⛁' + Math.floor(u.spent * 0.6) + '</div>';
  el.innerHTML = h;
  el.style.display = 'flex';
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
$('upg').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  const b = e.target.closest('[data-a]'),
    p = S.pick,
    u = p && S.cells[p.r][p.c];
  if (!b || !u) return;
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
  } else buy(u, +a);
});
