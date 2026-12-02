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
const modeBalance = () => BALANCE.modes[mode] || BALANCE.modes.base;
const ROWS = BALANCE.world.rows,
  START_SUPPLY = BALANCE.world.startSupply,
  HQ_MAX = BALANCE.world.hqMax,
  STRIKE_KILLS = BALANCE.world.strikeKills;
const E0 = {},
  pcm = {};
const DEBUG_CHEATS = {
  ignoreCrosspath: false,
  attackSpeed: 1,
  damage: 1,
  range: 1,
  enemyHealth: 1,
  enemySpeed: 1,
  supply: 1,
  enemyArmor: 1,
  enemyCount: 1,
  hqDamage: 1,
  pendingWave: 0,
};
// Resolve all purchased upgrades directly from the registry. Path C effects use the
// latest purchased value; A/B special effects retain their strongest-value behaviour.
function pcmk(u) {
  const result = {},
    definition = UPGRADE_REGISTRY.towers[u.t];
  if (!definition) return result;
  for (const path of Object.keys(definition.paths)) {
    const level = u['p' + path.toLowerCase()] | 0;
    const upgrades = definition.paths[path]?.upgrades || [];
    const pathEffects = {};
    for (let i = 0; i < level; i++) {
      const upgrade = upgrades[i];
      if (!upgrade) continue;
      for (const [key, value] of Object.entries(upgrade.modifiers || {})) {
        if (typeof value === 'number' && key !== 'finalDamageMultiplier') result[key] = (result[key] || 0) + value;
        else if (value) result[key] = value;
      }
      Object.assign(pathEffects, upgrade.effects || {});
    }
    // Preserve the original rule: the latest tier on each path wins, then
    // overlapping path effects resolve to the strongest value.
    for (const [key, value] of Object.entries(pathEffects)) {
      if (typeof value === 'number') result[key] = Math.max(result[key] || 0, value);
      else if (value) result[key] = value;
    }
  }
  return result;
}
// Cache resolved effects because combat asks for them repeatedly.
const pcx = (u) => {
  if (!UPGRADE_REGISTRY.towers[u.t]) return E0;
  const k = u.t + ':' + u.pa + ':' + u.pb + ':' + (u.pc | 0) + ':' + (u.pd | 0);
  return pcm[k] || (pcm[k] = pcmk(u));
};
function rifleAdvancedAvailable(tower) {
  if (!tower || tower.t !== 'rifle') return false;
  if (pcx(tower).advancedTargeting) return true;
  if (!S) return false;
  let towerCol = -1, towerRow = -1;
  for (let row = 0; row < ROWS && towerRow < 0; row++)
    for (let col = 0; col < COLS; col++)
      if (S.cells[row][col] === tower) { towerCol = col; towerRow = row; break; }
  if (towerRow < 0) return false;
  for (let row = 0; row < ROWS; row++)
    for (let col = 0; col < COLS; col++) {
      const source = S.cells[row][col];
      if (!source || source === tower || source.t !== 'rifle') continue;
      const effects = pcx(source);
      if (!effects.advancedTargetingAura) continue;
      const dx = col - towerCol, dy = row - towerRow;
      const range = (TYPES.rifle.range + (effects.rangeBonus || 0)) * DEBUG_CHEATS.range;
      if (dx * dx + dy * dy <= range * range) return true;
    }
  return false;
}
const UPGRADE_PATHS = ['A', 'B', 'C', 'D'];
const pathKey = (i) => 'p' + UPGRADE_PATHS[i].toLowerCase();
const pv = (u, i) => u[pathKey(i)] | 0;
// A path may reach its own maximum tier; only one path may advance beyond tier 2.
const lockd = (u, i) => {
  const paths = UPGRADE_REGISTRY.towers[u.t]?.paths || {};
  const path = UPGRADE_PATHS[i];
  const levels = UPGRADE_PATHS.map((key) => u['p' + key.toLowerCase()] | 0);
  const maxTier = paths[path]?.upgrades?.length || 0;
  return levels[i] >= maxTier || (!DEBUG_CHEATS.ignoreCrosspath && levels[i] >= 2 && levels.some((level, j) => j !== i && level > 2));
};
const SB = { on: false, want: false, lane: false, sel: 'inf', inf: true, invhq: true, open: false };
