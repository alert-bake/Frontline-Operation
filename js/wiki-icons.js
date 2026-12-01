// Procedural icon artwork used by wiki entries. Loaded before wiki.js.
const ico = {};
// Resolve the image path used by wiki entries for towers and enemy types.
function icon(t, foe) {
  const k = (foe ? 'e' : 't') + t;
  if (ico[k]) return ico[k];
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = foe ? '#2a1210' : '#18301f';
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(255,255,255,.06)';
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 32; i < 128; i += 32) {
    g.moveTo(i, 0);
    g.lineTo(i, 128);
    g.moveTo(0, i);
    g.lineTo(128, i);
  }
  g.stroke();
  g.translate(64, 64);
  g.lineCap = 'round';
  g.lineWidth = 4;
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.beginPath();
  g.ellipse(0, 40, 40, 9, 0, 0, 6.28);
  g.fill();
  if (foe) {
    const s = 22 + ETYPES[t].r * 60;
    g.fillStyle = '#3a0d0a';
    g.strokeStyle = PAL.hostile;
    g.shadowColor = PAL.hostile;
    g.shadowBlur = 14;
    g.beginPath();
    g.moveTo(0, -s);
    g.lineTo(s, 0);
    g.lineTo(0, s);
    g.lineTo(-s, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.shadowBlur = 0;
    g.beginPath();
    if (t === 'inf') {
      g.moveTo(-s * 0.4, -s * 0.4);
      g.lineTo(s * 0.4, s * 0.4);
      g.moveTo(s * 0.4, -s * 0.4);
      g.lineTo(-s * 0.4, s * 0.4);
    } else if (t === 'scout') {
      g.moveTo(-s * 0.45, s * 0.45);
      g.lineTo(s * 0.45, -s * 0.45);
    } else if (t === 'armor') {
      g.rect(-s * 0.4, -s * 0.4, s * 0.8, s * 0.8);
    } else if (t === 'sapper') {
      g.fillStyle = '#ffdd55';
      g.arc(0, 0, s * 0.3, 0, 6.28);
      g.fill();
    } else if (t === 'officer') {
      g.moveTo(0, -s * 0.5);
      g.lineTo(s * 0.45, s * 0.35);
      g.lineTo(-s * 0.45, s * 0.35);
      g.closePath();
    } else if (t === 'boss') {
      g.ellipse(0, 0, s * 0.6, s * 0.35, 0, 0, 6.28);
      g.moveTo(s * 0.8, 0);
      g.arc(0, 0, s * 0.8, 0, 6.28);
      g.stroke();
      g.fillStyle = PAL.hostile;
      g.fillRect(-3, -s * 0.9, 6, s * 0.6);
    } else if (t === 'swarm') {
      g.arc(0, 0, s * 0.25, 0, 6.28);
    } else if (t === 'medic') {
      g.moveTo(-s * 0.45, 0);
      g.lineTo(s * 0.45, 0);
      g.moveTo(0, -s * 0.45);
      g.lineTo(0, s * 0.45);
    } else if (t === 'shield') {
      g.rect(-s * 0.55, -s * 0.2, s * 1.1, s * 0.4);
      g.rect(-s * 0.3, -s * 0.5, s * 0.6, s);
    } else g.ellipse(0, 0, s * 0.55, s * 0.3, 0, 0, 6.28);
    g.stroke();
    const gl = { brute: 'B', ghost: 'G', regen: '+', commando: '★', leaper: '↑', insul: 'ϟ' }[t];
    if (gl) {
      g.fillStyle = '#ffb0a0';
      g.font = 'bold 30px Courier New';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(gl, 0, 2);
    }
  } else if (t === 'mine') {
    g.fillStyle = '#5a4a26';
    g.beginPath();
    g.arc(0, 0, 22, 0, 6.28);
    g.fill();
    g.strokeStyle = '#a8935c';
    g.stroke();
    g.fillStyle = '#ff4a3a';
    g.fillRect(-5, -5, 10, 10);
  } else if (t === 'sand') {
    g.fillStyle = '#a8935c';
    g.strokeStyle = '#5d4f2c';
    for (const [x, y] of [
      [-26, 10],
      [0, 10],
      [26, 10],
      [-13, -14],
      [13, -14],
    ]) {
      g.beginPath();
      g.ellipse(x, y, 17, 12, 0, 0, 6.28);
      g.fill();
      g.stroke();
    }
  } else if (t === 'air') {
    g.fillStyle = '#4fc3ff';
    g.font = '70px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('✈', 0, 0);
  } else {
    const w = 88,
      h = 60,
      x = 0,
      y = 0;
    g.fillStyle = '#0d2a40';
    g.fillRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = UC[t];
    g.strokeRect(-w / 2, -h / 2, w, h);
    g.beginPath();
    if (t === 'rifle') {
      g.moveTo(-w / 2, -h / 2);
      g.lineTo(w / 2, h / 2);
      g.moveTo(w / 2, -h / 2);
      g.lineTo(-w / 2, h / 2);
    } else if (t === 'mg') {
      g.moveTo(-w / 2, -9);
      g.lineTo(w / 2, -9);
      g.moveTo(-w / 2, 9);
      g.lineTo(w / 2, 9);
    } else if (t === 'flame') {
      g.moveTo(-w / 2, h / 2);
      g.lineTo(0, -h / 2);
      g.lineTo(w / 2, h / 2);
    } else if (t === 'tesla') {
      g.moveTo(-22, -h / 2);
      g.lineTo(15, 0);
      g.lineTo(-15, 0);
      g.lineTo(22, h / 2);
    } else if (t === 'sniper') {
      g.arc(0, 0, 18, 0, 6.28);
      g.moveTo(-w / 2, 0);
      g.lineTo(w / 2, 0);
    } else if (t === 'depot') {
      g.fillStyle = PAL.gold;
      g.fillRect(-22, -5, 44, 10);
      g.fillRect(-5, -22, 10, 44);
    } else {
      g.fillStyle = UC[t];
      g.arc(0, 0, 13, 0, 6.28);
      g.fill();
    }
    g.stroke();
    if (t !== 'depot') {
      g.strokeStyle = '#e8fbff';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(34, -34);
      g.stroke();
    }
  }
  return (ico[k] = c.toDataURL());
}
const wimg = (t, foe, n) => '<img src="' + icon(t, foe) + '"' + (n ? '' : ' alt=""') + '>';
