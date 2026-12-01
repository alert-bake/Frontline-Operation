// Game data and shared constants. Loaded in order by index.html.
// Storage adapter: use localStorage when available, otherwise keep settings for this page session.
const store = (() => {
  let m = {};
  try {
    const t = '__t';
    localStorage.setItem(t, t);
    localStorage.removeItem(t);
    return localStorage;
  } catch (e) {
    return {
      getItem: (k) => (k in m ? m[k] : null),
      setItem: (k, v) => {
        m[k] = String(v);
      },
      removeItem: (k) => {
        delete m[k];
      },
    };
  }
})();
let COLS = 7,
  mode = 'base';
const fmt = (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
// The loader publishes all JSON data before these scripts execute; keep the game data centralized there.
const {
  BALANCE,
  MODES,
  TYPES,
  UNLOCK,
  UPGRADE_REGISTRY,
  DT,
  DE,
  NAMES,
  MODS,
  RANKS,
  UC,
  ETYPES,
  PAL,
  UI_TEXT,
  WIKI: GAME_WIKI,
  ASSETS: RENDER_ASSET_DEFS,
} = window.GAME_DATA;
// Compatibility views are derived from the unified registry; upgrade definitions live in one place.
const UP = {}, PCT = {}, SXP = {}, PTN = {};
for (const [tower, definition] of Object.entries(UPGRADE_REGISTRY.towers)) {
  UP[tower] = [];
  PTN[tower] = [];
  for (const path of ['A', 'B', 'C']) {
    const branch = definition.paths[path];
    if (!branch) continue;
    PTN[tower].push(branch.name);
    UP[tower].push(branch.upgrades.map((upgrade) => upgrade.name));
    if (path === 'C') PCT[tower] = branch.upgrades.map((upgrade) => [upgrade.name, upgrade.effects]);
    else {
      const special = branch.upgrades.slice(2).map((upgrade) => upgrade.effects);
      if (special.some((effects) => Object.keys(effects).length)) {
        SXP[tower] = SXP[tower] || {};
        SXP[tower][path] = special;
      }
    }
  }
}
const modeBalance = () => BALANCE.modes[mode] || BALANCE.modes.base;
const ROWS = BALANCE.world.rows,
  START_SUPPLY = BALANCE.world.startSupply,
  HQ_MAX = BALANCE.world.hqMax,
  STRIKE_KILLS = BALANCE.world.strikeKills;
const PCL = {},
  E0 = {};
for (const t in PCT) {
  UP[t][2] = PCT[t].map((x) => x[0]);
  const acc = {};
  PCL[t] = [E0];
  for (const x of PCT[t]) {
    Object.assign(acc, x[1]);
    PCL[t].push(Object.assign({}, acc));
  }
}
const pcm = {},
  pcmax = (o, s) => {
    for (const k in s) o[k] = Math.max(o[k] || 0, s[k]);
  };
// Merge the effects granted by a unit's two upgrade paths and its crosspath level.
function pcmk(u) {
  const o = {},
    t = u.t,
    definition = UPGRADE_REGISTRY.towers[t];
  // Additive modifiers are accumulated from every purchased tier.
  for (const [path, level] of [['A', u.pa], ['B', u.pb]]) {
    const upgrades = definition && definition.paths[path] && definition.paths[path].upgrades;
    if (!upgrades) continue;
    for (let i = 0; i < level; i++) {
      const modifiers = upgrades[i].modifiers || {};
      for (const [key, value] of Object.entries(modifiers)) {
        if (typeof value === 'number' && key !== 'finalDamageMultiplier') o[key] = (o[key] || 0) + value;
        else if (value) o[key] = value;
      }
    }
  }
  // Special effects retain their existing strongest-value / latest-tier merge rules.
  for (const [p, n] of [['A', u.pa], ['B', u.pb]]) {
    const a = SXP[t] && SXP[t][p];
    if (a && n >= 3) {
      const f = {};
      for (let i = 0; i < n - 2; i++) Object.assign(f, a[i]);
      pcmax(o, f);
    }
  }
  if (PCL[t]) pcmax(o, PCL[t][u.pc | 0]);
  return o;
}
// Cache the merged upgrade effects because combat asks for them repeatedly.
const pcx = (u) => {
  if (!PCL[u.t]) return E0;
  const k = u.t + u.pa + u.pb + (u.pc | 0);
  return pcm[k] || (pcm[k] = pcmk(u));
};
const pv = (u, i) => [u.pa, u.pb, u.pc | 0][i];
// A path is capped at level 4; reaching level 3 on another path blocks further investment here.
const lockd = (u, i) => {
  const p = [u.pa, u.pb, u.pc | 0];
  return p[i] >= 4 || (p[i] >= 2 && p.some((v, j) => j !== i && v > 2));
};
const SB = { on: false, want: false, lane: false, sel: 'inf', inf: true, invhq: true, open: false };
