/* comic.js — 每日總經漫畫：劇本與 Gemini 無字圖（comic.json 的 art）由 agent 產生，這裡把標題框、對白框、狀聲詞疊上去。
   桌機 2×2、手機直式；沒有當天的圖就不顯示（comic.json 只在 Gemini 畫好後才更新，所以會保留前一張）。 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const DEFS = '<defs><linearGradient id="cm-sfx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff59d"/><stop offset=".5" stop-color="#fdd835"/><stop offset="1" stop-color="#fb8c00"/></linearGradient>'
    + '<linearGradient id="cm-frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ef3e0"/><stop offset=".5" stop-color="#e8edff"/><stop offset="1" stop-color="#f5b4ff"/></linearGradient></defs>';
  const unitOf = ch => /[%#@MW]/.test(ch) ? 0.9 : /[A-Z0-9$&]/.test(ch) ? 0.66 : /[\x00-\xff]/.test(ch) ? 0.52 : 1;
  const units = s => Array.from(s).reduce((a, ch) => a + unitOf(ch), 0);
  function esc(x) {
    return String(x == null ? '' : x).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  /* ── 每日 AI 整格畫面（Gemini 無字圖）＋程式疊字：桌機 2×2、手機直式 ── */
  const ART = {
    D: { W: 1200, H: 800, cap: 18, bub: 19, capW: 400, P: [
      [[0, 0], [606, 0], [578, 392], [0, 392]], [[620, 0], [1200, 0], [1200, 392], [592, 392]],
      [[0, 406], [578, 406], [606, 800], [0, 800]], [[592, 406], [1200, 406], [1200, 800], [620, 800]]] },
    M: { W: 600, H: 2136, cap: 24, bub: 26, capW: 560, P: [
      [[0, 0], [600, 0], [600, 514], [0, 526]], [[0, 538], [600, 526], [600, 1060], [0, 1048]],
      [[0, 1060], [600, 1072], [600, 1590], [0, 1602]], [[0, 1614], [600, 1602], [600, 2136], [0, 2136]]] },
  };
  const artOf = C => C.art && C.art.date === C.date && (C.art.panels || []).length === 4 ? C.art : null;
  // 斷詞：英數（含 %、小數點）整段不拆，標點黏在前一個字後面
  function tokens(s) {
    const t = [];
    (String(s || '').match(/[A-Za-z0-9$%.,+\-–~:\/&]+|\s+|./gu) || []).forEach(x => {
      if (t.length && /^[，。！？、…）」』：；,.!?)]$/.test(x)) t[t.length - 1] += x; else t.push(x);
    });
    return t;
  }
  function artWrap(text, maxU, first) {
    const L = []; let cur = '', u = first || 0;
    tokens(text).forEach(k => {
      if (u + units(k.trimEnd()) > maxU && (cur || (first && !L.length))) { L.push(cur.trim()); cur = ''; u = 0; if (!k.trim()) return; }
      cur += k; u += units(k);
    });
    if (cur.trim()) L.push(cur.trim());
    if (L.length === 2) {   // 兩行時優先在標點後換行
      const m = L[0].match(/^(.+[，。！？；：])(.+)$/u), gap = /[A-Za-z0-9]$/.test(L[0]) || /^[A-Za-z0-9]/.test(L[1]) ? ' ' : '';
      if (m && units(m[1]) >= 4 && units(m[2] + gap + L[1]) <= maxU) return [m[1], m[2].trim() + gap + L[1]];
    }
    return L;
  }
  function bubLines(text) {   // 短句一行；長句拆兩行，優先在標點後斷
    if (units(text) <= 7.5) return [text];
    const t = tokens(text); let best = null;
    for (let i = 1; i < t.length; i++) {
      const a = t.slice(0, i).join('').trim(), b = t.slice(i).join('').trim();
      if (!a || !b) continue;
      const c = Math.max(units(a), units(b)) - (/[，。！？…]$/.test(a) ? 2.5 : 0);
      if (!best || c < best[0]) best = [c, [a, b]];
    }
    return best ? best[1] : [text];
  }
  const hit = (a, b, g) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) + g - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) + g - Math.max(a.y, b.y));
  // 線段有沒有碰到方框（四周外擴 g）
  function lineHit(x0, y0, x1, y1, r, g) {
    let a = 0, b = 1;
    for (const [p, d, lo, hi] of [[x0, x1 - x0, r.x - g, r.x + r.w + g], [y0, y1 - y0, r.y - g, r.y + r.h + g]]) {
      if (!d) { if (p <= lo || p >= hi) return 0; continue; }
      const u = (lo - p) / d, v = (hi - p) / d;
      a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v));
    }
    return a < b ? 1 : 0;
  }
  // 對話框尾巴：畫圖和排版檢查用同一個形狀（12/26：檢查用框中心連線、只加 1 分，尾巴蓋到字沒擋下）
  const puff = (q, bf) => q.w / Math.max(3, Math.round(q.w / (bf * 1.25)));   // 想法框每個雲朵的寬
  function tailOf(q, R, bf) {
    const x0 = Math.max(R.x + R.w * .22, Math.min(R.x + R.w * .78, q.hx));
    return { x0, y0: q.th ? R.y + R.h + puff(q, bf) / 2 - 4 : q.sh ? R.y + R.h * .75 : R.y + R.h - 8, x1: q.hx, y1: q.hy - 5, hw: q.sh ? 11 : q.th ? 7 : 10, dots: q.th };
  }
  const tailHit = (t, r, g) => [-1, 0, 1].some(k => lineHit(t.x0 + k * t.hw, t.y0, t.x1 + (t.dots ? k * t.hw : 0), t.y1, r, g)) ? 1 : 0;
  const side = (a, b, c, d, e, f) => Math.sign((c - a) * (f - b) - (d - b) * (e - a));
  const tailCross = (s, t) => side(s.x0, s.y0, s.x1, s.y1, t.x0, t.y0) !== side(s.x0, s.y0, s.x1, s.y1, t.x1, t.y1) && side(t.x0, t.y0, t.x1, t.y1, s.x0, s.y0) !== side(t.x0, t.y0, t.x1, t.y1, s.x1, s.y1) ? 1 : 0;

  function artPanel(p, a, idx, poly, G, uid) {
    const xs = poly.map(q => q[0]), ys = poly.map(q => q[1]);
    const X = Math.min(...xs), Y = Math.min(...ys), W = Math.max(...xs) - X, H = Math.max(...ys) - Y;
    const [TL, TR, BR, BL] = poly, at = (a, b, y) => a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);
    const inside = (y0, y1) => [Math.max(at(TL, BL, y0), at(TL, BL, y1)) + 11, Math.min(at(TR, BR, y0), at(TR, BR, y1)) - 11];
    const s = Math.max(W / a.w, H / a.h), ox = X + (W - a.w * s) / 2, oy = Y + (H - a.h * s) / 2;
    const heads = (a.heads || []).map(h => ({ pos: h.pos, x: ox + h.box[0] * a.w * s, y: oy + h.box[1] * a.h * s, w: (h.box[2] - h.box[0]) * a.w * s, h: (h.box[3] - h.box[1]) * a.h * s }));
    const bodies = heads.map(h => ({ x: h.x - h.w * .28, y: h.y, w: h.w * 1.56, h: Y + H - h.y }));
    const st = 'fill="#fffef8" stroke="#141a2e" stroke-width="3" stroke-linejoin="round"', st2 = 'fill="#fffef8" stroke="#141a2e" stroke-width="6" stroke-linejoin="round"', fill = 'fill="#fffef8"';
    const T = (x, y, fs, t, col, w, anc) => '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + fs.toFixed(1) + '" font-weight="' + w + '" fill="' + col + '"' + (anc ? ' text-anchor="middle"' : '') + '>' + esc(t) + '</text>';
    // 標題框
    const cf = G.cap, ct = Math.max(TL[1], TR[1]) + 11, [cl, cr] = inside(ct, ct + cf * 4);
    const tagW = p.topic ? units(p.topic) * cf * .88 + cf : 0, first = cf * 1.7 + tagW + cf * .4;
    const mw = Math.min(G.capW, cr - cl), pad = cf * .6;
    const cls = artWrap(p.caption, (mw - pad * 2) / cf, first / cf);
    const cap = { x: cl, y: ct, w: Math.min(mw, Math.max(...cls.map((l, i) => units(l) * cf + (i ? 0 : first))) + pad * 2 + 4), h: cls.length * cf * 1.4 + cf * .65 };
    let o = '<g><rect x="' + cap.x + '" y="' + cap.y + '" width="' + cap.w.toFixed(1) + '" height="' + cap.h.toFixed(1) + '" rx="6" ' + st + '/>';
    const by = i => cap.y + cf * 1.25 + i * cf * 1.4, cx0 = cap.x + pad + cf * .6;
    o += '<circle cx="' + cx0 + '" cy="' + (by(0) - cf * .36) + '" r="' + cf * .62 + '" fill="#141a2e"/>' + T(cx0, by(0) - cf * .04, cf * .9, idx + 1, '#fff', 900, 1);
    if (p.topic) o += '<rect x="' + (cap.x + pad + cf * 1.6) + '" y="' + (by(0) - cf * 1.0) + '" width="' + tagW.toFixed(1) + '" height="' + cf * 1.28 + '" rx="' + cf * .64 + '" fill="#7c3aed"/>' + T(cap.x + pad + cf * 1.6 + tagW / 2, by(0) - cf * .04, cf * .86, p.topic, '#fff', 800, 1);
    cls.forEach((l, i) => { o += T(cap.x + pad + (i ? 0 : first), by(i), cf, l, '#141a2e', 700); });
    o += '</g>';
    // 對白框：在標題框與人臉之間找不重疊、離說話者最近、閱讀順序正確的位置
    let top = null;
    for (const z of [1, .92, .85, .78, .72]) {   // 字級縮小一點若能明顯離說話者更近、尾巴更短就採用
    const bf = G.bub * z;
    const B = (p.bubbles || []).slice(0, 2).map((b, i) => {
      const lines = bubLines(b.text), sh = b.style === 'shout', th = b.style === 'think';
      const who = heads.find(h => h.pos === b.pos) || heads[i] || heads[0] || { x: X + W / 2, y: Y + H * .6, w: 0, h: 0 };
      return { b, lines, sh, th, who, hx: who.x + who.w / 2, hy: who.y, w: Math.max(...lines.map(units)) * bf * (sh ? 1.3 : 1) + bf * 1.5, h: lines.length * bf * 1.32 * (sh ? 1.35 : 1) + bf * (sh ? 1.1 : th ? 1.1 : .8) };
    });
    const options = q => {
      const out = [];
      for (let y = cap.y + (q.th ? puff(q, bf) / 2 - 4 : 0); y <= Y + H * .72 - q.h; y += 6) {
        const [l, r] = inside(y, y + q.h);
        for (let x = l; x <= r - q.w; x += 16) {
          const R = { x, y, w: q.w, h: q.h };
          const t = tailOf(q, R, bf), tail = q.hy - (y + q.h), off = Math.abs(x + q.w / 2 - q.hx), dx = Math.abs(t.x1 - t.x0), gap = t.y1 - t.y0;
          const above = off < Math.max(q.who.w / 2, 12);   // 框就在說話者正上方：尾巴短或沒有圓點也看得出是誰
          const other = heads.some(h => h !== q.who && Math.abs(x + q.w / 2 - h.x - h.w / 2) < off) ? 1 : 0;   // 框在別人頭上，會看成別人說的
          const nodots = q.th && gap <= 14 ? 1 : 0;   // 想法框和人之間放不下圓點
          const bad = hit(R, cap, q.th ? 18 : 7) + heads.reduce((t, h) => t + hit(R, { x: h.x, y: h.y - 4, w: h.w, h: h.h }, q.th ? puff(q, bf) / 2 - 2 : 4), 0) + nodots * other * 100;
          const cross = heads.reduce((k, h) => k + (h === q.who ? 0 : tailHit(t, h, 2)), 0);
          out.push({ R, bad, c: bad * 60 + cross * 4000 + other * 3000 + nodots * (above ? 400 : 1500) + off * 1.3 + Math.max(0, dx - 1.2 * Math.max(tail, 12)) * 4 + Math.abs(tail - (q.th ? 46 : q.sh ? 36 : 26)) * (q.th || q.sh ? 2 : .7) + (tail < 14 ? (14 - tail) * (above && tail > 2 ? 12 : 60) : 0) });
        }
      }
      return out.sort((m, n) => m.c - n.c);
    };
    let pick = [], cost = 0;
    if (B.length === 1) { pick = options(B[0]).slice(0, 1); cost = pick.length ? pick[0].c : 0; }
    else if (B.length === 2) {
      let best = null; const O0 = options(B[0]), O1 = options(B[1]);
      // 尾巴碰到另一個框（想法框外圈有雲朵，多留半朵）、兩條尾巴交叉都不行；候選依成本排序，成本已超過目前最佳就不用再比
      const g = B.map(q => q.th ? puff(q, bf) / 2 + 2 : 4);
      for (const m of O0) {
        if (best && m.c + O1[0].c >= best.c) break;
        const tm = tailOf(B[0], m.R, bf);
        for (const n of O1) {
          if (best && m.c + n.c >= best.c) break;
          const ov = hit(m.R, n.R, 10), tn = tailOf(B[1], n.R, bf);
          const t = tailHit(tm, n.R, g[1]) + tailHit(tn, m.R, g[0]) + tailCross(tm, tn);
          const wrong = n.R.x < m.R.x && n.R.y < m.R.y + 20 ? (m.R.y + 20 - n.R.y) * 5 : n.R.y < m.R.y - 10 ? 150 : 0;   // 先講的在上面或左邊
          const c = m.c + n.c + ov * 60 + t * 6000 + wrong;
          if (!best || c < best.c) best = { c, ov, t, m, n };
        }
      }
      if (best) { cost = best.c; pick = [{ ...best.m, bad: best.m.bad + best.ov + best.t * 100 }, best.n]; }
    }
    const bad = pick.length !== B.length || pick.some(k => k.bad > 30) ? 1 : 0;
    cost += bad * 1e6 + (1 - z) * 1200;
    if (!top || cost < top.cost) top = { bf, B, pick, bad, cost };
    }
    const { bf, B, pick, bad } = top;
    // 狀聲詞：找不碰到任何東西的空位
    if (p.sfx) {
      const sw = heads.find(q => q.pos === a.sfx) || (B.length ? B[B.length - 1].who : null);   // 狀聲詞跟著誰
      let best = null;
      for (let f = bf * 2.3; f >= bf * 1.2; f -= bf * .25) {
        const w = units(p.sfx) * f * 1.12, h = f * 1.35;
        for (let y = cap.y; y <= Y + H - h - 14; y += 10) {
          const [l, r] = inside(y, y + h);
          for (let x = l; x <= r - w; x += 12) {
            const R = { x, y, w, h };
            if (hit(R, cap, 8) || pick.some(k => hit(R, k.R, 8)) || heads.some(q => hit(R, q, 8))) continue;
            if (pick.some((k, i) => tailHit(tailOf(B[i], k.R, bf), { x: x - 10, y: y - 6, w: w + 20, h: h + 12 }, 0))) continue;
            const c = bodies.reduce((t, q) => t + hit(R, q, 2), 0) * .6 + Math.abs(y + h / 2 - (Y + H * .6)) * .4 - f * 3 + (sw ? Math.hypot(x + w / 2 - sw.x - sw.w / 2, y + h / 2 - sw.y - sw.h / 2) * 1.2 : 0);
            if (!best || c < best.c) best = { c, x: x + w / 2, y: y + f * 1.02, f };
          }
        }
      }
      if (best) o += '<text x="' + best.x.toFixed(1) + '" y="' + best.y.toFixed(1) + '" text-anchor="middle" font-size="' + best.f.toFixed(1) + '" font-weight="900" font-style="italic" fill="url(#cm-sfx)" stroke="#141a2e" stroke-width="' + (best.f / 6).toFixed(1) + '" paint-order="stroke" stroke-linejoin="round" transform="rotate(-9 ' + best.x.toFixed(1) + ' ' + best.y.toFixed(1) + ')">' + esc(p.sfx) + '</text>';
    }
    pick.forEach((k, i) => {
      const q = B[i], { x, y, w, h } = k.R, cx = x + w / 2, cy = y + h / 2, tl = tailOf(q, k.R, bf), tb = tl.x0, tx = tl.x1, ty = tl.y1, hw = tl.hw;
      let sh;
      if (q.th) {
        const sp = puff(q, bf), n = Math.round(w / sp);
        sh = '<rect x="' + (x - 3) + '" y="' + (y + 3) + '" width="' + (w + 6) + '" height="' + (h - 6) + '" rx="16" @/>';
        for (let j = 0; j < n; j++) [y + 6, y + h - 6].forEach(yy => { sh += '<circle cx="' + (x + sp * (j + .5)).toFixed(1) + '" cy="' + yy + '" r="' + (sp / 2 + 1).toFixed(1) + '" @/>'; });
        const b0 = tl.y0, gp = Math.max(0, ty - b0);
        if (gp > 8) [[.3, 6], [.75, 4]].forEach(d => { o += '<circle cx="' + (tb + (tx - tb) * d[0]).toFixed(1) + '" cy="' + (b0 + gp * d[0]).toFixed(1) + '" r="' + d[1] + '" ' + st + '/>'; });
      } else if (q.sh) {
        const pts = [];
        for (let j = 0; j < 44; j++) { const an = j / 44 * Math.PI * 2, r = j % 2 ? .84 : 1.02; pts.push((cx + Math.cos(an) * w / 2 * r).toFixed(1) + ',' + (cy + Math.sin(an) * h / 2 * r).toFixed(1)); }
        sh = '<path d="M' + (tb - hw) + ',' + tl.y0 + ' L' + tx + ',' + ty + ' L' + (tb + hw) + ',' + tl.y0 + 'Z" @/><polygon points="' + pts.join(' ') + '" @/>';
      } else sh = '<path d="M' + (tb - hw) + ',' + tl.y0 + ' L' + tx + ',' + ty + ' L' + (tb + hw) + ',' + tl.y0 + 'Z" @/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + Math.min(h / 2, bf * 1.2) + '" @/>';
      o += '<g>' + sh.replace(/@/g, st2) + sh.replace(/@/g, fill)
        + q.lines.map((l, j) => T(cx, cy + (j - (q.lines.length - 1) / 2) * bf * 1.32 + bf * .36, bf, l, q.sh ? '#b91c1c' : '#141a2e', 900, 1)).join('') + '</g>';
    });
    const pts = poly.map(q => q.join(',')).join(' ');
    return '<clipPath id="cm-art' + uid + '"><polygon points="' + pts + '"/></clipPath><g class="cm-panel" data-bad="' + bad + '" clip-path="url(#cm-art' + uid + ')"><svg x="' + X + '" y="' + Y + '" width="' + W + '" height="' + H + '"><image href="' + esc(a.src) + '" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"/></svg>' + o + '</g>'
      + '<polygon points="' + pts + '" fill="none" stroke="url(#cm-frame)" stroke-width="3.2" stroke-linejoin="round"/>';
  }
  function artPage(C, mode) {
    const G = ART[mode === 'M' ? 'M' : 'D'], a = artOf(C);
    return '<svg class="cm-page" viewBox="0 0 ' + G.W + ' ' + G.H + '" xmlns="' + NS + '" role="img" aria-label="' + esc(C.title || '') + '" font-family="\'Noto Sans TC\',\'Microsoft JhengHei\',sans-serif">' + DEFS
      + C.panels.slice(0, 4).map((p, i) => artPanel(p, a.panels[i], i, G.P[i], G, G.W + '-' + i)).join('') + '</svg>';
  }

  window.renderComic = function (C) {
    let box = document.getElementById('ov-comic');
    if (!C || !(C.panels || []).length || !artOf(C)) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement('div');
      box.id = 'ov-comic';
      box.className = 'sumbox';
      const ttl = document.getElementById('ov-title');
      if (ttl) ttl.insertAdjacentElement('afterend', box); else return;
    }
    const mode = (box.clientWidth || window.innerWidth) < 680 ? 'M' : 'D';
    if (box.dataset.date === C.date && box.dataset.mode === mode && box.innerHTML) return;   // 不隨持有人切換重畫
    box.dataset.date = C.date; box.dataset.mode = mode;
    window.__comic = C;
    const src = (C.sources || []).filter(s => s && s.url).slice(0, 5)
      .map(s => '<a href="' + esc(httpsUrl(s.url)) + '" target="_blank" rel="noopener">' + esc(s.title || '來源') + '</a>').join('・');
    // 不是今天的漫畫就不叫「今日」，並寫明是哪天的（12/23：登入失效沒產生，舊漫畫掛「今日」會誤導）
    const ymd = d => d.toISOString().slice(0, 10).replace(/-/g, '/'), now = new Date(Date.now() + 8 * 3600e3);   // 台北日期
    const fresh = C.date === ymd(now) || (now.getUTCDay() === 0 && C.date === ymd(new Date(now - 864e5)));   // 週日不出刊，週六那期仍算最新
    box.innerHTML = '<div class="sum-h">' + (window.ICON ? window.ICON('comic') : '') + (fresh ? ' 今日總經漫畫' : ' 總經漫畫（最近一期）') + ' <span class="sub">' + esc(C.date) + '・AI 上網整理全球總體經濟' + (fresh ? '，每天更新' : '，這天之後的漫畫都還沒產生') + '</span></div>'
      + '<div class="cm-title">' + esc(C.title) + '</div>'
      + artPage(C, mode)
      + (C.summary ? '<div class="cm-sum">' + esc(C.summary) + '</div>' : '')
      + (C.takeaway ? '<div class="cm-take">對我的持股：' + esc(C.takeaway) + '</div>' : '')
      + (src ? '<div class="cm-src">來源：' + src + '</div>' : '')
      + '<div class="an-disc">漫畫為 AI 依公開新聞改編的趣味摘要，僅供參考，非投資建議</div>';
  };
  let rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (window.__comic) window.renderComic(window.__comic); }, 250); });
})();
