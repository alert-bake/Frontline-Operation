// Opt-in development diagnostics. These tests run on isolated surfaces and never alter game state.
(() => {
  let overlay, title, detail, progress, canvas, ctx, stopCurrent = null;
  function ensureOverlay() {
    if (overlay) return;
    overlay = document.createElement('section');
    overlay.id = 'fo-debug-overlay';
    overlay.hidden = true;
    overlay.innerHTML = '<h2></h2><div class="debug-detail"></div><div class="debug-track"><i></i></div><canvas width="640" height="360"></canvas><div class="debug-detail"></div><button type="button">CLOSE TEST</button>';
    document.body.appendChild(overlay);
    title = overlay.querySelector('h2');
    detail = overlay.querySelectorAll('.debug-detail');
    progress = overlay.querySelector('.debug-track i');
    canvas = overlay.querySelector('canvas');
    ctx = canvas.getContext('2d', { alpha: false });
    overlay.querySelector('button').addEventListener('click', close);
  }
  function show(name, message) {
    ensureOverlay();
    if (stopCurrent) stopCurrent();
    title.textContent = name;
    detail[0].textContent = message || '';
    detail[1].textContent = '';
    progress.style.width = '0%';
    overlay.querySelector('.debug-track').style.display = 'block';
    canvas.style.display = 'block';
    overlay.hidden = false;
  }
  function close() {
    if (stopCurrent) stopCurrent();
    stopCurrent = null;
    if (overlay) overlay.hidden = true;
    if (typeof startLoop === 'function') startLoop();
  }
  function measureFPS(onFrame) {
    let active = true, frames = 0, stamp = performance.now(), fps = 0, raf = 0;
    const tick = (now) => {
      if (!active) return;
      frames++;
      if (now - stamp >= 1000) { fps = Math.round(frames * 1000 / (now - stamp)); frames = 0; stamp = now; }
      onFrame(now, fps);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { active = false; cancelAnimationFrame(raf); };
  }
  function loadingTest() {
    const count = Math.max(10, Math.min(1000, +(document.getElementById('debug-load-count')?.value || 1000)));
    const speed = Math.max(1, Math.min(250, +(document.getElementById('debug-load-speed')?.value || 50)));
    show('FAKE LOADING TEST', 'Simulating '+count+' objects at '+speed+' objects/second.');
    const started = performance.now();
    let stopFPS = measureFPS((now, fps) => {
      const elapsed = (now - started) / 1000;
      const loaded = Math.min(count, Math.floor(elapsed * speed));
      const pct = loaded / count * 100;
      progress.style.width = pct + '%';
      detail[1].textContent = loaded+' / '+count+' OBJECTS  |  '+Math.floor(pct)+'%  |  '+fps+' FPS  |  '+(elapsed).toFixed(1)+'s';
      if (loaded >= count) {
        detail[0].textContent = 'Simulation complete. No files were fetched or created.';
        stopFPS();
        stopCurrent = null;
      }
    });
    stopCurrent = stopFPS;
  }
  function assetDump() {
    const assets = window.FO_RENDER_ASSETS ? window.FO_RENDER_ASSETS.list() : [];
    if (!assets.length) { show('ASSET DUMP', 'No registered assets were found.'); detail[1].textContent=''; return; }
    show('ASSET DUMP', 'Sequential decode and render integrity check. One asset is tested at a time.');
    let index = 0, previous = null, stopped = false, timer = 0, stopFPS = null;
    const results = { ok: 0, failed: 0 };
    const release = (img) => { if (!img) return; img.onload = img.onerror = null; img.src = ''; };
    const stop = () => { stopped = true; clearTimeout(timer); if (stopFPS) stopFPS(); release(previous); previous = null; };
    stopCurrent = stop;
    stopFPS = measureFPS((now, fps) => {
      if (detail[1]) detail[1].dataset.fps = fps;
    });
    const next = () => {
      if (stopped) return;
      if (index >= assets.length) {
        detail[0].textContent = 'Finished: '+results.ok+' passed, '+results.failed+' failed. Previous image released after each successful render.';
        detail[1].textContent = 'ASSET CHECK COMPLETE  |  '+results.ok+' OK  |  '+results.failed+' FAILED';
        progress.style.width = '100%';
        return;
      }
      const item = assets[index++];
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (stopped) { release(img); return; }
        try {
          ctx.clearRect(0,0,canvas.width,canvas.height);
          const scale = Math.min(canvas.width * .72 / img.naturalWidth, canvas.height * .72 / img.naturalHeight);
          const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
          ctx.fillStyle = '#08140d'; ctx.fillRect(0,0,canvas.width,canvas.height);
          ctx.drawImage(img,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
          ctx.fillStyle = '#d8f5c8'; ctx.font = '16px monospace'; ctx.textAlign = 'center';
          ctx.fillText(item.id,canvas.width/2,canvas.height-24);
          release(previous); previous = img; results.ok++;
          detail[0].textContent = item.id+'  |  '+img.naturalWidth+'×'+img.naturalHeight+'  |  DECODED + RENDERED';
        } catch (error) { results.failed++; detail[0].textContent = item.id+'  |  RENDER ERROR: '+error.message; }
        progress.style.width = (index/assets.length*100)+'%';
        detail[1].textContent = index+' / '+assets.length+' ASSETS  |  '+results.ok+' OK  |  '+results.failed+' FAILED  |  '+(detail[1].dataset.fps||'0')+' FPS';
        timer = setTimeout(next,1000);
      };
      img.onerror = () => {
        if (stopped) return;
        results.failed++;
        detail[0].textContent = item.id+'  |  LOAD / DECODE FAILED';
        progress.style.width = (index/assets.length*100)+'%';
        detail[1].textContent = index+' / '+assets.length+' ASSETS  |  '+results.ok+' OK  |  '+results.failed+' FAILED';
        timer = setTimeout(next,1000);
      };
      img.src = new URL('assets/'+item.src,document.baseURI).href;
    };
    next();
  }
  function stressTest() {
    const count = Math.max(100,Math.min(10000,+(document.getElementById('debug-stress-count')?.value||2000)));
    show('CANVAS STRESS TEST',count+' moving rectangles per frame on an isolated canvas.');
    let stopFPS = measureFPS((now,fps) => {
      ctx.fillStyle='#08140d';ctx.fillRect(0,0,canvas.width,canvas.height);
      for(let i=0;i<count;i++){
        const x=(i*97+now*.035)%canvas.width, y=(i*53+Math.sin(now*.001+i)*32)%canvas.height;
        ctx.fillStyle='hsl('+(i%360)+' 70% 60%)';
        ctx.fillRect(x,y,5,5);
      }
      detail[1].textContent=count+' DRAW OPERATIONS / FRAME  |  '+fps+' FPS';
    });
    stopCurrent=stopFPS;
  }
  function diagnostics() {
    show('RUNTIME DIAGNOSTICS','Snapshot of current browser and renderer state.');
    overlay.querySelector('.debug-track').style.display='none';
    canvas.style.display='none';
    const rows = [
      'Viewport: '+innerWidth+' × '+innerHeight,
      'Device pixel ratio: '+(devicePixelRatio||1),
      'Canvas backing: '+cv.width+' × '+cv.height,
      'Render scale: '+(typeof DPR!=='undefined'?DPR:'unknown'),
      'Game state: '+(inMenu?'MENU':'GAME'),
      'Mode: '+mode,
      'Registered assets: '+(window.FO_RENDER_ASSETS?.list().length||0),
      'Memory API: '+(performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+' MB used':'not exposed by browser')
    ];
    detail[0].textContent=rows.join('  |  ');
    detail[1].textContent='Diagnostic snapshot only. Browser memory reporting is not universally available.';
  }
  function run(action) {
    if (action==='loading') loadingTest();
    else if (action==='assets') assetDump();
    else if (action==='stress') stressTest();
    else if (action==='diagnostics') diagnostics();
  }
  window.FO_DEBUG = Object.freeze({ run, close });
})();
