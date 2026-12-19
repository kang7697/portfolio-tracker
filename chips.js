/* chips.js — 個股頁的河流圖、籌碼面、財報與財測（資料：chips.json） */
(function () {
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f = (v, d) => v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d });
  const sg = (v, d, u) => v == null ? '—' : '<b class="' + (v > 0 ? 'up' : v < 0 ? 'dn' : '') + '">' + (v > 0 ? '+' : '') + f(v, d) + (u || '') + '</b>';
  const md = s => { const p = String(s || '').split('/'); return p.length > 2 ? +p[1] + '/' + +p[2] : esc(s); };
  const KIND = { PE: ['本益比', '近四季 EPS'], PB: ['股價淨值比', '每股淨值'], PS: ['股價營收比', '近一年每股營收'] };
  const BAND = ['#22d3a6', '#7dd87a', '#f2d15c', '#f6a04d', '#f4607a'];   // 便宜（綠）→ 昂貴（紅）
  const LINE = 'fill="none" stroke-linejoin="round"';

  function river(r, cur) {
    const W = 380, H = 230, L = 6, R = 76, T = 10, B = 20, pts = r.pts, m = r.mult;
    const day = s => Date.parse(s.replace(/\//g, '-'));
    const t0 = day(pts[0][0]), t1 = day(pts[pts.length - 1][0]);
    const last = pts[pts.length - 1];
    const top = Math.max(...pts.map(p => p[1])), hi = Math.min(top * 1.7, Math.max(top, m[4] * last[2], ...pts.map(p => p[2] * m[3])) * 1.04);
    const lo = Math.max(0, Math.min(...pts.map(p => Math.min(p[1], p[2] * m[0]))) * .92);
    const x = p => (L + (day(p[0]) - t0) / (t1 - t0) * (W - L - R)).toFixed(1);
    const yv = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
    const y = v => Math.max(T, Math.min(H - B, yv(v))).toFixed(1);
    const line = k => pts.map(p => x(p) + ',' + y(p[2] * m[k]));
    let s = '';
    for (let k = 0; k < 4; k++) s += '<polygon points="' + line(k).concat(line(k + 1).reverse()).join(' ') + '" fill="' + BAND[k] + '" opacity=".26"/>';
    for (let k = 0; k < 5; k++) s += '<polyline points="' + line(k).join(' ') + '" ' + LINE + ' stroke="' + BAND[k] + '" stroke-width="1.1" opacity=".9"/>';
    // 右側倍數標籤：太近就往下錯開
    let prev = -99;
    for (let k = 4; k >= 0; k--) {
      let ly = Math.max(+y(last[2] * m[k]) + 3.5, prev + 11.5); prev = ly;
      s += '<text x="' + (W - R + 4) + '" y="' + ly.toFixed(1) + '" font-size="9.5" fill="' + BAND[k] + '">' + m[k] + '倍 ' + f(last[2] * m[k], last[2] * m[k] < 100 ? 1 : 0) + '</text>';
    }
    s += '<polyline points="' + pts.map(p => x(p) + ',' + y(p[1])).join(' ') + '" ' + LINE + ' stroke="#fff" stroke-width="1.9"/>';
    s += '<circle cx="' + x(last) + '" cy="' + y(last[1]) + '" r="3.2" fill="#fff" stroke="#0b1222"/>';
    let yr = '';
    pts.forEach(p => { const a = p[0].slice(0, 4); if (a !== yr) { if (yr) s += '<line x1="' + x(p) + '" x2="' + x(p) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="rgba(148,163,184,.16)"/><text x="' + x(p) + '" y="' + (H - 6) + '" font-size="9" fill="#7c8ba5" text-anchor="middle">' + a + '</text>'; yr = a; } });
    const K = KIND[r.kind], pos = r.now < m[0] ? 0 : r.now < m[1] ? 1 : r.now < m[2] ? 2 : r.now < m[3] ? 3 : r.now < m[4] ? 4 : 5;
    const word = ['低於歷史區間', '偏低', '中間偏低', '中間偏高', '偏高', '高於歷史區間'][pos];
    return '<div class="cp-h">🌊 ' + K[0] + '河流圖</div><div class="cp-note"><strong style="color:' + BAND[Math.min(4, pos)] + '">目前 ' + f(r.now, 2) + ' 倍・' + word + '</strong>（高於 ' + esc(r.since.slice(0, 7)) + ' 以來 ' + r.pct + '% 的時間）</div>'
      + '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:720px;display:block" role="img" aria-label="' + K[0] + '河流圖">' + s + '</svg>'
      + '<div class="cp-sub">白線＝股價；色帶＝' + K[1] + ' × 歷史倍數，綠偏便宜、紅偏貴。右側為各倍數對應股價（' + cur + '）。' + (r.note ? esc(r.note) + '。' : '') + '倍數取歷史分布，不代表未來合理價。</div>';
  }

  function duo(rows, defs) {   // 小折線：defs = [[欄位, 顏色]]
    const W = 380, H = 84, P = 6, one = (k, col, top, h) => {
      const v = rows.map(r => r[k]), a = Math.min(...v), b = Math.max(...v), g = (b - a) || 1;
      const pt = v.map((z, i) => (P + i * (W - 2 * P) / Math.max(1, v.length - 1)).toFixed(1) + ',' + (top + h - 4 - (z - a) / g * (h - 8)).toFixed(1));
      const e = pt[pt.length - 1].split(',');
      return '<polyline points="' + pt.join(' ') + '" ' + LINE + ' stroke="' + col + '" stroke-width="2"/><circle cx="' + e[0] + '" cy="' + e[1] + '" r="2.8" fill="' + col + '"/>';
    };
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:720px;display:block">' + defs.map((d, i) => one(d[0], d[1], i * H / defs.length, H / defs.length)).join('') + '</svg>';
  }

  function bars(rows, k, lab, color) {   // rows：[標籤, 值…]
    const W = 380, H = 92, n = rows.length, v = rows.map(r => r[k]), b = Math.max(0, ...v), a = Math.min(0, ...v), g = (b - a) || 1;
    const y = z => 6 + (H - 24) * (1 - (z - a) / g), w = W / n;
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:720px;display:block">' + rows.map((r, i) =>
      '<rect x="' + (i * w + w * .16).toFixed(1) + '" width="' + (w * .68).toFixed(1) + '" y="' + Math.min(y(r[k]), y(0)).toFixed(1) + '" height="' + Math.max(1, Math.abs(y(r[k]) - y(0))).toFixed(1) + '" rx="1.5" fill="' + color(r) + '"/>'
      + (i % Math.ceil(n / 7) === (n - 1) % Math.ceil(n / 7) ? '<text x="' + (i === n - 1 && n > 8 ? W - 1 : i * w + w / 2).toFixed(1) + '" y="' + (H - 4) + '" font-size="9" fill="#7c8ba5" text-anchor="' + (i === n - 1 && n > 8 ? 'end' : 'middle') + '">' + lab(r) + '</text>' : '')).join('')
      + '<line x1="0" x2="' + W + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="rgba(148,163,184,.35)"/></svg>';
  }
  const tb = (head, rows) => '<div class="cp-scroll"><table class="an-tb"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';

  function holdTW(s) {
    let o = '';
    const h = s.holders || [];
    if (h.length) {
      const z = h[h.length - 1], ago = n => h.length > n ? h[h.length - 1 - n] : null, dl = (k, n) => { const a = ago(n); return a ? sg(+(z[k] - a[k]).toFixed(2), 2) : '—'; };
      o += '<div class="cp-h">🐳 大戶與散戶持股（集保，' + md(z[0]) + '）</div>'
        + tb(['持股人', '持股比例', '週增減', '4 週增減', '12 週增減'], [
          ['<b style="color:#f4a14d">大戶 400 張以上</b>', f(z[1]) + '%', dl(1, 1), dl(1, 4), dl(1, 12)],
          ['<b>千張大戶</b>', f(z[2]) + '%', dl(2, 1), dl(2, 4), dl(2, 12)],
          ['<b style="color:#5ec8f2">散戶 50 張以下</b>', f(z[3]) + '%', dl(3, 1), dl(3, 4), dl(3, 12)],
          ['股東人數', f(z[4], 0) + ' 人', dl(4, 1), dl(4, 4), dl(4, 12)]])
        + (h.length > 3 ? duo(h, [[1, '#f4a14d'], [3, '#5ec8f2']]) + '<div class="cp-sub">近 ' + h.length + ' 週走勢：橘＝大戶、藍＝散戶（各自縮放，只看方向）。大戶升、散戶降＝籌碼集中。單位：百分點。</div>' : '');
    }
    return o;
  }

  function instTW(s) {
    let o = '';
    const t = s.inst || [];
    if (t.length) {
      const su = (k, n) => t.slice(-n).reduce((a, r) => a + r[k], 0);
      o += '<div class="cp-h">🏦 三大法人買賣超（張，到 ' + md(t[t.length - 1][0]) + '）</div>'
        + tb(['法人', '當日', '近 5 日', '近 20 日'], [['外資', 1], ['投信', 2], ['自營商', 3], ['<b>合計</b>', 4]].map(([n, k]) => [n, sg(su(k, 1), 0), sg(su(k, 5), 0), t.length >= 15 ? sg(su(k, 20), 0) : '—']))
        + (t.length > 4 ? bars(t.slice(-20), 4, r => md(r[0]), r => r[4] >= 0 ? '#ff5c7a' : '#2ee59d') + '<div class="cp-sub">近 20 日三大法人合計：紅＝買超、綠＝賣超</div>' : '');
    }
    const g = s.margin || [];
    if (g.length) {
      const z = g[g.length - 1], a = n => g[Math.max(0, g.length - 1 - n)], rt = z[1] ? z[2] / z[1] * 100 : null;
      o += '<div class="cp-h">💳 融資融券（張，到 ' + md(z[0]) + '）</div>' + tb(['項目', '餘額', '5 日增減', '20 日增減'], [
        ['融資（散戶借錢買）', f(z[1], 0), sg(z[1] - a(5)[1], 0), sg(z[1] - a(20)[1], 0)], ['融券（借股票賣）', f(z[2], 0), sg(z[2] - a(5)[2], 0), sg(z[2] - a(20)[2], 0)]])
        + (rt != null ? '<div class="cp-sub">券資比 ' + f(rt, 1) + '%</div>' : '');
    }
    return o;
  }

  const POS = { 'Chief Executive Officer': '執行長', 'Chief Financial Officer': '財務長', 'Chief Operating Officer': '營運長', 'General Counsel': '法務長', President: '總裁', Director: '董事', Officer: '主管' };
  function shortUS(u) {
    let o = '';
    if (u.short && u.short.hist.length) {
      const h = u.short.hist, z = h[h.length - 1], dl = n => h.length > n ? sg((z[1] / h[h.length - 1 - n][1] - 1) * 100, 1, '%') : '—';
      o += '<div class="cp-h">🐻 空單（FINRA，' + md(z[0]) + '）</div><div class="cp-note">占' + u.short.base + ' <strong>' + f(u.short.pct, 1) + '%</strong>，全部回補約需 <strong>' + f(z[2], 1) + ' 天</strong></div>'
        + tb(['空單股數', '比上期', '比約 3 個月前'], [[f(z[1] / 1e4, 0) + ' 萬股', dl(1), dl(6)]])
        + (h.length > 3 ? bars(h, 1, r => md(r[0]), () => '#a78bfa') + '<div class="cp-sub">近 ' + h.length + ' 期空單股數（每月兩期）。比例高＝看空的人多，但股價急漲時容易軋空。</div>' : '');
    }
    return o;
  }

  function holdUS(u) {
    let o = '';
    const n = u.inst;
    if (n) {
      o += '<div class="cp-h">🏛️ 機構持股' + (n.date ? '（' + md(n.date) + ' 季底申報）' : '') + '</div><div class="cp-note">機構合計持有 <strong>' + f(n.pct, 1) + '%</strong>'
        + (n.top.length ? '；前 ' + n.top.length + ' 大中 <b class="up">' + n.top.filter(t => t[2] > 0).length + ' 家加碼</b>、<b class="dn">' + n.top.filter(t => t[2] < 0).length + ' 家減碼</b>' : '') + '</div>'
        + (n.top.length ? tb(['機構', '持股', '季增減'], n.top.slice(0, 5).map(t => [esc(t[0].length > 22 ? t[0].slice(0, 21) + '…' : t[0]), f(t[1], 1) + '%', t[2] >= 100 ? '<b class="up">新進或倍增</b>' : sg(t[2], 1, '%')])) : '')
        + '<div class="cp-sub">每季申報、最多晚 45 天，適合看長線方向。</div>';
    }
    const i = u.ins;
    if (i) {
      const row = (k, lab, c) => ['<b class="' + c + '">' + lab + '</b>', i[k][0] + ' 筆', f(i[k][1], 0) + ' 股', f(i[k][2] / 1e4, 0) + ' 萬美元'];
      o += '<div class="cp-h">👔 內部人買賣（近半年）</div>'
        + (i.rows.length ? tb(['', '筆數', '股數', '金額'], [row('buy', '買進', 'up'), row('sell', '賣出', 'dn')])
          + tb(['日期', '誰', '動作', '股數'], i.rows.slice(0, 4).map(r => [md(r[0]), esc(r[1].length > 18 ? r[1].slice(0, 17) + '…' : r[1]) + '（' + esc(POS[r[2]] || r[2]) + '）', '<b class="' + (r[3] === '買' ? 'up' : 'dn') + '">' + r[3] + '</b>', f(r[4], 0)]))
          : '<div class="cp-note">近半年沒有在市場上買賣的申報</div>')
        + '<div class="cp-sub">只計市場買賣，不含股票獎酬與選擇權轉換。賣出常是繳稅或預先排定，主動買進較有意義。</div>';
    }
    return o;
  }

  const hbar = (name, p, max, code) => '<div class="cp-bar"><span class="cp-bn">' + esc(name) + (code ? ' <i>' + esc(code) + '</i>' : '') + '</span><span class="cp-bt"><span style="width:'
    + Math.max(1, p / max * 100).toFixed(1) + '%"></span></span><b>' + f(p) + '%</b></div>';
  const hbars = rows => { const m = Math.max(...rows.map(r => r[1])); return '<div class="cp-bars">' + rows.map(r => hbar(r[0], r[1], m, r[2])).join('') + '</div>'; };

  function etfBox(h, e) {   // ETF 產品結構：各產業比例、前十大持股
    if (!e) return '';
    const day = e.date ? '（' + md(e.date) + '）' : '', sum = e.top.reduce((a, t) => a + t[2], 0);
    let ind = e.ind.slice(0, 10);
    const rest = e.ind.slice(10).reduce((a, r) => a + r[1], 0);
    if (rest >= .05) ind = ind.concat([['其他產業', rest]]);
    return '<div class="cp-sec"><div class="cp-h">🧩 產品結構' + day + '</div>'
      + (e.note ? '<div class="cp-sub">' + esc(e.note) + '</div>' : '')
      + (e.mix ? '<div class="cp-h">⚙️ 實際部位</div>' + hbars(e.mix) : '')
      + '<div class="cp-h">🏭 各產業比例</div>' + hbars(ind) + '</div>'
      + '<div class="cp-sec"><div class="cp-h">🏆 前十大持股<span class="cp-tot">合計 ' + f(sum) + '%' + (e.n ? '，共 ' + e.n + ' 檔' : '') + '</span></div>'
      + hbars(e.top.map(t => [t[1], t[2], t[0]]))
      + '<div class="cp-sub">來源：' + esc(e.src) + '</div></div>';
  }

  function finance(s, tw) {
    let o = '';
    const r = s.rev || [], F = s.fin || {}, E = s.est || {};
    if (tw && r.length) {
      const z = r[r.length - 1];
      o += '<div class="cp-h">🧾 每月營收</div><div class="cp-note">' + esc(z[0]) + ' 營收 <strong>' + f(z[1]) + ' 億元</strong>，年增 ' + sg(z[2], 1, '%') + '</div>'
        + bars(r.slice(-13), 1, x => +x[0].slice(5) + '月', x => x[2] >= 0 ? '#ff5c7a' : '#2ee59d') + '<div class="cp-sub">紅＝比去年同月成長、綠＝衰退</div>';
    }
    if ((F.q || []).length) {
      const pc = v => v == null ? '—' : f(v, 1) + '%';
      o += '<div class="cp-h">📑 各季財報（億' + ({ TWD: '台幣', USD: '美元' }[F.cur] || esc(F.cur || '')) + '）</div>'
        + tb(['季度', '營收', '毛利率', '營益率', 'EPS', '現金流'], F.q.slice(-5).reverse().map(x => [x.q, f(x.rev, 1), pc(x.gm), pc(x.om), f(x.eps), sg(x.fcf, 1)]))
        + '<div class="cp-sub">' + [F.cash != null && '現金 ' + f(F.cash, 1) + ' 億', F.debt != null && '負債 ' + f(F.debt, 1) + ' 億', '現金流＝自由現金流', F.roe != null && 'ROE ' + f(F.roe, 1) + '%'].filter(Boolean).join('・') + '</div>';
    }
    if ((E.hist || []).length)
      o += '<div class="cp-h">🎯 財報實際 vs 市場預期（EPS）</div>' + tb(['公布日', '預期', '實際', '差距'], E.hist.slice().reverse().map(x => [esc(x[0]), f(x[1]), f(x[2]), x[1] == null ? '—' : sg(+(x[2] - x[1]).toFixed(2), 2)]));
    if ((E.f || []).length)
      o += '<div class="cp-h">🔭 未來財測（分析師平均）</div>' + tb(['期間', 'EPS 預估', '近 30 天調整', '營收年增預估', '分析師'], E.f.map(x => [x.p, f(x.eps), x.ago30 == null ? '—' : sg(+(x.eps - x.ago30).toFixed(2), 2), x.revg == null ? '—' : sg(x.revg, 1, '%'), x.n + ' 位']))
        + '<div class="cp-sub">' + [E.next && '下次財報 ' + esc(E.next), E.pt && '目標價 ' + f(E.pt.low) + '～' + f(E.pt.high) + '，平均 ' + f(E.pt.mean)].filter(Boolean).join('・') + '</div>';
    else if (E.next) o += '<div class="cp-sub">下次財報 ' + esc(E.next) + '</div>';
    return o;
  }

  const isEtf = id => ((window.FUNDAMENTALS || {})[id] || {}).kind === 'etf';
  window.renderChips = function (h, C) {
    const host = document.getElementById('fund-' + h.id), s = ((C || {}).stocks || {})[h.id] || {};
    if (!host) return;
    const tw = h.cur === 'TWD', cur = tw ? '台幣' : '美元', u = s.us || {}, etf = isEtf(h.id);
    const foot = '<div class="cp-sub">資料：' + (tw ? '集保、證交所、櫃買中心、公開資訊觀測站、' : 'FINRA、SEC 申報、') + 'Yahoo Finance，更新於 ' + esc((C.meta || {}).at || '') + '</div>';
    const base = window.earningsSVG ? window.earningsSVG(h.id) : '', fin = etf ? '' : finance(s, tw);
    // 拆成四張卡，順序由 app.js 的 layoutStock 排
    [['fin', etf ? etfBox(h, s.etf) + base : base || fin ? '<div class="cp-h">📋 財報分析</div>' + base + fin : '', etf ? ' cp-etf' : ''],
      ['hold', tw ? holdTW(s) : holdUS(u)],
      ['chips', s.river ? river(s.river, cur) : '', ' cp-one'],
      ['inst', tw ? instTW(s) : shortUS(u)]].forEach(([k, html, c]) => {
      let b = document.getElementById(k + '-' + h.id);
      if (!html) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement('div'); b.id = k + '-' + h.id; b.className = 'cp' + (c || ''); host.closest('.panel').appendChild(b); }
      b.innerHTML = html + (k === 'inst' ? foot : '');
    });
  };
})();
