// Browser image/SVG asset registry for Canvas rendering. Loaded before render.js.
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
  list: () => Array.from(renderAssetCache, ([id, asset]) => ({ id, src: asset.src, status: asset.failed ? 'error' : asset.loaded ? 'ready' : 'loading', width: asset.image.naturalWidth || 0, height: asset.image.naturalHeight || 0 })),
  status: (id) => {
    const asset = renderAssetCache.get(id);
    return !asset ? 'missing' : asset.failed ? 'error' : asset.loaded ? 'ready' : 'loading';
  },
});
