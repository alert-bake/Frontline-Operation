// Combat resolution, HQ breaches and run termination.
// Loaded after actions.js and waves.js; called by the simulation loop.
function hurt(e, d, u, hitMeta = null) {
  if (e.hp <= 0) return;
  const D = ETYPES[e.t];
  const x = u ? pcx(u) : E0;
  const isRifle = !!u && u.t === 'rifle';
  const damageOverTime = !!hitMeta?.damageOverTime;
  const fractionalDamage = !!hitMeta?.fractionalDamage;
  const ignoreArmor = !!hitMeta?.ignoreArmor;
  if (isRifle) {
    if (e.t === 'boss') d += x.bossDamage || 0;
    if (e.t === 'armor') d += x.armoredDamage || 0;
    if (e.cloak) d += x.cloakedDamage || 0;
  }
  if (!damageOverTime) d *= DEBUG_CHEATS.damage;
  if (e.vuln) d *= 1 + e.vuln;
  if (isRifle && e.ricochetVulnTime > 0) {
    d *= e.ricochetVulnMultiplier || 1.5;
    e.ricochetVulnTime = 0;
    e.ricochetVulnMultiplier = 1;
  }
  const executeBelow = !!u && !!x.executeBelow &&
    !['officer', 'juggernaut', 'boss'].includes(e.t) &&
    e.hp / Math.max(1, e.max) <= x.executeBelow;
  if (u) {
    const critChance = x.critChance || x.crit || 0;
    const didCrit = hitMeta?.critSet ? hitMeta.crit : Math.random() < critChance;
    if (critChance && didCrit) d *= 2 + (x.critSeverity || 0);
    if (x.exec && e.t !== 'boss' && e.hp < D.hp * x.exec) d = e.hp + 1;
    if (x.slow) e.slow = Math.max(e.slow || 0, x.slow);
    if (x.burn) {
      e.burn = 3;
      e.bd = d * x.burn;
      e.burnIgnoreArmor = false;
    }
    if (x.vuln) e.vuln = x.vuln;
    if (x.bounty && e.hp - d <= 0) S.supply += x.bounty * DEBUG_CHEATS.supply;
  }
  if (isRifle && x.armorShatterHits) {
    e.armorShatterCounter = (e.armorShatterCounter || 0) + 1;
    if (e.armorShatterCounter >= x.armorShatterHits) e.armorShattered = true;
  }
  // Splintershot permanently removes the Cloak property on its first hit.
  if (u && x.stripCloak) e.cloak = false;
  if (D.emr && u && u.t === 'tesla') d *= D.emr;
  const armorPierce = u ? Math.max(0, Math.min(1, x.armorPierce || 0)) : 0;
  const effectiveArmor = ignoreArmor ? 0 : e.armorShattered ? 0 : Math.max(0, (e.armor || 0) * (1 - armorPierce));
  d = Math.max(fractionalDamage ? 0 : 1, d - effectiveArmor);
  if (executeBelow) d = e.hp + 1;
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
    const rew = (D.reward + Math.min(BALANCE.combat.streakBonusCap, S.streak - 1)) * DEBUG_CHEATS.supply;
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
function breach(e) {
  const D = ETYPES[e.t];
  if (!(SB.on && SB.invhq)) S.hq -= D.dmgHQ * DEBUG_CHEATS.hqDamage;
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
