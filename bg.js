/* bg.js — 背景：極光柔光（低解析度畫布放大＝天然高斯模糊）＋ 3D 粒子波浪地形 ＋ 稀疏星塵 ＋ 暗角與顆粒。
   效能：DPR 上限 1.5、分頁切到背景就暫停；手機（12/30 Kang 決定，動畫會拖慢切頁）與偏好減少動態時只畫一張靜態畫面。 */
/* 手機（直拿、橫拿都算）：不畫動畫、不放顆粒；index.html 與 gurus.js 的「桌機特效」用同一個條件（取反），改了要一起改 */
window.PHONE = window.matchMedia('(max-width:699.98px) or ((pointer:coarse) and ((max-device-width:699.98px) or (max-device-height:699.98px)))');
(function () {
  const cv = document.createElement('canvas');
  cv.id = 'bgfx';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const grain = document.createElement('div');
  grain.id = 'bggrain';
  grain.setAttribute('aria-hidden', 'true');
  // 顆粒是整頁混色，手機捲動時每一格都要重算，所以手機不放進頁面
  const putGrain = () => { if (window.PHONE.matches) grain.remove(); else if (!grain.isConnected) document.body.prepend(grain); };
  putGrain();
  window.PHONE.addEventListener('change', putGrain);
  const ctx = cv.getContext('2d');
  const au = document.createElement('canvas');          // 極光：小畫布
  const ax = au.getContext('2d');
  au.width = 64; au.height = 40;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = () => reduce || window.PHONE.matches;
  let W = 0, H = 0, dpr = 1, t = 0, raf = 0, last = 0, cols = 0, rows = 0, colColor = [], stars = [];

  const BLOBS = [   // 極光色團：位置以 0-1 表示，緩慢漂移
    { x: .18, y: .12, r: .55, c: [37, 99, 235], a: .55, sx: .07, sy: .05, p: 0 },
    { x: .82, y: .18, r: .50, c: [124, 58, 237], a: .50, sx: .06, sy: .06, p: 2 },
    { x: .55, y: .55, r: .45, c: [13, 148, 136], a: .30, sx: .08, sy: .04, p: 4 },
    { x: .30, y: .85, r: .40, c: [190, 24, 93], a: .22, sx: .05, sy: .05, p: 1 },
  ];

  function resize() {
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const small = W < 700;
    cols = small ? 56 : 120; rows = small ? 26 : 40;
    colColor = Array.from({ length: cols }, (_, i) => {
      const f = i / (cols - 1);
      // 青綠 → 藍 → 紫 → 淡粉，飽和度克制
      const h = 170 + f * 120;
      return 'hsl(' + h.toFixed(0) + ',85%,' + (68 + 6 * Math.sin(f * Math.PI)).toFixed(0) + '%)';
    });
    stars = SEED.slice(0, small ? 40 : 90).map(s => Object.assign({}, s, { x: s.x * W, y: s.y * H * 0.55 }));
  }
  // 星星位置只抽一次（0～1 比例）：重畫時不會跳到別的地方
  const SEED = Array.from({ length: 90 }, () => ({
    x: Math.random(), y: Math.random(), r: Math.random() * 0.9 + 0.25,
    a: Math.random() * 0.5 + 0.15, p: Math.random() * 6.28, s: Math.random() * 0.6 + 0.2,
  }));

  function aurora() {
    ax.clearRect(0, 0, 64, 40);
    ax.globalCompositeOperation = 'lighter';
    BLOBS.forEach(b => {
      const x = (b.x + Math.sin(t * b.sx + b.p) * 0.12) * 64;
      const y = (b.y + Math.cos(t * b.sy + b.p) * 0.10) * 40;
      const r = b.r * 64;
      const g = ax.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(' + b.c.join(',') + ',' + b.a + ')');
      g.addColorStop(1, 'rgba(' + b.c.join(',') + ',0)');
      ax.fillStyle = g; ax.fillRect(0, 0, 64, 40);
    });
    ax.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = 0.85;
    ctx.drawImage(au, 0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  // 3D 粒子波浪：相機高度 cam、焦距 f、地平線 hy；每列深度 z
  function wave() {
    const f = H * 0.55, hy = H * 0.50, cam = 0.95, z0 = 1.15, z1 = 16;
    const halfX = (W / 2) / f * 1.18;
    ctx.globalCompositeOperation = 'lighter';
    for (let r = rows - 1; r >= 0; r--) {
      const k = r / (rows - 1);
      const z = z0 + (z1 - z0) * Math.pow(k, 1.35);
      const depthA = Math.pow(1 - k, 1.25);
      const size = 0.55 + 1.9 * Math.pow(z0 / z, 0.75);
      const pts = [];
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1) - 0.5;
        const X = u * 2 * halfX * z;
        const Y = 0.32 * Math.sin(X * 0.55 + t * 0.55) + 0.26 * Math.sin(z * 0.45 - t * 0.7)
          + 0.16 * Math.sin((X * 0.8 + z * 0.9) + t * 0.35);
        const sx = W / 2 + X * f / z;
        const sy = hy + (cam - Y) * f / z;
        pts.push(sx, sy);
        const crest = Math.min(1, Math.max(0, (Y + 0.55) / 1.1));
        const edge = 1 - Math.pow(Math.abs(u) * 2, 4) * 0.6;
        ctx.globalAlpha = Math.min(1, depthA * (0.25 + 0.75 * crest) * edge * 0.95 + 0.04);
        ctx.fillStyle = colColor[c];
        ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
      }
      // 每列一條極淡的絲線，形成網面質感
      ctx.globalAlpha = 0.05 + 0.10 * depthA;
      ctx.strokeStyle = colColor[Math.floor(cols * 0.45)];
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 2) i ? ctx.lineTo(pts[i], pts[i + 1]) : ctx.moveTo(pts[i], pts[i + 1]);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // 地平線霧光
    const hz = ctx.createLinearGradient(0, hy - H * 0.08, 0, hy + H * 0.12);
    hz.addColorStop(0, 'rgba(94,234,212,0)');
    hz.addColorStop(0.45, 'rgba(96,165,250,0.10)');
    hz.addColorStop(1, 'rgba(96,165,250,0)');
    ctx.fillStyle = hz; ctx.fillRect(0, hy - H * 0.08, W, H * 0.2);
    ctx.globalCompositeOperation = 'source-over';
  }

  function dust() {
    ctx.globalCompositeOperation = 'lighter';
    stars.forEach(s => {
      ctx.globalAlpha = s.a * (0.55 + 0.45 * Math.sin(t * s.s * 2 + s.p));
      ctx.fillStyle = '#dbe7ff';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function vignette() {
    const g = ctx.createRadialGradient(W / 2, H * 0.42, Math.min(W, H) * 0.25, W / 2, H * 0.5, Math.max(W, H) * 0.85);
    g.addColorStop(0, 'rgba(2,3,8,0)');
    g.addColorStop(1, 'rgba(2,3,8,0.75)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function frame(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now; t += dt;
    ctx.fillStyle = '#04060e'; ctx.fillRect(0, 0, W, H);
    aurora();
    dust();
    wave();
    vignette();
    if (!still()) raf = requestAnimationFrame(frame);
  }

  function start() { cancelAnimationFrame(raf); raf = 0; last = 0; raf = requestAnimationFrame(frame); }
  resize();
  start();
  window.addEventListener('resize', () => {
    if (still() && window.innerWidth === W && window.innerHeight <= H) return;   // 手機網址列收合只改高度：畫面夠高就不用重畫
    resize(); start();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf); else if (!still()) start();
  });
})();
