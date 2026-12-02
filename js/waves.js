// Wave composition, enemy spawning and wave-clear rewards.
// Loaded after actions.js so shared placement and UI helpers are available.
const WR = BALANCE.waves.spawnRules;

function startWave() {
  S.wave++;
  const w = S.wave;
  S.mod =
    w >= BALANCE.waves.modifierFromWave && Math.random() < BALANCE.waves.modifierChance
      ? MODS[Math.floor(Math.random() * MODS.length)]
      : '';
  let n = Math.max(1, Math.round((BALANCE.waves.baseCount + BALANCE.waves.perWave * w) * DEBUG_CHEATS.enemyCount));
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

function interpolateEnemyRoll(points, wave, valueKey) {
  if (!points?.length) return 0;
  if (wave <= points[0].wave) return points[0][valueKey];
  for (let i = 1; i < points.length; i++) {
    const next = points[i], previous = points[i - 1];
    if (wave <= next.wave) {
      const progress = (wave - previous.wave) / (next.wave - previous.wave);
      return previous[valueKey] + (next[valueKey] - previous[valueKey]) * progress;
    }
  }
  return points[points.length - 1][valueKey];
}

function spawn(t, lc, ly) {
  const d = ETYPES[t],
    sc = 1 + BALANCE.waves.enemyHpPerWave * (Math.max(S.wave, 1) - 1),
    armorConfig = BALANCE.enemy.armorRoll,
    isArmored = t === 'armor',
    armorChance = interpolateEnemyRoll(armorConfig.chanceByWave, S.wave, 'chance'),
    armorMaximum = Math.floor(interpolateEnemyRoll(armorConfig.maximumByWave, S.wave, 'amount')),
    getsArmor = isArmored || Math.random() < armorChance,
    rolledArmor = getsArmor && armorMaximum > 0 ? 1 + Math.floor(Math.random() * armorMaximum) : 0,
    armor = (isArmored ? rolledArmor * 2 : rolledArmor) * DEBUG_CHEATS.enemyArmor;
  S.enemies.push({
    t,
    c: lc !== undefined ? lc : t === 'boss' ? COLS >> 1 : Math.floor(Math.random() * COLS),
    y: ly !== undefined ? ly : -0.7,
    hp: d.hp * sc * modeBalance().enemyHpMultiplier * DEBUG_CHEATS.enemyHealth,
    max: d.hp * sc * modeBalance().enemyHpMultiplier * DEBUG_CHEATS.enemyHealth,
    spd:
      d.spd *
      (1 + BALANCE.waves.enemySpeedPerWave * S.wave) *
      (S.mod === 'BLITZ' ? 1 + BALANCE.modifiers.blitzSpeedBonus : 1) *
      modeBalance().enemySpeedMultiplier * DEBUG_CHEATS.enemySpeed,
    atk: 0,
    hit: 0,
    jx: (Math.random() - 0.5) * 0.18,
    cloak: t === 'ghost',
    armor,
    armorShattered: false,
  });
}

function waveClear() {
  const gain = S.frontier > 2 && modeBalance().frontierAdvances;
  if (gain) S.frontier--;
  const bonus =
    BALANCE.economy.frontierBonusBase + BALANCE.economy.frontierBonusPerRow * (ROWS - S.frontier);
  S.supply += bonus * DEBUG_CHEATS.supply;
  S.breakT = 3.2;
  banner(
    'WAVE ' + S.wave + ' HELD\n' + (gain ? 'FRONTIER ADVANCED · ' : '') + '+' + Math.round(bonus * DEBUG_CHEATS.supply) + ' SUPPLY',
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
