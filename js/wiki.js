// Integrated field wiki. Loaded in order by index.html.
const GUIDE_HTML = GAME_WIKI.guide
  .replaceAll('{{HQ_MAX}}', HQ_MAX)
  .replaceAll('{{START_SUPPLY}}', START_SUPPLY)
  .replaceAll('{{STRIKE_KILLS}}', STRIKE_KILLS)
  .replaceAll('{{MODIFIERS}}', MODS.join(' · '));
const wcap = (s) => s[0].toUpperCase() + s.slice(1);
const ename = (t) => (t === 'insul' ? 'Insulator' : wcap(t));
const tname = (t) => wcap((NAMES[t] || t).toLowerCase());
const TW = GAME_WIKI.towerStrategy;
const EW = GAME_WIKI.enemyStrategy;

let wp = 'main',
  wq = '';
const WL = (p, s) => '<a data-p="' + p + '">' + s + '</a>';
const row = (k, v) => '<tr><th>' + k + '</th><td>' + v + '</td></tr>';
// Derive unlock/first-appearance information from balance data rather than wiki prose.
const firstWave = (t) =>
  ({
    inf: 1,
    scout: WR.scout.wave,
    sapper: WR.sapper.wave,
    armor: WR.armor.wave,
    officer: WR.officer.wave,
    tank: WR.tank.wave,
    swarm: WR.swarm.wave,
    medic: WR.medic.wave,
    shield: WR.shield.wave,
    brute: WR.brute.wave,
    ghost: WR.ghost.wave,
    regen: WR.regen.wave,
    commando: WR.commando.wave,
    leaper: WR.leaper.wave,
    insul: WR.insul.wave,
    boss: BALANCE.waves.bossEvery,
  })[t] ?? 1;
const TLIST = Object.keys(DT),
  ELIST = Object.keys(DE);
const grid = (l, foe) =>
  '<div class="gr">' +
  l
    .map(
      (t) =>
        '<a data-p="' +
        (foe ? 'e:' : 't:') +
        t +
        '">' +
        wimg(t, foe) +
        (foe ? ename(t) : tname(t)) +
        '</a>'
    )
    .join('') +
  '</div>';
