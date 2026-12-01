// Canvas rendering. Loaded in order by index.html.
// render
// Draw a rectangle centered on (x, y), used for compact pixel-style details.
function rr(x, y, w, h) {
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
}
// Shared asset registry. SVG and raster files are decoded by the browser and drawn by Canvas.
const renderAssetDefinitions = RENDER_ASSET_DEFS || {};
const renderAssetCache = new Map();
const renderAssetPattern = /^[a-zA-Z0-9_./-]+\.(?:svg|png|jpe?g|webp|gif)$/i;
function registerRenderAsset(id, definition) {
  if (typeof id !== 'string' || !/^[a-zA-Z0-9_.:-]+$/.test(id)) return false;
  const entry = typeof definition === 'string' ? { src: definition } : definition;
  if (!entry || typeof entry.src !== 'string' || !renderAssetPattern.test(entry.src) ||
      entry.src.startsWith('/') || entry.src.split('/').includes('..')) return false;
  if (entry.fit != null && entry.fit !== 'contain' && entry.fit !== 'cover') return false;
  const scale = entry.scale == null ? 1 : Number(entry.scale);
  if (!Number.isFinite(scale) || scale <= 0 || scale > 8) return false;
  const fit = entry.fit || 'contain';
  const old = renderAssetCache.get(id);
  if (old && old.src === entry.src && old.fit === fit && old.scale === scale) return true;
  const image = new Image();
  const record = { src: entry.src, image, loaded: false, failed: false, fit, scale };
  renderAssetCache.set(id, record);
  image.decoding = 'async';
  image.onload = () => { record.loaded = true; };
  image.onerror = () => { record.failed = true; };
  image.src = new URL('assets/' + entry.src, document.baseURI).href;
  return true;
}
for (const [group, entries] of Object.entries(renderAssetDefinitions)) {
  if (!entries || typeof entries !== 'object') continue;
  for (const [name, definition] of Object.entries(entries)) registerRenderAsset(group + ':' + name, definition);
}
function drawRenderAsset(id, x, y, width, height) {
  const asset = renderAssetCache.get(id);
  if (!asset || !asset.loaded || asset.failed) return false;
  const image = asset.image;
  const scale = asset.scale;
  const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
  if (!iw || !ih) return false;
  let dw = width * scale, dh = height * scale;
  if (asset.fit === 'cover') {
    const factor = Math.max(dw / iw, dh / ih);
    dw = iw * factor; dh = ih * factor;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - width / 2, y - height / 2, width, height);
    ctx.clip();
    ctx.drawImage(image, x - dw / 2, y - dh / 2, dw, dh);
    ctx.restore();
  } else {
    const factor = Math.min(dw / iw, dh / ih);
    dw = iw * factor; dh = ih * factor;
    ctx.drawImage(image, x - dw / 2, y - dh / 2, dw, dh);
  }
  return true;
}
// Public registration surface for future mods; gameplay remains independent of asset loading.
window.FO_RENDER_ASSETS = Object.freeze({
  register: registerRenderAsset,
  unregister: (id) => renderAssetCache.delete(id),
  draw: drawRenderAsset,
  has: (id) => renderAssetCache.has(id),
  status: (id) => {
    const asset = renderAssetCache.get(id);
    return !asset ? 'missing' : asset.failed ? 'error' : asset.loaded ? 'ready' : 'loading';
  },
});
// A half-resolution glow buffer keeps the optional fake-RTX bloom inexpensive.
const bloomCanvas = document.createElement('canvas');
const bloomCtx = bloomCanvas.getContext('2d');
function drawBloom() {
  if (!sets.rtx) return;
  const bw = Math.max(1, Math.ceil(W / 2)), bh = Math.max(1, Math.ceil(H / 2));
  if (bloomCanvas.width !== bw || bloomCanvas.height !== bh) {
    bloomCanvas.width = bw;
    bloomCanvas.height = bh;
  }
  bloomCtx.setTransform(0.5, 0, 0, 0.5, 0, 0);
  bloomCtx.clearRect(0, 0, W, H);
  bloomCtx.globalCompositeOperation = 'lighter';
  bloomCtx.shadowBlur = 7;
  for (const f of fx) {
    // Ion range rings, Tesla beams and smoke are effects, not light sources.
    if (f.kind !== 0) continue;
    const a = Math.max(0, f.life / f.max);
    bloomCtx.globalAlpha = a * 0.55;
    bloomCtx.shadowColor = f.col;
    bloomCtx.fillStyle = f.col;
    bloomCtx.beginPath();
    bloomCtx.arc(f.x, f.y, Math.max(2, CS * f.size * 0.55), 0, 6.28);
    bloomCtx.fill();
  }
  bloomCtx.globalAlpha = 0.55;
  bloomCtx.shadowColor = '#fff3b0';
  bloomCtx.fillStyle = '#fff3b0';
  for (const s of S.shells) {
    if (s.t < 0) continue;
    const x = s.x0 + (cx_(s.c) - s.x0) * s.t;
    const y = s.y0 + (cy_(s.y) - s.y0) * s.t - Math.sin(s.t * Math.PI) * CS * 2;
    bloomCtx.beginPath();
    bloomCtx.arc(x, y, 3, 0, 6.28);
    bloomCtx.fill();
  }
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const u = S.cells[r][c];
    if (!u || u.t !== 'tesla') continue;
    const x = cx_(c), y = cy_(r);
    bloomCtx.globalAlpha = 0.3;
    bloomCtx.shadowColor = u.t === 'tesla' ? '#4fe8ff' : '#7cf0c0';
    bloomCtx.fillStyle = bloomCtx.shadowColor;
    bloomCtx.beginPath();
    bloomCtx.arc(x, y, CS * 0.12, 0, 6.28);
    bloomCtx.fill();
  }
  bloomCtx.globalAlpha = 1;
  bloomCtx.shadowBlur = 0;
  ctx.save();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = 0.3;
  ctx.drawImage(bloomCanvas, 0, 0, W, H);
  ctx.restore();
}
// Draw the entire frame from the current game state; this function does not advance gameplay.
function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.drawImage(bgc, 0, 0, W, H);
  const sx = (Math.random() - 0.5) * shake * sets.shake * (sets.reduceMotion ? 0.2 : 1),
    sy = (Math.random() - 0.5) * shake * sets.shake * (sets.reduceMotion ? 0.2 : 1);
  ctx.translate(sx, sy);
  const gw = CS * COLS,
    gh = CS * ROWS,
    fy = OY + S.frontier * CS,
    t = performance.now() / 1000;
  ctx.fillStyle = PAL.foe;
  ctx.fillRect(OX, OY, gw, fy - OY);
  ctx.fillStyle = PAL.own;
  ctx.fillRect(OX, fy, gw, OY + gh - fy);
  ctx.strokeStyle = PAL.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let c = 0; c <= COLS; c++) {
    ctx.moveTo(OX + c * CS, OY);
    ctx.lineTo(OX + c * CS, OY + gh);
  }
  for (let r = 0; r <= ROWS; r++) {
    ctx.moveTo(OX, OY + r * CS);
    ctx.lineTo(OX + gw, OY + r * CS);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,74,58,.35)';
  ctx.font = `bold ${CS * 0.28}px Courier New`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▼ HOSTILE ADVANCE ▼', W / 2, OY + CS * 0.3);
  ctx.save();
  ctx.strokeStyle = PAL.ownLine;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -t * 20;
  ctx.beginPath();
  ctx.moveTo(OX, fy);
  ctx.lineTo(OX + gw, fy);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(79,195,255,.7)';
  ctx.font = `bold ${CS * 0.24}px Courier New`;
  ctx.textAlign = 'left';
  ctx.fillText('FRONTIER', OX + 3, fy + CS * 0.18);
  ctx.fillStyle = 'rgba(79,195,255,.25)';
  ctx.fillRect(OX, OY + gh - 3, gw, 3);
  const cu = S.cur;
  if (document.body.classList.contains('pc')) {
    const ok = cu.r >= S.frontier;
    ctx.strokeStyle = ok ? PAL.gold : '#ff6b5a';
    ctx.lineWidth = 2;
    ctx.strokeRect(OX + cu.c * CS + 2, OY + cu.r * CS + 2, CS - 4, CS - 4);
  }
  {
    let rc = null,
      rg = 0;
    const pk = S.pick && S.cells[S.pick.r][S.pick.c];
    if (pk && TYPES[pk.t].range) {
      rc = S.pick;
      rg = TYPES[pk.t].range + 0.35 * pk.pb;
    } else if (TYPES[S.sel] && TYPES[S.sel].range && document.body.classList.contains('pc')) {
      rc = S.cur;
      rg = TYPES[S.sel].range;
    }
    if (rc) {
      ctx.fillStyle = 'rgba(255,216,90,.07)';
      ctx.strokeStyle = 'rgba(255,216,90,.5)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(cx_(rc.c), cy_(rc.r), rg * CS, 0, 6.28);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const u = S.cells[r][c];
      if (!u) continue;
      const x = cx_(c),
        y = cy_(r),
        s = CS * (0.72 + u.punch * 0.12);
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath();
      ctx.ellipse(x, y + CS * 0.32, s * 0.45, CS * 0.1, 0, 0, 6.28);
      ctx.fill();
      if (drawRenderAsset('towers:' + u.t, x, y, s, s)) {
        // Keep gameplay state markers visible when a tower uses custom artwork.
        ctx.fillStyle = '#ff7ad9';
        for (let i = 0; i < (u.pc | 0); i++)
          ctx.fillRect(x - s / 2 - 6, y - s / 2 + 3 + i * 7, 4, 5);
        ctx.fillStyle = PAL.gold;
        for (let i = 0; i < u.pa; i++) ctx.fillRect(x - s / 2 + 3 + i * 7, y - s / 2 - 6, 5, 4);
        ctx.fillStyle = '#4fe8ff';
        for (let i = 0; i < u.pb; i++) ctx.fillRect(x - s / 2 + 3 + i * 7, y + s / 2 + 2, 5, 4);
        if (u.hp < u.max) {
          ctx.fillStyle = '#300';
          ctx.fillRect(x - s / 2, y + s * 0.42, s, 3);
          ctx.fillStyle = '#5f5';
          ctx.fillRect(x - s / 2, y + s * 0.42, (s * u.hp) / u.max, 3);
        }
        continue;
      }
      if (u.t === 'mine') {
        ctx.fillStyle = '#5a4a26';
        ctx.beginPath();
        ctx.arc(x, y, s * 0.2, 0, 6.28);
        ctx.fill();
        ctx.strokeStyle = '#a8935c';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = Math.sin(t * 6 + c) > 0 ? '#ff4a3a' : '#600';
        ctx.fillRect(x - 2, y - 2, 4, 4);
        continue;
      }
      if (u.t === 'sand') {
        ctx.fillStyle = u.hurt ? '#fff' : '#a8935c';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.ellipse(x + (i - 1) * s * 0.3, y + s * 0.1, s * 0.18, s * 0.13, 0, 0, 6.28);
          ctx.fill();
        }
        for (let i = 0; i < 2; i++) {
          ctx.beginPath();
          ctx.ellipse(x + (i - 0.5) * s * 0.3, y - s * 0.1, s * 0.18, s * 0.13, 0, 0, 6.28);
          ctx.fill();
        }
        ctx.strokeStyle = '#5d4f2c';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        const w = s,
          h = s * 0.68;
        ctx.fillStyle = u.hurt ? '#fff' : '#0d2a40';
        ctx.fillRect(x - w / 2, y - h / 2, w, h);
        ctx.strokeStyle = UC[u.t];
        ctx.lineWidth = 2;
        ctx.strokeRect(x - w / 2, y - h / 2, w, h);
        ctx.beginPath();
        if (u.t === 'rifle') {
          ctx.moveTo(x - w / 2, y - h / 2);
          ctx.lineTo(x + w / 2, y + h / 2);
          ctx.moveTo(x + w / 2, y - h / 2);
          ctx.lineTo(x - w / 2, y + h / 2);
          ctx.stroke();
        } else if (u.t === 'mg') {
          ctx.moveTo(x - w / 2, y - h * 0.15);
          ctx.lineTo(x + w / 2, y - h * 0.15);
          ctx.moveTo(x - w / 2, y + h * 0.15);
          ctx.lineTo(x + w / 2, y + h * 0.15);
          ctx.stroke();
        } else if (u.t === 'flame') {
          ctx.moveTo(x - w / 2, y + h / 2);
          ctx.lineTo(x, y - h / 2);
          ctx.lineTo(x + w / 2, y + h / 2);
          ctx.stroke();
        } else if (u.t === 'tesla') {
          ctx.moveTo(x - w / 4, y - h / 2);
          ctx.lineTo(x + w / 6, y);
          ctx.lineTo(x - w / 6, y);
          ctx.lineTo(x + w / 4, y + h / 2);
          ctx.stroke();
        } else if (u.t === 'sniper') {
          ctx.arc(x, y, h * 0.3, 0, 6.28);
          ctx.moveTo(x - w / 2, y);
          ctx.lineTo(x + w / 2, y);
          ctx.stroke();
        } else if (u.t === 'depot') {
          ctx.fillStyle = PAL.gold;
          rr(x, y, w * 0.5, h * 0.18);
          rr(x, y, h * 0.18, h * 0.6);
        } else {
          ctx.fillStyle = '#7cf0c0';
          ctx.arc(x, y, h * 0.22, 0, 6.28);
          ctx.fill();
        }
        ctx.strokeStyle = u.t === 'depot' ? 'rgba(0,0,0,0)' : '#e8fbff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(u.aim) * s * 0.45, y + Math.sin(u.aim) * s * 0.45);
        ctx.stroke();
        ctx.fillStyle = '#ff7ad9';
        for (let i = 0; i < (u.pc | 0); i++)
          ctx.fillRect(x - w / 2 - 6, y - h / 2 + 3 + i * 7, 4, 5);
        ctx.fillStyle = PAL.gold;
        for (let i = 0; i < u.pa; i++) ctx.fillRect(x - w / 2 + 3 + i * 7, y - h / 2 - 6, 5, 4);
        ctx.fillStyle = '#4fe8ff';
        for (let i = 0; i < u.pb; i++) ctx.fillRect(x - w / 2 + 3 + i * 7, y + h / 2 + 2, 5, 4);
      }
      if (u.hp < u.max) {
        ctx.fillStyle = '#300';
        ctx.fillRect(x - s / 2, y + s * 0.42, s, 3);
        ctx.fillStyle = '#5f5';
        ctx.fillRect(x - s / 2, y + s * 0.42, (s * u.hp) / u.max, 3);
      }
    }
  for (const e of S.enemies) {
    const D = ETYPES[e.t],
      x = cx_(e.c) + e.jx * CS,
      y = cy_(e.y) + Math.sin(t * 10 + e.c) * 1.2,
      s = CS * D.r * 1.25;
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath();
    ctx.ellipse(x, y + s * 0.9, s * 0.8, s * 0.25, 0, 0, 6.28);
    ctx.fill();
    ctx.save();
    if (e.cloak) ctx.globalAlpha = 0.4;
    const customEnemy = drawRenderAsset('enemies:' + e.t, x, y, s * 2, s * 2);
    ctx.restore();
    if (!customEnemy) {
      ctx.save();
      ctx.translate(x, y);
      if (e.cloak) ctx.globalAlpha = 0.4;
      ctx.fillStyle = e.hit ? '#fff' : '#3a0d0a';
    ctx.strokeStyle = PAL.hostile;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s, 0);
    ctx.lineTo(0, s);
    ctx.lineTo(-s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    if (e.t === 'inf') {
      ctx.moveTo(-s * 0.4, -s * 0.4);
      ctx.lineTo(s * 0.4, s * 0.4);
      ctx.moveTo(s * 0.4, -s * 0.4);
      ctx.lineTo(-s * 0.4, s * 0.4);
      ctx.stroke();
    } else if (e.t === 'scout') {
      ctx.moveTo(-s * 0.45, s * 0.45);
      ctx.lineTo(s * 0.45, -s * 0.45);
      ctx.stroke();
    } else if (e.t === 'armor') {
      ctx.rect(-s * 0.4, -s * 0.4, s * 0.8, s * 0.8);
      ctx.stroke();
    } else if (e.t === 'sapper') {
      ctx.fillStyle = Math.sin(t * 15) > 0 ? '#ffdd55' : PAL.hostile;
      ctx.arc(0, 0, s * 0.3, 0, 6.28);
      ctx.fill();
    } else if (e.t === 'officer') {
      ctx.moveTo(0, -s * 0.5);
      ctx.lineTo(s * 0.45, s * 0.35);
      ctx.lineTo(-s * 0.45, s * 0.35);
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 5);
      ctx.beginPath();
      ctx.arc(0, 0, CS * 1.4, 0, 6.28);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (e.t === 'boss') {
      ctx.ellipse(0, 0, s * 0.6, s * 0.35, 0, 0, 6.28);
      ctx.moveTo(s * 0.8, 0);
      ctx.arc(0, 0, s * 0.8, 0, 6.28);
      ctx.stroke();
      ctx.fillStyle = PAL.hostile;
      ctx.fillRect(-2, -s * 0.9, 4, s * 0.6);
    } else if (e.t === 'swarm') {
      ctx.arc(0, 0, s * 0.25, 0, 6.28);
      ctx.stroke();
    } else if (e.t === 'medic') {
      ctx.moveTo(-s * 0.45, 0);
      ctx.lineTo(s * 0.45, 0);
      ctx.moveTo(0, -s * 0.45);
      ctx.lineTo(0, s * 0.45);
      ctx.stroke();
    } else if (e.t === 'shield') {
      ctx.rect(-s * 0.55, -s * 0.2, s * 1.1, s * 0.4);
      ctx.rect(-s * 0.3, -s * 0.5, s * 0.6, s);
      ctx.stroke();
    } else {
      ctx.ellipse(0, 0, s * 0.55, s * 0.3, 0, 0, 6.28);
      ctx.stroke();
    }
      ctx.restore();
    }
    if (e.boost) {
      ctx.fillStyle = PAL.gold;
      ctx.fillRect(x + s * 0.7, y - s, 3, 3);
    }
    if (sets.hpbar && e.hp < e.max) {
      ctx.fillStyle = '#300';
      ctx.fillRect(x - s, y - s - 6, s * 2, 3);
      ctx.fillStyle = PAL.hostile;
      ctx.fillRect(x - s, y - s - 6, (s * 2 * e.hp) / e.max, 3);
    }
  }
  for (const s of S.shells) {
    if (s.t < 0) continue;
    const x1 = cx_(s.c),
      y1 = cy_(s.y),
      x = s.x0 + (x1 - s.x0) * s.t,
      y = s.y0 + (y1 - s.y0) * s.t - Math.sin(s.t * Math.PI) * CS * 2;
    ctx.fillStyle = 'rgba(255,155,61,.25)';
    ctx.beginPath();
    ctx.arc(x1, y1, CS * 0.5 * s.t, 0, 6.28);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, 6.28);
    ctx.fill();
  }
  for (const f of fx) {
    const a = Math.max(0, f.life / f.max);
    ctx.globalAlpha = a;
    if (f.kind === 3) {
      ctx.strokeStyle = f.col;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(f.x2, f.y2);
      ctx.stroke();
    } else if (f.kind === 2) {
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(f.x, f.y, CS * f.size * (1 - a) + 2, 0, 6.28);
      ctx.stroke();
    } else {
      ctx.fillStyle = f.col;
      const z = CS * f.size * (f.kind === 1 ? 2 - a : 1);
      ctx.fillRect(f.x - z / 2, f.y - z / 2, z, z);
    }
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const tx of texts) {
    ctx.globalAlpha = Math.min(1, tx.life * 2);
    ctx.font = `bold ${CS * 0.36 * tx.sz}px Courier New`;
    ctx.fillStyle = '#000';
    ctx.fillText(tx.s, tx.x + 1, tx.y + 1);
    ctx.fillStyle = tx.col;
    ctx.fillText(tx.s, tx.x, tx.y);
  }
  ctx.globalAlpha = 1;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  drawBloom();
  if (mode === 'dark') {
    const dh = CS * 3,
      g = ctx.createLinearGradient(0, OY + dh, 0, OY + dh + CS * 0.7);
    g.addColorStop(0, '#0a0314');
    g.addColorStop(1, 'rgba(10,3,20,0)');
    ctx.fillStyle = '#0a0314';
    ctx.fillRect(OX, OY, gw, dh);
    ctx.fillStyle = g;
    ctx.fillRect(OX, OY + dh, gw, CS * 0.7);
    ctx.fillStyle = 'rgba(160,110,255,' + (0.25 + 0.1 * Math.sin(t * 2)) + ')';
    ctx.font = 'bold ' + CS * 0.26 + 'px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('ETERNAL MIDNIGHT', W / 2, OY + dh * 0.5);
  }
  if (sets.flash && !sets.reduceFlash && flash > 0) {
    ctx.fillStyle = `rgba(255,220,160,${flash * 0.5})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (S.hq <= 3 && !S.over) {
    ctx.fillStyle = `rgba(255,40,30,${0.08 + 0.06 * Math.sin(t * 6)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (sets.vig) ctx.drawImage(vgc, 0, 0, W, H);
  if (sets.showFPS) {
    ctx.fillStyle = '#9fc9a0';
    ctx.font = 'bold 11px Courier New';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(fps + ' FPS', W - 8, 8);
  }
}
