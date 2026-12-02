// Simulation and tower behaviour. Loaded in order by index.html.
// Resolve one Rifle projectile, including its optional fragments and ricochets.
function rifleProjectileHit(target, damage, tower, range, options = {}) {
  if (!target || target.hp <= 0) return;
  const upgrades = pcx(tower);
  let fragmentChance = upgrades.fragmentChance || 0;
  const fragments = upgrades.fragmentCount || 0;
  if ((tower.pa | 0) > 0) fragmentChance *= 0.5;
  if ((tower.pb | 0) > 0 && (tower.pb | 0) < 5) fragmentChance *= 0.5;
  if ((tower.pc | 0) > 0) fragmentChance += 0.05;
  const fragmenting =
    !upgrades.replaceFragmentation &&
    fragments > 0 &&
    Math.random() < fragmentChance;
  const count = fragmenting ? fragments : 1;
  const fragmentDamage = fragmenting ? damage * (upgrades.fragmentDamage || 1 / fragments) : damage;
  const critChance = upgrades.critChance || upgrades.crit || 0;
  const sharedCrit = fragmenting ? critChance > 0 && Math.random() < critChance : null;
  const applyHit = (enemy, amount, bounced) => {
    if (!enemy || enemy.hp <= 0) return;
    hurt(enemy, amount, tower, fragmenting ? { critSet: true, crit: sharedCrit } : null);
    if (bounced && upgrades.ricochetVulnerability) {
      enemy.ricochetVulnMultiplier = upgrades.ricochetVulnerability;
      enemy.ricochetVulnTime = BALANCE.enemy.ricochetVulnerabilityDuration;
    }
  };
  for (let fragment = 0; fragment < count; fragment++) {
    let current = target;
    let amount = fragmentDamage;
    const hitSet = new Set([target]);
    applyHit(current, amount, false);
    for (let bounce = 0; bounce < (upgrades.bounces || 0); bounce++) {
      let next = null;
      let best = Infinity;
      for (const enemy of S.enemies) {
        if (enemy.hp <= 0 || hitSet.has(enemy) || enemy.y < -0.3) continue;
        const distance = (enemy.c - current.c) ** 2 + (enemy.y - current.y) ** 2;
        if (distance <= range * range && distance < best) {
          best = distance;
          next = enemy;
        }
      }
      if (!next) break;
      hitSet.add(next);
      fx.push({
        x: cx_(current.c), y: cy_(current.y),
        x2: cx_(next.c), y2: cy_(next.y),
        life: 0.08, max: 0.08, kind: 3, col: '#fff2a0'
      });
      current = next;
      applyHit(current, amount, true);
    }
  }
  if (upgrades.splitBullets) {
    const splitTargets = S.enemies
      .filter((enemy) =>
        enemy.hp > 0 &&
        enemy.y > target.y &&
        enemy.y > -0.3 &&
        enemy !== target &&
        (enemy.c - target.c) ** 2 + (enemy.y - target.y) ** 2 <= range * range
      )
      .sort((a, b) => (a.y - target.y) - (b.y - target.y))
      .slice(0, upgrades.splitBullets);
    for (const enemy of splitTargets) {
      fx.push({
        x: cx_(target.c), y: cy_(target.y),
        x2: cx_(enemy.c), y2: cy_(enemy.y),
        life: 0.08, max: 0.08, kind: 3, col: '#ffd0f0'
      });
      hurt(enemy, damage * (upgrades.splitDamage || 0.44), tower);
    }
  }
}

// Advance one simulation step. dt is seconds and is capped by the browser loop upstream.
function buildAdvancedNavmesh() {
  // Enemies move forward in their current lane; mark whether their next cell is blocked.
  // Every Advanced Targeting Rifle reads this shared per-tick threat map.
  for (const enemy of S.enemies) {
    const nextRow = Math.floor(enemy.y) + 1;
    const blocker = nextRow >= 0 && nextRow < ROWS ? S.cells[nextRow][enemy.c] : null;
    enemy.advancedBlocked = !!blocker && blocker.t !== 'mine';
    const speed = enemy.spd * (enemy.boost ? BALANCE.behavior.enemy.officerAura.multiplier : 1) *
      (enemy.slow > 0 ? BALANCE.enemy.slowSpeedMultiplier : 1);
    enemy.advancedEta = (ROWS - enemy.y) / Math.max(0.001, speed);
  }
}