const WT = UI_TEXT.wiki;
function statLine(t, p, n) {
  const X = WT.upgradeStats,
    hp = fmt(X.hp, {
      percent: Math.round(
        (t === 'sand' ? modeBalance().sandUpgradeHpBonus : BALANCE.combat.towerUpgradeHpBonus) * 100
      ),
    });
  let s = '';
  if (p === 0)
    s =
      t === 'depot'
        ? fmt(X.depotPayout, { value: BALANCE.economy.depotPayoutPerPathATier, tier: n })
        : t === 'sand'
          ? X.wall
          : fmt(X.damage, {
              percent: Math.round(BALANCE.combat.damagePerPathATier * 100),
              total: Math.round(BALANCE.combat.damagePerPathATier * 100 * n),
            }) +
            (n === 2 && ['rifle', 'mg', 'sniper'].includes(t) ? X.armorBreak : '') +
            (n === 4
              ? fmt(X.finalDamage, { value: BALANCE.combat.finalPathADamageMultiplier })
              : '');
  else if (p === 1)
    s =
      t === 'depot'
        ? fmt(X.depotHeal, {
            value: BALANCE.economy.depotHealPerPathBTier,
            total: (BALANCE.economy.depotHealPerPathBTier * n).toFixed(2),
          })
        : t === 'sand'
          ? X.wall
          : fmt(X.fireRange, {
              percent: Math.round(BALANCE.combat.fireRatePerPathBTier * 100),
              range: BALANCE.combat.rangePerPathBTier,
              totalPercent: Math.round(BALANCE.combat.fireRatePerPathBTier * 100 * n),
              totalRange: (BALANCE.combat.rangePerPathBTier * n).toFixed(2),
            }) + (t === 'ion' ? fmt(X.ionSlow, { value: BALANCE.enemy.ionSlowPerPathBTier }) : '');
  return (s ? s + ' ' : '') + hp;
}
const FDS = WT.upgradeEffects;
function fdesc(f) {
  return Object.keys(f)
    .filter((k) => FDS[k])
    .map((k) =>
      fmt(FDS[k], {
        value: f[k],
        percent: Math.round(f[k] * 100),
        percent1: (f[k] * 100).toFixed(1),
      })
    )
    .join('; ');
}
// Build one upgrade-path table from the shared upgrade definitions and wiki descriptions.
function pathTable(t, p) {
  const T = TYPES[t],
    nm = PTN[t][p];
  let r =
    '<div class="sh">Path ' +
    'ABC'[p] +
    ' — ' +
    nm +
    '</div><table class="wk"><tr><th>Tier</th><th>Name</th><th>Cost</th><th>Effect</th></tr>';
  for (let i = 0; i < 4; i++) {
    let f = {};
    if (p === 2) f = PCT[t][i][1];
    else if (SXP[t] && i >= 2) {
      f = Object.assign({}, SXP[t][p ? 'B' : 'A'][i - 2]);
    }
    const cost = Math.max(
      BALANCE.combat.upgradeCostMinimum,
      Math.round(T.cost * BALANCE.combat.upgradeCostMultiplier * (i + 1))
    );
    let d =
      p === 2
        ? 'Special: ' + fdesc(f) + (i ? ' (replaces earlier values where higher).' : '.')
        : statLine(t, p, i + 1);
    if (p < 2 && i >= 2) {
      const x = fdesc(f);
      if (x) d += ' <b>Special:</b> ' + x + '.';
    }
    if (p === 2) d += ' ' + statLine(t, 2, i + 1);
    r +=
      '<tr><td>' +
      (i + 1) +
      '</td><td>' +
      UP[t][p][i] +
      '</td><td>⛁' +
      cost +
      '</td><td>' +
      d +
      '</td></tr>';
  }
  return r + '</table>';
}
// Compose a tower article from game definitions, upgrade data, and wiki copy.
function towerPage(t) {
  const T = TYPES[t],
    tw = TW[t];
  let r =
    '<table class="ib"><caption>' +
    tname(t) +
    '</caption><tr><td colspan="2">' +
    wimg(t, 0) +
    '</td></tr>' +
    row('Type', t === 'air' ? 'Ability' : 'Tower');
  if (t === 'air') r += row('Cost', 'Kill charge');
  else if (T) {
    r += row('Cost', '⛁ ' + T.cost) + row('Health', T.hp);
    if (T.range)
      r +=
        row('Range', T.range + ' tiles') +
        row('Reload', T.rate + 's') +
        row('Damage', T.dmg) +
        row('DPS', (T.dmg / T.rate).toFixed(1));
    if (T.splash) r += row('Splash', T.splash + ' tiles');
  }
  if (t === 'mine') r += row('Damage', '10 (one use)');
  r +=
    '</table><div class="cr">' +
    WL('main', 'Main page') +
    ' › ' +
    WL('towers', 'Towers') +
    ' › ' +
    tname(t) +
    '</div><div class="wt">' +
    tname(t) +
    '</div><p><b>' +
    tname(t) +
    '</b> — ' +
    DT[t] +
    '</p>';
  r +=
    '<div class="sh">Strategy</div><p>' +
    tw[2] +
    '</p><p class="good">▲ Strong against: ' +
    tw[0] +
    '</p><p class="bad">▼ Weak against: ' +
    tw[1] +
    '</p>';
  if (UP[t])
    r +=
      '<div class="sh">Upgrades</div><p>Each tower has three paths. You may take any path to tier 2, but only <b>one</b> path can go beyond tier 2. Costs are the greater of ⛁' +
      BALANCE.combat.upgradeCostMinimum +
      ' or ' +
      Math.round(BALANCE.combat.upgradeCostMultiplier * 100) +
      '% of base price times the tier number. Each tier adds +' +
      Math.round(
        (t === 'sand' ? modeBalance().sandUpgradeHpBonus : BALANCE.combat.towerUpgradeHpBonus) * 100
      ) +
      '% max HP.</p>' +
      [0, 1, 2].map((p) => pathTable(t, p)).join('');
  return (
    r +
    '<div class="sh">See also</div><p>' +
    TLIST.filter((x) => x !== t)
      .slice(0, 4)
      .map((x) => WL('t:' + x, tname(x)))
      .join(' · ') +
    '</p>'
  );
}
// Compose an enemy article from its stats, spawn rules, and strategy notes.
function enemyPage(t) {
  const D = ETYPES[t],
    ew = EW[t];
  let r =
    '<table class="ib"><caption>' +
    ename(t) +
    '</caption><tr><td colspan="2">' +
    wimg(t, 1) +
    '</td></tr>' +
    row('Type', 'Enemy') +
    row('Health', D.hp) +
    row('Speed', D.spd) +
    row('Damage/s', D.dps) +
    row('HQ damage', D.dmgHQ) +
    row('Bounty', '⛁ ' + D.reward) +
    row('First seen', 'Wave ' + firstWave(t));
  if (D.arm) r += row('Bullet damage', Math.round(D.arm * 100) + '%');
  if (D.emr) r += row('Tesla damage', Math.round(D.emr * 100) + '%');
  r +=
    '</table><div class="cr">' +
    WL('main', 'Main page') +
    ' › ' +
    WL('enemies', 'Enemies') +
    ' › ' +
    ename(t) +
    '</div><div class="wt">' +
    ename(t) +
    '</div><p><b>' +
    ename(t) +
    '</b> — ' +
    DE[t] +
    '</p><div class="sh">Behaviour</div><p>' +
    ew[1] +
    '</p><div class="sh">Counters</div><p class="good">▲ Best answers: ' +
    ew[0] +
    '</p>';
  return (
    r +
    '<div class="sh">See also</div><p>' +
    ELIST.filter((x) => x !== t)
      .slice(0, 4)
      .map((x) => WL('e:' + x, ename(x)))
      .join(' · ') +
    '</p>'
  );
}
const WV = GAME_WIKI.waveModifiers;
function wavePage() {
  let r =
    '<div class="cr">' +
    WL('main', 'Main page') +
    ' \u203a Waves</div><div class="wt">Waves</div><p>Waves are endless. Each one is bigger and tougher than the last: enemy health grows ' +
    Math.round(BALANCE.waves.enemyHpPerWave * 100) +
    '% per wave and speed ' +
    Math.round(BALANCE.waves.enemySpeedPerWave * 100) +
    '%. Clearing a wave pays bonus supply; in Base Game and Compact it also advances the frontier.</p>';
  r +=
    '<div class="sh">Standard waves</div><p>Wave size is 4 + 2 per wave number. New enemy types join as you climb:</p><table class="wk"><tr><th></th><th>Enemy</th><th>Appears</th></tr>' +
    ELIST.slice()
      .sort((a, b) => firstWave(a) - firstWave(b))
      .map(
        (t) =>
          '<tr><td>' +
          wimg(t, 1) +
          '</td><td>' +
          WL('e:' + t, ename(t)) +
          '</td><td>Wave ' +
          firstWave(t) +
          '+</td></tr>'
      )
      .join('') +
    '</table>';
  r +=
    '<div class="sh">Juggernaut waves</div><p>Every 5th wave adds a <b>Boss</b> to the middle of the queue. Save your Airstrike for it. Boss waves can also roll a modifier.</p>';
  r +=
    '<div class="sh">Wave modifiers</div><p>From wave 4, about 55% of waves roll one modifier, shown in the banner and the top bar.</p>';
  for (const m of WV)
    r +=
      '<table class="wk"><tr><th colspan="2">' +
      m[0] +
      ' <small style="color:#9cc3a0">\u00b7 ' +
      m[1] +
      '</small></th></tr><tr><td style="width:96px">' +
      m[3]
        .map(
          (t) =>
            '<img style="display:inline-block;width:40px;height:40px" src="' + icon(t, 1) + '">'
        )
        .join('') +
      '</td><td><b>Effect:</b> ' +
      m[2] +
      '<br><b class="good">Counter:</b> ' +
      m[4] +
      '</td></tr></table>';
  return r;
}
function modesList() {
  return (
    '<div class="cr">' +
    WL('main', 'Main page') +
    ' \u203a Modes</div><div class="wt">Game modes</div><p>Pick a mode from the Play menu. Tap a mode to read its entry.</p>' +
    Object.keys(MODES)
      .map((k) => {
        const m = MODES[k];
        return (
          '<a data-p="m:' +
          k +
          '" style="display:block;text-decoration:none;margin:10px 0;padding:14px;border:2px solid ' +
          m.col +
          ';border-radius:8px;background:' +
          m.col +
          '22"><b style="color:' +
          m.col +
          ';font-size:1.3em;letter-spacing:2px">' +
          m.name.toUpperCase() +
          '</b><br><span style="color:#d8e8d4">' +
          m.desc +
          '</span><br><small style="color:#ffd85a">' +
          m.cols +
          ' lanes \u00b7 read entry \u203a</small></a>'
        );
      })
      .join('') +
    '<a data-p="sandbox" style="display:block;text-decoration:none;margin:10px 0;padding:14px;border:2px solid #ffd85a;border-radius:8px;background:#ffd85a22"><b style="color:#ffd85a;font-size:1.3em;letter-spacing:2px">SANDBOX</b><br><span style="color:#d8e8d4">A toggle that works with any mode. Spawn enemies, set money and HQ.</span><br><small style="color:#ffd85a">toggle \u00b7 read entry \u203a</small></a>'
  );
}
function modePage(k) {
  const m = MODES[k];
  const info = GAME_WIKI.modeInfo[k];
  return (
    '<table class="ib" style="border-color:' +
    m.col +
    '"><caption style="background:' +
    m.col +
    '">' +
    m.name +
    '</caption>' +
    row('Lanes', m.cols) +
    row('Rows', ROWS) +
    row('Tiles', m.cols * ROWS) +
    row('Waves', 'Endless') +
    row('Ranks', 'Yes') +
    '</table><div class="cr">' +
    WL('main', 'Main page') +
    ' \u203a ' +
    WL('modes', 'Modes') +
    ' \u203a ' +
    m.name +
    '</div><div class="wt">' +
    m.name +
    '</div><p><b>' +
    m.name +
    '</b> \u2014 ' +
    m.desc +
    '</p><div class="sh">Overview</div><p>' +
    info[0] +
    '</p><div class="sh">Strategy</div><p>' +
    info[1] +
    '</p><div class="sh">Recommended for</div><p>' +
    info[2] +
    '</p><div class="sh">See also</div><p>' +
    Object.keys(MODES)
      .filter((x) => x !== k)
      .map((x) => WL('m:' + x, MODES[x].name))
      .join(' \u00b7 ') +
    ' \u00b7 ' +
    WL('guides', 'Strategy guides') +
    '</p>'
  );
}
// Select and render the current wiki section/page into the wiki content container.
function wikiBody() {
  if (wq) {
    const q = wq.toLowerCase(),
      hits = [];
    for (const t of TLIST)
      if ((tname(t) + DT[t]).toLowerCase().includes(q))
        hits.push(['t:' + t, tname(t), DT[t], wimg(t, 0)]);
    for (const t of ELIST)
      if ((ename(t) + DE[t]).toLowerCase().includes(q))
        hits.push(['e:' + t, ename(t), DE[t], wimg(t, 1)]);
    return (
      '<div class="wt">Search results</div>' +
      (hits.length
        ? '<table class="wk">' +
          hits
            .map(
              (h) =>
                '<tr><td style="width:40px">' +
                h[3] +
                '</td><td>' +
                WL(h[0], h[1]) +
                '<br><small>' +
                h[2] +
                '</small></td></tr>'
            )
            .join('') +
          '</table>'
        : '<p>No pages match "' + wq.replace(/[<&]/g, '') + '".</p>')
    );
  }
  if (wp[1] === ':') {
    const id = wp.slice(2);
    return wp[0] === 't' ? towerPage(id) : wp[0] === 'm' ? modePage(id) : enemyPage(id);
  }
  if (wp === 'modes') return modesList();
  if (wp === 'sandbox')
    return (
      '<table class="ib" style="border-color:#ffd85a"><caption style="background:#ffd85a;color:#000">Sandbox</caption>' +
      row('Type', 'Toggle') +
      row('Works with', 'Any mode') +
      row('Waves', 'Paused') +
      row('Money', 'Infinite (default)') +
      row('HQ', 'Infinite (default)') +
      '</table><div class="cr">' +
      WL('main', 'Main page') +
      ' \u203a ' +
      WL('modes', 'Modes') +
      ' \u203a Sandbox</div><div class="wt">Sandbox</div><p><b>Sandbox</b> \u2014 a testing toggle in the Play menu. Switch it on, then choose Base Game, Compact or Darkness Overtaken to start a run with the sandbox panel.</p><div class="sh">Spawning</div><p>A row of buttons spawns any enemy, including the Juggernaut. With <b>Pick lane</b> OFF the enemy appears in a random lane. With it ON, select an enemy and tap the enemy territory of a lane to place it there.</p><div class="sh">Resources</div><p>Set money and HQ health with the SET buttons. Infinite money and Infinite HQ are ON by default; setting a value turns the matching toggle off. Clear enemies removes everything on the field.</p><div class="sh">Notes</div><p>Waves do not start while the sandbox is active. Perfect for testing upgrade paths, counters and mode rules such as Darkness Overtaken.</p><div class="sh">See also</div><p>' +
      WL('modes', 'All modes') +
      ' \u00b7 ' +
      WL('enemies', 'Enemies') +
      '</p>'
    );
  if (wp === 'towers')
    return (
      '<div class="cr">' +
      WL('main', 'Main page') +
      ' › Towers</div><div class="wt">Towers</div><p>Every defensive structure you can build on your side of the frontier.</p><table class="wk"><tr><th></th><th>Name</th><th>Cost</th><th>Role</th></tr>' +
      TLIST.map(
        (t) =>
          '<tr><td>' +
          wimg(t, 0) +
          '</td><td>' +
          WL('t:' + t, tname(t)) +
          '</td><td>' +
          (TYPES[t] ? '⛁' + TYPES[t].cost : '—') +
          '</td><td><small>' +
          DT[t] +
          '</small></td></tr>'
      ).join('') +
      '</table>'
    );
  if (wp === 'enemies')
    return (
      '<div class="cr">' +
      WL('main', 'Main page') +
      ' › Enemies</div><div class="wt">Enemies</div><p>Hostile units marching down the grid toward your HQ.</p><table class="wk"><tr><th></th><th>Name</th><th>HP</th><th>Speed</th><th>Wave</th></tr>' +
      ELIST.map(
        (t) =>
          '<tr><td>' +
          wimg(t, 1) +
          '</td><td>' +
          WL('e:' + t, ename(t)) +
          '</td><td>' +
          ETYPES[t].hp +
          '</td><td>' +
          ETYPES[t].spd +
          '</td><td>' +
          firstWave(t) +
          '+</td></tr>'
      ).join('') +
      '</table>'
    );
  if (wp === 'updates') return GAME_WIKI.updates;
  if (wp === 'waves') return wavePage();
  if (wp === 'guides')
    return (
      '<div class="cr">' +
      WL('main', 'Main page') +
      ' › Guides</div><div class="wt">Strategy guides</div>' +
      GUIDE_HTML
    );
  return (
    '<div class="wt">Welcome to the Frontline Wiki</div><p>The free field manual for the war on the grid. Hold the frontier, protect your HQ, and learn every <b>' +
    TLIST.length +
    ' towers</b> and <b>' +
    ELIST.length +
    ' enemy types</b>.</p><p>New? Read ' +
    WL('t:depot', 'Supply Depot') +
    ' first, then the ' +
    WL('guides', 'strategy guides') +
    '.</p><div class="sh">Towers</div>' +
    grid(TLIST, 0) +
    '<div class="sh">Enemies</div>' +
    grid(ELIST, 1) +
    '<div class="sh">Wave modifiers</div><p>From wave 4: ' +
    MODS.join(' · ') +
    '. See ' +
    WL('waves', 'Waves') +
    ' for details.</p><div class="sh">Ranks</div><p>' +
    RANKS.join(' › ') +
    '</p>'
  );
}
function wikiFill() {
  const w = $('wiki');
  $('wb').innerHTML = wikiBody();
  const s = wq ? '' : wp[1] === ':' ? { t: 'towers', m: 'modes' }[wp[0]] || 'enemies' : wp;
  w.querySelectorAll('.wn a').forEach((a) => a.classList.toggle('on', a.dataset.p === s));
  w.scrollTop = 0;
}
// Own the wiki overlay's visibility and optional page navigation.
function openWiki(on, p) {
  wikiOn = on;
  const w = $('wiki');
  w.style.display = on ? 'block' : 'none';
  if (!on) {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    return;
  }
  if (p) wp = p;
  wq = '';
  w.innerHTML =
    '<div class="wh"><b class="wl" data-p="main">★ FRONTLINE WIKI</b><span class="wx" data-x="1">✕ CLOSE</span></div><input id="wsq" placeholder="Search towers, enemies…" autocomplete="off"><div class="wn"><a data-p="main">Main</a><a data-p="towers">Towers</a><a data-p="enemies">Enemies</a><a data-p="waves">Waves</a><a data-p="modes">Modes</a><a data-p="guides">Guides</a><a data-p="updates">Log</a></div><div id="wb"></div>';
  wikiFill();
}
$('wiki').addEventListener('click', (e) => {
  if (e.target.closest('[data-x]')) {
    openWiki(false);
    return;
  }
  const a = e.target.closest('[data-p]');
  if (!a) return;
  wp = a.dataset.p;
  wq = '';
  $('wsq').value = '';
  wikiFill();
});
$('wiki').addEventListener('input', (e) => {
  if (e.target.id !== 'wsq') return;
  wq = e.target.value.trim();
  wikiFill();
});
$('wk').addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  openWiki(!wikiOn);
});
