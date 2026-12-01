// Placement, combat actions and upgrades. Loaded in order by index.html.
// game
const WR = BALANCE.waves.spawnRules;
function unlocked(t) {
  return (UNLOCK[t] || 0) <= Math.max(best, S.wave);
}
// Roll the wave's enemy roster once, then let the simulation spawn this queue over time.
function startWave() {
  S.wave++;
  const w = S.wave;
  S.mod =
    w >= BALANCE.waves.modifierFromWave && Math.random() < BALANCE.waves.modifierChance
      ? MODS[Math.floor(Math.random() * MODS.length)]
      : '';
  let n = BALANCE.waves.baseCount + BALANCE.waves.perWave * w;
  if (S.mod === 'HUMAN WAVE') n = Math.round(n * BALANCE.waves.humanWaveMultiplier);
  S.toSpawn = [];
  for (let i = 0; i < n; i++) {
    let t = 'inf';
    const q = Math.random();
    if (w >= WR.scout.wave && q < WR.scout.chance) t = 'scout';
    else if (
      (w >= WR.sapper.wave && q < WR.sapper.chance) ||
      (S.mod === WR.sapper.modifier && q < WR.sapper.modifierChance)
    )
      t = 'sapper';
    else if (
      (w >= WR.armor.wave && q < WR.armor.chance) ||
      (S.mod === WR.armor.modifier && q < WR.armor.modifierChance)
    )
      t = 'armor';
    else if (w >= WR.officer.wave && q < WR.officer.chance) t = 'officer';
    if (S.mod === WR.humanWave.modifier && Math.random() < WR.humanWave.chance) t = 'inf';
    if (w >= WR.tank.wave && i % WR.tank.every === WR.tank.offset) t = 'tank';
    if (w >= WR.tank.randomWave && Math.random() < WR.tank.randomChance) t = 'tank';
    if (w >= WR.swarm.wave && Math.random() < WR.swarm.chance) t = 'swarm';
    if (w >= WR.medic.wave && Math.random() < WR.medic.chance) t = 'medic';
    if (w >= WR.shield.wave && Math.random() < WR.shield.chance) t = 'shield';
    if (w >= WR.brute.wave && Math.random() < WR.brute.chance) t = 'brute';
    if (w >= WR.ghost.wave && Math.random() < WR.ghost.chance) t = 'ghost';
    if (w >= WR.regen.wave && Math.random() < WR.regen.chance) t = 'regen';
    if (w >= WR.commando.wave && Math.random() < WR.commando.chance) t = 'commando';
    if (w >= WR.leaper.wave && Math.random() < WR.leaper.chance) t = 'leaper';
    if (S.mod === WR.ghost.modifier && Math.random() < WR.ghost.modifierChance) t = 'ghost';
    if (S.mod === WR.commando.modifier && Math.random() < WR.commando.modifierChance)
      t = 'commando';
    if (S.mod === WR.regen.modifier && Math.random() < WR.regen.modifierChance) t = 'regen';
    if (S.mod === WR.leaper.modifier && Math.random() < WR.leaper.modifierChance) t = 'leaper';
    if (w >= WR.insul.wave && Math.random() < WR.insul.chance) t = 'insul';
    if (S.mod === WR.insul.modifier && Math.random() < WR.insul.modifierChance) t = 'insul';
    if (S.mod === WR.swarmRush.modifier && Math.random() < WR.swarmRush.chance) t = 'swarm';
    if (S.mod === WR.medicCorps.modifier && Math.random() < WR.medicCorps.chance) t = 'medic';
    S.toSpawn.push(t);
    if (t === 'swarm' && i % 2)
      for (let j = 0; j < WR.swarm.extraOnOdd; j++) S.toSpawn.push('swarm');
  }
  if (w % BALANCE.waves.bossEvery === 0) S.toSpawn.splice(Math.floor(n / 2), 0, 'boss');
  S.spawnT = BALANCE.waves.spawnInitialDelay;
  banner(
    'WAVE ' +
      w +
      (w % BALANCE.waves.bossEvery === 0 ? '\n☠ JUGGERNAUT ☠' : '') +
      (S.mod ? '\n⚠ ' + S.mod : ''),
    1.9
  );
  tone(220, 0.4, 'sawtooth', 0.12, 1.5);
  updUI();
}
// Create an enemy using the current wave and mode scaling; optional coordinates support sandbox spawns.
function spawn(t, lc, ly) {
  const d = ETYPES[t],
    sc = 1 + BALANCE.waves.enemyHpPerWave * (Math.max(S.wave, 1) - 1);
  S.enemies.push({
    t,
    c: lc !== undefined ? lc : t === 'boss' ? COLS >> 1 : Math.floor(Math.random() * COLS),
    y: ly !== undefined ? ly : -0.7,
    hp: d.hp * sc * modeBalance().enemyHpMultiplier,
    max: d.hp * sc * modeBalance().enemyHpMultiplier,
    spd:
      d.spd *
      (1 + BALANCE.waves.enemySpeedPerWave * S.wave) *
      (S.mod === 'BLITZ' ? 1 + BALANCE.modifiers.blitzSpeedBonus : 1) *
      modeBalance().enemySpeedMultiplier,
    atk: 0,
    hit: 0,
    jx: (Math.random() - 0.5) * 0.18,
    cloak: t === 'ghost',
  });
}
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
function hurt(e, d, u) {
  if (e.hp <= 0) return;
  const D = ETYPES[e.t];
  if (e.vuln) d *= 1 + e.vuln;
  if (u && (u.pc || u.pa > 2 || u.pb > 2)) {
    const x = pcx(u);
    if (x.crit && Math.random() < x.crit) d *= 3;
    if (x.exec && e.t !== 'boss' && e.hp < D.hp * x.exec) d = e.hp + 1;
    if (x.slow) e.slow = Math.max(e.slow || 0, x.slow);
    if (x.burn) {
      e.burn = 3;
      e.bd = d * x.burn;
    }
    if (x.vuln) e.vuln = x.vuln;
    if (x.bounty && e.hp - d <= 0) S.supply += x.bounty;
  }
  if (e.cloak) {
    e.cloak = false;
    d *= 0.5;
  }
  if (D.emr && u && u.t === 'tesla') d *= D.emr;
  if (D.arm && u && (u.t === 'rifle' || u.t === 'mg' || u.t === 'sniper') && u.pa < 2) d *= D.arm;
  e.hp -= d;
  e.hit = 0.12;
  if (e.hp <= 0) {
    const x = cx_(e.c),
      y = cy_(e.y);
    S.kills++;
    if (e.t === 'boss') {
      stop = 0.18;
      shake = 20;
      flash = 0.7;
      banner('JUGGERNAUT DOWN!\n+60', 1.4);
      for (let i = 0; i < 4; i++)
        boom(x + (Math.random() - 0.5) * CS * 2, y + (Math.random() - 0.5) * CS * 2, 16, true);
    }
    S.streak = S.time - S.lastKill < BALANCE.combat.streakWindow ? S.streak + 1 : 1;
    S.lastKill = S.time;
    const rew = D.reward + Math.min(BALANCE.combat.streakBonusCap, S.streak - 1);
    S.supply += rew;
    if (unlocked('air')) S.strike = Math.min(1, S.strike + 1 / STRIKE_KILLS);
    boom(x, y, e.t === 'tank' ? 22 : 10, e.t === 'tank');
    txt(x, y, '+' + rew, PAL.gold, S.streak > 2 ? 1.2 : 0.9);
    if (S.streak >= 3) txt(x, y - CS * 0.5, 'x' + S.streak + ' STREAK', PAL.fire, 1.1);
    tone(400 * Math.pow(1.07, Math.min(S.streak, 20)), 0.12, 'triangle', 0.14, 1.6);
    noise(0.18, 0.2, 1800);
    if (e.t === 'tank') {
      stop = 0.06;
      shake = Math.max(shake, 8);
    }
    updUI();
  }
}
// An enemy reaching the HQ damages it and may push the frontier deeper into friendly territory.
function breach(e) {
  const D = ETYPES[e.t];
  if (!(SB.on && SB.invhq)) S.hq -= D.dmgHQ;
  e.hp = 0;
  shake = 12;
  flash = 0.4;
  tone(110, 0.5, 'sawtooth', 0.2, 0.5);
  noise(0.4, 0.4, 500);
  if (S.frontier < ROWS - 2 && modeBalance().frontierAdvances) {
    for (let c = 0; c < COLS; c++)
      if (S.cells[S.frontier][c]) {
        boom(cx_(c), cy_(S.frontier), 8);
        S.cells[S.frontier][c] = null;
      }
    S.frontier++;
    txt(W / 2, cy_(S.frontier), 'TERRITORY LOST', '#ff6b5a', 1.2);
  }
  if (S.hq <= 0) gameOver();
  updUI();
}
function gameOver() {
  S.hq = 0;
  S.over = 2.8;
  if (S.wave > best) {
    best = S.wave;
    store.setItem('flc_best', best);
    S.newBest = true;
  }
  banner(
    S.newBest
      ? 'NEW BEST!\nREACHED WAVE ' + S.wave
      : 'FRONT COLLAPSED\nWAVE ' +
          S.wave +
          ' · BEST ' +
          best +
          (best - S.wave <= 2 ? '\nSO CLOSE — ' + (best - S.wave + 1) + ' MORE' : ''),
    3
  );
  for (let i = 0; i < 6; i++)
    setTimeout(() => {
      if (S) boom(Math.random() * W, OY + CS * ROWS * Math.random(), 14, true);
    }, i * 120);
  tone(S.newBest ? 523 : 200, 0.8, 'triangle', 0.18, S.newBest ? 2 : 0.4);
}
function waveClear() {
  const gain = S.frontier > 2 && modeBalance().frontierAdvances;
  if (gain) S.frontier--;
  const bonus =
    BALANCE.economy.frontierBonusBase + BALANCE.economy.frontierBonusPerRow * (ROWS - S.frontier);
  S.supply += bonus;
  S.breakT = 3.2;
  banner(
    'WAVE ' + S.wave + ' HELD\n' + (gain ? 'FRONTIER ADVANCED · ' : '') + '+' + bonus + ' SUPPLY',
    2
  );
  flash = 0.25;
  [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.14), i * 110));
  if (S.wave > best) {
    best = S.wave;
    store.setItem('flc_best', best);
  }
  updUI();
}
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
  return Math.max(
    BALANCE.combat.upgradeCostMinimum,
    Math.round(TYPES[u.t].cost * BALANCE.combat.upgradeCostMultiplier * (pv(u, i) + 1))
  );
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
  const U = UP[u.t];
  let h = '<div class="ub" data-a="x">✕<br>' + u.t.toUpperCase() + '</div>';
  if (U)
    for (let i = 0; i < 3; i++) {
      const k = pv(u, i),
        lk = lockd(u, i);
      h +=
        '<div class="ub' +
        (lk || S.supply < upCost(u, i) ? ' off' : '') +
        '" data-a="' +
        i +
        '"><b>' +
        'ABC'[i] +
        ' ' +
        '●'.repeat(k) +
        '○'.repeat(4 - k) +
        '</b><br>' +
        (k >= 4 ? 'MAXED' : lk ? 'LOCKED' : U[i][k] + '<br>⛁' + upCost(u, i)) +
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
  if (i === 2) u.pc = k + 1;
  else if (i) u.pb++;
  else u.pa++;
  u.max =
    TYPES[u.t].hp *
    (1 +
      (u.t === 'sand' ? modeBalance().sandUpgradeHpBonus : BALANCE.combat.towerUpgradeHpBonus) *
        (u.pa + u.pb + (u.pc | 0)));
  u.hp = u.max;
  u.punch = 1;
  txt(cx_(S.pick.c), cy_(S.pick.r) - CS * 0.4, UP[u.t][i][k], PAL.gold, 0.9);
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
