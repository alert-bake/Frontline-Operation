// Simulation-facing HUD and tower selection UI. Loaded after simulation.js.
// Build the selector from the game's data and registered SVG assets.
function buildTowerSelector() {
  const selector = $('tower-selector');
  const labels = { rifle: 'RIFLE', sand: 'WALL', air: 'AIRSTRIKE' };
  const types = [...Object.keys(TYPES), 'air'];
  selector.replaceChildren();
  for (const type of types) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tower-btn';
    button.dataset.t = type;
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', labels[type] || NAMES[type] || type.toUpperCase());

    const icon = document.createElement('span');
    icon.className = 'tower-icon';
    if (type === 'air') {
      icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 13.2 10.2 11 15.5 3.5c.5-.7 1.5-.3 1.4.5l-.8 6.1 5.2 2.2c.9.4.7 1.7-.3 1.8l-5.7.5-2.8 5.1c-.4.8-1.6.6-1.7-.3l-.5-4.6-7.6.8c-1 .1-1.5-1.2-.6-1.9Z" fill="currentColor"/></svg>';
    } else {
      const asset = RENDER_ASSET_DEFS.towers && RENDER_ASSET_DEFS.towers[type];
      if (asset && asset.src) {
        const image = document.createElement('img');
        image.src = 'assets/' + asset.src;
        image.alt = '';
        image.draggable = false;
        icon.append(image);
      }
    }

    const name = document.createElement('span');
    name.className = 'tower-name';
    name.textContent = labels[type] || NAMES[type] || type.toUpperCase();
    const charge = document.createElement('span');
    charge.className = 'tower-charge';
    button.append(icon, name, charge);
    selector.append(button);
  }
  towerButtons = [...selector.querySelectorAll('.tower-btn')];
}

// Refresh HUD, selector states and selected-tower details.
function updUI(light) {
  const s =
    Math.floor(S.supply) + '|' + S.hq + '|' + S.wave + '|' + S.sel + '|' +
    ((S.strike * 20) | 0) + '|' + S.mod + '|' + sets.autoDeselect;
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

  towerButtons.forEach((button) => {
    const type = button.dataset.t;
    button.classList.toggle('sel', S.sel === type);
    button.classList.toggle('lock', !unlocked(type));
    button.classList.toggle('poor', type !== 'air' && S.supply < TYPES[type].cost);
    button.setAttribute('aria-pressed', String(S.sel === type));
    const charge = button.querySelector('.tower-charge');
    if (type === 'air' && charge) charge.style.width = S.strike * 100 + '%';
  });

  const selected = S.sel;
  const info = $('selected-tower-info');
  info.style.display = selected ? 'grid' : 'none';
  if (selected) {
    const isAirstrike = selected === 'air';
    const displayName = isAirstrike ? 'AIRSTRIKE' : (NAMES[selected] || ({ rifle: 'RIFLE', sand: 'WALL' }[selected] || selected.toUpperCase()));
    $('selected-tower-name').textContent = displayName;
    $('selected-tower-cost').textContent = isAirstrike
      ? (S.strike >= 1 ? 'SPECIAL ABILITY · READY' : 'SPECIAL ABILITY · CHARGING ' + Math.floor(S.strike * 100) + '%')
      : 'COST · ' + TYPES[selected].cost + ' SUPPLY';
    $('selected-upgrades').disabled = isAirstrike;
    $('auto-select-toggle').disabled = isAirstrike;
    $('auto-select-toggle').classList.toggle('on', !sets.autoDeselect);
    $('auto-select-toggle').setAttribute('aria-pressed', String(!sets.autoDeselect));
  }
}
// Toggle a tower type selection and clear any currently open upgrade panel.
function select(t) {
  S.sel = S.sel === t ? null : t;
  S.pick = null;
  drawUp();
  tone(700, 0.05, 'square', 0.06);
  updUI();
}

// Create the dynamic controls before the runtime performs its initial HUD refresh.
buildTowerSelector();