function rifleSupport(c, r, tower, tier) {
  let advanced = tower.t === 'rifle' && !!pcx(tower).advancedTargeting;
  let rangeMultiplier = 1;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const source = S.cells[row][col];
      if (!source || source === tower || source.t !== 'rifle') continue;
      const effects = pcx(source);
      if (!effects.advancedTargetingAura) continue;
      const sourceRange = (TYPES.rifle.range + (effects.rangeBonus || 0)) * DEBUG_CHEATS.range;
      const dx = col - c, dy = row - r;
      if (dx * dx + dy * dy > sourceRange * sourceRange) continue;
      if (tower.t === 'rifle') advanced = true;
      if (tier <= 4 && effects.nearbyRangeBonus)
        rangeMultiplier = Math.max(rangeMultiplier, 1 + effects.nearbyRangeBonus);
    }
  }
  return { advanced, rangeMultiplier };
}

function update(dt) {
  if (wikiOn) return;
  if (bannerT > 0 && (bannerT -= dt) <= 0) hideBanner();
  if (stop > 0) {
    stop -= dt;
    return;
  }
  S.time += dt;
  shake = Math.max(0, shake - dt * 40);
  flash = Math.max(0, flash - dt * 2);
  let fw = 0;
  for (let i = 0; i < fx.length; i++) {
    const f = fx[i];
    f.life -= dt;
    f.x += f.vx * CS * dt;
    f.y += f.vy * CS * dt;
    if (f.kind !== 1) {
      f.vx *= 0.92;
      f.vy *= 0.92;
    }
    if (f.life > 0) fx[fw++] = f;
  }
  fx.length = fw;
  let tw = 0;
  for (let i = 0; i < texts.length; i++) {
    const t = texts[i];
    t.life -= dt;
    t.y -= dt * CS * 0.8;
    if (t.life > 0) texts[tw++] = t;
  }
  texts.length = tw;
  if (S.over) {
    S.over -= dt;
    if (S.over <= 0) {
      reset();
    }
    return;
  }
  S.supply += dt * BALANCE.economy.passiveSupplyPerSecondPerOpenRow * (ROWS - S.frontier) * DEBUG_CHEATS.supply;

  if (S.breakT > 0) {
    S.breakT -= dt;
    if (S.breakT <= 0) startWave();
  } else if (S.toSpawn.length) {
    S.spawnT -= dt;
    if (S.spawnT <= 0) {
      spawn(S.toSpawn.shift());
      S.spawnT =
        Math.max(
          BALANCE.waves.spawnMinimum,
          BALANCE.waves.spawnBase - S.wave * BALANCE.waves.spawnPerWave
        ) *
        (BALANCE.waves.spawnJitterMin + Math.random() * BALANCE.waves.spawnJitterRange);
    }
  } else if (!S.enemies.length) waveClear();
  for (const e of S.enemies) {
    if (e.hp <= 0) continue;
    e.hit = Math.max(0, e.hit - dt);
    if (e.ricochetVulnTime > 0)
      e.ricochetVulnTime = Math.max(0, e.ricochetVulnTime - dt);
    const D = ETYPES[e.t];
    if (e.t === 'regen' && e.hp < e.max)
      e.hp = Math.min(e.max, e.hp + dt * BALANCE.enemy.regenPerSecond);
    if (e.t === 'medic') {
      e.mt = (e.mt || 0) - dt;
      if (e.mt <= 0) {
        e.mt = BALANCE.enemy.medicInterval;
        for (const o of S.enemies)
          if (
            o !== e &&
            o.hp > 0 &&
            Math.abs(o.c - e.c) <= BALANCE.behavior.enemy.medic.columnRadius &&
            Math.abs(o.y - e.y) < BALANCE.behavior.enemy.medic.rowRadius
          ) {
            o.hp = Math.min(o.max, o.hp + BALANCE.enemy.medicHeal);
            part(
              cx_(o.c),
              cy_(o.y),
              0,
              -1,
              BALANCE.behavior.enemy.medic.particleLife,
              '#7dff8a',
              BALANCE.behavior.enemy.medic.particleSize
            );
          }
      }
    }
    const rr = Math.floor(e.y) + 1;
    const u = rr >= 0 && rr < ROWS ? S.cells[rr][e.c] : null;
    if (
      u &&
      e.t === 'leaper' &&
      !e.jumped &&
      u.t !== 'mine' &&
      rr - e.y < BALANCE.behavior.enemy.leaper.jumpTriggerDistance
    ) {
      e.jumped = true;
      e.y = rr + BALANCE.behavior.enemy.leaper.landingOffset;
      part(cx_(e.c), cy_(rr), 0, -1, 0.4, '#fff', 0.1);
      continue;
    }
    let boosted = false;
    for (const o of S.enemies) {
      if (
        o !== e &&
        o.hp > 0 &&
        o.t === 'officer' &&
        Math.abs(o.c - e.c) <= BALANCE.behavior.enemy.officerAura.columnRadius &&
        Math.abs(o.y - e.y) < BALANCE.behavior.enemy.officerAura.rowRadius
      ) {
        boosted = true;
        break;
      }
    }
    const boost = boosted ? BALANCE.behavior.enemy.officerAura.multiplier : 1;
    e.boost = boosted;
    if (u && u.t === 'mine' && rr - e.y < BALANCE.behavior.enemy.mine.triggerDistance) {
      detonate(e.c, rr, BALANCE.behavior.enemy.mine.damage);
      continue;
    }
    if (u && e.t === 'sapper' && rr - e.y < BALANCE.behavior.enemy.sapper.triggerDistance) {
      u.hp -=
        u.t === 'sand'
          ? BALANCE.behavior.enemy.sapper.wallDamage
          : BALANCE.behavior.enemy.sapper.unitDamage;
      u.hurt = BALANCE.behavior.enemy.sapper.hitDuration;
      e.hp = 0;
      boom(cx_(e.c), cy_(e.y), BALANCE.behavior.enemy.sapper.particleCount);
      noise(0.3, 0.35, 700);
      shake = Math.max(shake, 6);
      if (u.hp <= 0) {
        S.cells[rr][e.c] = null;
        boom(cx_(e.c), cy_(rr), BALANCE.behavior.enemy.sapper.wallBreakParticles);
      }
      continue;
    }
    if (u && rr - e.y < BALANCE.behavior.enemy.attack.triggerDistance) {
      e.atk -= dt;
      if (e.atk <= 0) {
        e.atk = BALANCE.enemy.attackInterval;
        u.hp -=
          D.dps *
          BALANCE.enemy.attackInterval *
          (e.t === 'tank' && u.t === 'sand' ? BALANCE.enemy.tankVsWallMultiplier : 1);
        u.hurt = 0.15;
        if (u.t === 'sand' && pcx(u).retaliation) hurt(e, pcx(u).retaliation);
        part(cx_(e.c), cy_(rr) - CS * 0.3, (Math.random() - 0.5) * 2, -1, 0.25, '#ffe08a', 0.04);
        tone(e.t === 'tank' ? 90 : 180, 0.05, 'square', 0.05);
        if (u.hp <= 0) {
          S.cells[rr][e.c] = null;
          boom(cx_(e.c), cy_(rr), 10);
          noise(0.25, 0.25, 900);
          shake = Math.max(shake, 5);
        }
      }
    } else {
      if (e.slow > 0) e.slow -= dt;
      e.y += e.spd * boost * (e.slow > 0 ? BALANCE.enemy.slowSpeedMultiplier : 1) * dt;
      if (e.y > ROWS - BALANCE.behavior.enemy.attack.breachOffset) breach(e);
    }
  }
  buildAdvancedNavmesh();
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const u = S.cells[r][c];
      if (!u) continue;
      u.punch = Math.max(0, u.punch - dt * 4);
      u.hurt = Math.max(0, (u.hurt || 0) - dt);
      const T = TYPES[u.t];
      if (u.pc && pcx(u).reg) u.hp = Math.min(u.max, u.hp + pcx(u).reg * dt);
      if (u.t === 'depot') {
        u.cd -= dt;
        if (u.cd <= 0) {
          u.cd = BALANCE.behavior.tower.depot.payoutInterval;
          let nD = 0;
          for (const row of S.cells) for (const q of row) if (q && q.t === 'depot') nD++;
          const g =
            Math.round(
              modeBalance().depotMultiplier *
                ((BALANCE.economy.depotBasePayout +
                  (pcx(u).payoutBonus || 0)) *
                  Math.max(
                    BALANCE.economy.depotMinimumMultiplier,
                    1 - BALANCE.economy.depotDiminishingPerExtra * (nD - 1)
                  ) +
                  Math.min(BALANCE.economy.depotInterestCap, S.supply * (pcx(u).int || 0))) *
                10
            ) / 10;
          const payout = g * DEBUG_CHEATS.supply;
          S.supply += payout;
          u.punch = 0.5;
          txt(cx_(c), cy_(r) - CS * 0.3, '+' + payout, PAL.gold, 0.7);
          for (const [dc, dr] of BALANCE.behavior.tower.depot.adjacentOffsets) {
            const n = S.cells[r + dr] && S.cells[r + dr][c + dc];
            if (n && n.hp < n.max) {
              n.hp = Math.min(
                n.max,
                n.hp +
                  (BALANCE.economy.depotHealBase + (pcx(u).repairBonus || 0)) *
                    modeBalance().depotHealMultiplier
              );
              part(cx_(c + dc), cy_(r + dr), 0, -1, 0.5, '#7dff8a', 0.06);
            }
          }
        }
        continue;
      }
      if (u.t === 'sand' && pcx(u).thorns) {
        const th = pcx(u).thorns * dt;
        for (const e of S.enemies)
          if (
            e.hp > 0 &&
            Math.abs(e.c - c) < BALANCE.behavior.tower.sand.thornsColumnRadius &&
            Math.abs(e.y - r) < BALANCE.behavior.tower.sand.thornsRowRadius
          )
            hurt(e, th);
      }
      if (!T.rate) continue;
      u.cd -= dt;
      if (u.cd > 0) continue;
      let tg = null,
        bestY = -99,
        bestDistance = -1,
        bestThreat = Infinity;
      const px_ = pcx(u),
        towerTier = Math.max(u.pa | 0, u.pb | 0, u.pc | 0, u.pd | 0),
        support = rifleSupport(c, r, u, towerTier),
        rg = (T.range + (px_.rangeBonus || 0) + (px_.rng || 0)) * DEBUG_CHEATS.range * support.rangeMultiplier,
        cloakRange = px_.fullCloakDetection
          ? 1
          : towerTier <= 2
            ? BALANCE.enemy.cloakDetection.tier0To2
            : towerTier <= 4
              ? BALANCE.enemy.cloakDetection.tier3To4
              : BALANCE.enemy.cloakDetection.tier5,
        detectionRange = (enemy) => rg * (enemy.cloak ? cloakRange : 1);
      for (const e of S.enemies) {
        if (e.hp <= 0 || e.y < -0.3) continue;
        const dx = e.c - c,
          dy = e.y - r;
        const distanceSquared = dx * dx + dy * dy;
        if (distanceSquared <= detectionRange(e) ** 2) {
          const mode = u.targetMode || (u.t === 'sniper' ? 'strongest' : 'basic');
          let better = false;
          if (support.advanced && mode === 'advanced') {
            if (e.advancedBlocked) continue;
            better = !tg || e.advancedEta < bestThreat;
            if (better) bestThreat = e.advancedEta;
          } else if (mode === 'farthest') better = distanceSquared > bestDistance;
          else if (mode === 'closest') better = bestDistance < 0 || distanceSquared < bestDistance;
          else if (mode === 'strongest') better = !tg || e.hp > bestY;
          else if (mode === 'weakest') better = !tg || e.hp < bestY;
          else better = !tg || e.y > bestY;
          if (better) {
            bestDistance = distanceSquared;
            bestY = mode === 'strongest' || mode === 'weakest' ? e.hp : e.y;
            tg = e;
          }
        }
      }
      if (!tg) {
        u.cd = 0.1;
        u.bq = 0;
        continue;
      }
      {
        const ncd = T.rate / (1 + (px_.fireRateBonus || 0)) / (px_.rate || 1) / DEBUG_CHEATS.attackSpeed;
        if (px_.burst) {
          if (!(u.bq > 0)) u.bq = px_.burst;
          u.bq--;
          u.cd =
            u.bq > 0
              ? BALANCE.behavior.tower.burst.shotInterval / DEBUG_CHEATS.attackSpeed
              : ncd * BALANCE.behavior.tower.burst.endCooldownMultiplier;
        } else u.cd = ncd;
        if (px_.free && Math.random() < px_.free) u.cd = BALANCE.behavior.tower.freeReloadCooldown / DEBUG_CHEATS.attackSpeed;
      }
      u.aim = Math.atan2(cy_(tg.y) - cy_(r), cx_(tg.c) - cx_(c));
      const dmg =
        T.dmg *
        (1 + (px_.damageBonus || 0)) *
        (px_.finalDamageMultiplier || 1) *
        (px_.dmg || 1);
      if (u.t === 'flame') {
        u.punch = 0.2;
        for (const e of S.enemies)
          if (e.hp > 0 && e.y > -0.3) {
            const dx = e.c - c,
              dy = e.y - r;
            if (dx * dx + dy * dy <= detectionRange(e) ** 2) {
              hurt(e, dmg, u);
              if (px_.push) e.y = Math.max(-0.6, e.y - px_.push);
            }
          }
        for (let i = 0; i < 4; i++)
          part(
            cx_(c) + Math.cos(u.aim) * CS * 0.4,
            cy_(r) + Math.sin(u.aim) * CS * 0.4,
            Math.cos(u.aim) * 3 + Math.random() - 0.5,
            Math.sin(u.aim) * 3 + Math.random() - 0.5,
            0.25,
            i % 2 ? '#ff9b3d' : '#ffe08a',
            0.1
          );
        noise(0.05, 0.05, 900);
      } else if (u.t === 'ion') {
        u.punch = 0.5;
        fx.push({ x: cx_(c), y: cy_(r), life: 0.3, max: 0.3, kind: 2, size: rg });
        for (const e of S.enemies)
          if (e.hp > 0 && e.y > -0.3) {
            const dx = e.c - c,
              dy = e.y - r;
            if (dx * dx + dy * dy <= detectionRange(e) ** 2) {
              hurt(e, dmg, u);
              e.slow = Math.max(
                BALANCE.enemy.ionSlowBase + (px_.ionSlowBonus || 0),
                px_.slowb || 0
              );
            }
          }
        tone(500, 0.15, 'sine', 0.08, 0.4);
      } else if (u.t === 'tesla') {
        let px = cx_(c),
          py = cy_(r),
          cur = tg;
        const hit = [];
        for (
          let k = 0;
          k < BALANCE.behavior.tower.tesla.baseJumps + Math.floor(px_.chainTierBonus || 0) + (px_.chain || 0) && cur;
          k++
        ) {
          hit.push(cur);
          const ex = cx_(cur.c),
            ey = cy_(cur.y);
          fx.push({ x: px, y: py, x2: ex, y2: ey, life: 0.12, max: 0.12, kind: 3, col: '#d6b8ff' });
          hurt(cur, dmg * (1 - BALANCE.behavior.tower.tesla.damageFalloffPerJump * k), u);
          px = ex;
          py = ey;
          let nx = null,
            nd = BALANCE.behavior.tower.tesla.searchDistanceSquared * DEBUG_CHEATS.range * DEBUG_CHEATS.range;
          for (const e of S.enemies)
            if (e.hp > 0 && !hit.includes(e)) {
              const d = (e.c - cur.c) ** 2 + (e.y - cur.y) ** 2;
              if (d < nd) {
                nd = d;
                nx = e;
              }
            }
          cur = nx;
        }
        u.punch = 0.4;
        tone(300 + Math.random() * 80, 0.08, 'sawtooth', 0.05, 2);
      } else if (u.t === 'rifle' || u.t === 'mg' || u.t === 'sniper' || u.t === 'cannon') {
        const mg = u.t === 'mg';
        if (u.t === 'sniper') {
          shake = Math.max(shake, 3);
          noise(0.12, 0.25, 2500);
        }
        const projectileCount = u.t === 'rifle' ? 1 + (px_.projectileBonus || 0) : 1;
        const shotDamage = dmg + (u.t === 'rifle' ? (px_.flatDamage || 0) : 0);
        for (let projectile = 0; projectile < projectileCount; projectile++) {
          if (u.t === 'rifle') {
            const accuracy = Math.max(0, Math.min(1, 1 + (px_.accuracyBonus || 0)));
            const aimX = cx_(tg.c) - cx_(c);
            const aimY = cy_(tg.y) - cy_(r);
            const aimAngle = Math.atan2(aimY, aimX);
            const spread = Math.PI * 2 * (1 - accuracy);
            const shotAngle = aimAngle + (Math.random() - 0.5) * spread;
            const dirX = Math.cos(shotAngle);
            const dirY = Math.sin(shotAngle);
            let hitTarget = null;
            let hitDistance = rg;
            for (const enemy of S.enemies) {
              if (enemy.hp <= 0 || enemy.y < -0.3) continue;
              const dx = enemy.c - c;
              const dy = enemy.y - r;
              const along = dx * dirX + dy * dirY;
              const across = Math.abs(dx * dirY - dy * dirX);
              if (along >= 0 && along <= hitDistance && across <= 0.22) {
                hitDistance = along;
                hitTarget = enemy;
              }
            }
            const endX = hitTarget ? cx_(hitTarget.c) : cx_(c) + dirX * rg * CS;
            const endY = hitTarget ? cy_(hitTarget.y) : cy_(r) + dirY * rg * CS;
            u.aim = shotAngle;
            fx.push({
              x: cx_(c), y: cy_(r), x2: endX, y2: endY,
              life: 0.08, max: 0.08, kind: 3, col: '#bff6ff'
            });
            if (hitTarget) rifleProjectileHit(hitTarget, shotDamage, u, rg);
          } else {
            fx.push({
              x: cx_(c),
              y: cy_(r),
              x2: cx_(tg.c) + tg.jx * CS + (mg ? (Math.random() - 0.5) * CS * 0.3 : 0),
              y2: cy_(tg.y),
              life: 0.08,
              max: 0.08,
              kind: 3,
              col: mg ? '#e0ccff' : '#bff6ff',
            });
            hurt(tg, shotDamage, u);
          }
        }
        u.punch = mg ? 0.15 : 0.3;
        if (u.t === 'rifle' && px_.shotgunFlash) {
          const flashRange = 0.2 + 0.2 * Math.floor(rg / 10);
          fx.push({
            x: cx_(c), y: cy_(r),
            life: 0.12, max: 0.12, kind: 2, size: flashRange,
            col: '#ffb36b'
          });
          for (const enemy of S.enemies) {
            if (enemy.hp <= 0) continue;
            const dx = enemy.c - c;
            const dy = enemy.y - r;
            if (dx * dx + dy * dy > flashRange * flashRange) continue;
            const continuingBurn = enemy.burn > 0 && enemy.burnCloakPending;
            enemy.burn = px_.burnDuration || 2.5;
            enemy.bd = (px_.burnDamage || 5) * DEBUG_CHEATS.damage / enemy.burn;
            enemy.burnIgnoreArmor = true;
            if (!continuingBurn) enemy.burnElapsed = 0;
            enemy.burnCloakDelay = px_.cloakBurnDelay || 1.5;
            enemy.burnCloakPending =
              (continuingBurn || !!enemy.cloak) && !!px_.cloakRemovedOnBurnClear;
          }
        }
        if (px_.multi) {
          let n = px_.multi;
          for (const e of S.enemies) {
            if (n <= 0) break;
            if (e !== tg && e.hp > 0 && e.y > -0.3 && (e.c - c) ** 2 + (e.y - r) ** 2 <= rg * rg) {
              n--;
              fx.push({
                x: cx_(c), y: cy_(r), x2: cx_(e.c), y2: cy_(e.y),
                life: 0.08, max: 0.08, kind: 3, col: '#ffd0f0'
              });
              hurt(e, dmg, u);
            }
          }
        }
        if (px_.pierce) {
          let n = px_.pierce;
          for (const e of S.enemies) {
            if (n <= 0) break;
            if (
              e !== tg && e.hp > 0 && e.y > -0.3 &&
              Math.abs(e.c - tg.c) < 0.6 &&
              (e.c - c) ** 2 + (e.y - r) ** 2 <= rg * rg
            ) {
              n--;
              fx.push({
                x: cx_(tg.c), y: cy_(tg.y), x2: cx_(e.c), y2: cy_(e.y),
                life: 0.08, max: 0.08, kind: 3, col: '#fff2a0'
              });
              hurt(e, dmg * 0.7, u);
            }
          }
        }
        tone(
          mg ? 700 + Math.random() * 100 : 1100 + Math.random() * 200,
          0.03, 'square', mg ? 0.025 : 0.04, 0.4
        );
      } else {
        const ty = tg.y + tg.spd * 0.7;
        S.shells.push({ x0: cx_(c), y0: cy_(r), c: tg.c, y: ty, t: 0, dmg, u });
        u.punch = 0.6;
        noise(0.15, 0.25, 400);
        for (let k = 0; k < (px_.salvo | 0); k++) {
          const o = S.enemies[(Math.random() * S.enemies.length) | 0];
          if (o && o.hp > 0 && o.y > -0.3 && (o.c - c) ** 2 + (o.y - r) ** 2 <= rg * rg)
            S.shells.push({
              x0: cx_(c),
              y0: cy_(r),
              c: o.c,
              y: o.y + o.spd * 0.7,
              t: -0.08 * (k + 1),
              dmg: dmg * 0.7,
              u,
            });
        }
        for (let k = 0; k < (px_.cluster | 0); k++)
          S.shells.push({
            x0: cx_(c),
            y0: cy_(r),
            c: tg.c + (Math.random() - 0.5) * 2.4,
            y: ty + (Math.random() - 0.5) * 2.4,
            t: -0.05 * (k + 1),
            dmg: dmg * 0.45,
            u,
          });
      }
    }
  for (const e of S.enemies) {
    if (e.burnCloakPending && e.burn <= 0) {
      e.cloak = false;
      e.burnCloakPending = false;
    }
    if (e.burn > 0) {
      const elapsed = Math.min(dt, e.burn);
      e.burn -= dt;
      if (e.burnCloakPending) {
        e.burnElapsed = (e.burnElapsed || 0) + elapsed;
        if (e.burnElapsed >= e.burnCloakDelay) {
          e.cloak = false;
          e.burnCloakPending = false;
        }
      }
      hurt(e, e.bd * elapsed, null, {
        damageOverTime: true,
        fractionalDamage: !!e.burnIgnoreArmor,
        ignoreArmor: !!e.burnIgnoreArmor,
      });
      if (e.burn <= 0) e.burnIgnoreArmor = false;
    }
  }
  if (SB.on) {
    S.breakT = 99;
    if (SB.inf) S.supply = 99999;
  }
  if (SB.on !== SB.shown) {
    SB.shown = SB.on;
    sbxRender();
  }
  let sw = 0;
  for (let i = 0; i < S.shells.length; i++) {
    const s = S.shells[i];
    s.t += dt / BALANCE.behavior.projectile.travelTime;
    if (s.t >= 1) {
      const x = cx_(s.c),
        y = cy_(s.y);
      boom(x, y, 14, false);
      shake = Math.max(shake, 4);
      noise(0.3, 0.3, 800);
      const sm = (s.u && pcx(s.u).sp) || 1;
      for (const e of S.enemies) {
        const dx = e.c - s.c,
          dy = e.y - s.y;
        if (
          dx * dx + dy * dy <
          TYPES.arty.splash *
            TYPES.arty.splash *
            BALANCE.behavior.projectile.splashRadiusSquaredMultiplier *
            sm *
            sm
        )
          hurt(e, s.dmg, s.u);
      }
    } else S.shells[sw++] = s;
  }
  S.shells.length = sw;
  let ew = 0;
  for (let i = 0; i < S.enemies.length; i++) {
    const e = S.enemies[i];
    if (e.hp > 0) S.enemies[ew++] = e;
  }
  S.enemies.length = ew;
  updUI(true);
}
// Remove a mine and apply its area damage to enemies near the cell.
function detonate(c, r, dmg) {
  S.cells[r][c] = null;
  const x = cx_(c),
    y = cy_(r);
  boom(x, y, 18, true);
  shake = Math.max(shake, 9);
  noise(0.4, 0.4, 600);
  tone(70, 0.3, 'sawtooth', 0.15, 0.5);
  for (const o of S.enemies) {
    const dx = o.c - c,
      dy = o.y - r;
    if (dx * dx + dy * dy < 1.6) hurt(o, dmg);
  }
}
// Optional sandbox helper: periodically chooses and places a basic defensive unit.
function bot(dt) {
  S.botT -= dt;
  if (S.botT > 0) return;
  S.botT = 0.8 + Math.random();
  const opts = ['rifle', 'rifle', 'sand'];
  if (unlocked('mg')) opts.push('mg');
  if (unlocked('arty') && S.supply > 60) opts.push('arty');
  S.sel = opts[Math.floor(Math.random() * opts.length)];
  const r =
    S.sel === 'arty'
      ? ROWS - 1 - Math.floor(Math.random() * 2)
      : S.frontier + Math.floor(Math.random() * Math.min(3, ROWS - S.frontier));
  const c = Math.floor(Math.random() * COLS);
  if (S.supply >= TYPES[S.sel].cost && !S.cells[r][c]) place(c, r);
  S.cur = { c, r };
}
let towerButtons = [];
let uiCache = '';
