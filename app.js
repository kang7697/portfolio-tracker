/* app.js -- data-driven render (holdings.json / prices.json / fundamentals.json) */

// 內容安全政策不允許行內程式（onclick=…）：所有切頁／切換持有人／分析分頁都用 data-* 屬性，由這裡統一處理
document.addEventListener('click', e => {
  const t = e.target.closest('[data-go],[data-owner],[data-an]');
  if (!t) return;
  e.preventDefault();
  if (t.dataset.go) go(t.dataset.go, t);
  else if (t.dataset.owner) setOwner(t.dataset.owner);
  else anTab(t);
});

function go(id, el) {
  if(el && el.tagName === 'A') { try { el.closest('a') && (el.href='javascript:void(0)'); } catch(e){} }
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('act'));
  document.querySelectorAll('.nav a').forEach(a=>a.classList.remove('act'));
  const p=document.getElementById('p-'+id);
  if(p) p.classList.add('act');
  drawPage(id);
  const sb = p && p.querySelector('.spark'), sh = sb && [...(H.us || []), ...(H.tw || [])].find(h => h.id === id);
  if (sh && sb.clientWidth && +sb.dataset.w !== sb.clientWidth) renderSpark(sh, p);   // 隱藏時畫的走勢圖寬度不對，顯示後依實際寬度重畫
  // 導覽列依「目前所在頁」標示（不依點了哪個連結）：總覽內的連結、程式切頁也會標對；個股頁屬於組合總覽
  const navOf = x => document.querySelector('.nav a[data-go="' + CSS.escape(x) + '"]');
  const na = navOf(id) || (p ? navOf('ov') : null);
  if(na) na.classList.add('act');
  window.scrollTo(0, 0);   // 換頁直接到頂：平滑捲動會讓手機在新頁面上多重畫好幾十次
  return false;
}

// 個股、基金、名師頁打開時才產生內容（12/30 手機變慢：以前一開報表就把全部頁面做完，五萬多個元素）。
// DIRTY 記哪些頁的內容還沒產生或已過時（換持有人），MADE 記哪些個股已有不隨持有人改變的部分
const DIRTY = new Set(), MADE = new Set();
function drawPage(id) {
  if (!DIRTY.delete(id)) return;
  const h = (H.us || []).concat(H.tw || []).find(x => x.id === id), f = (H.funds || []).find(x => x.id === id);
  if (h) {
    if (!MADE.has(id)) {
      MADE.add(id);
      renderFundamentals(id);
      if (window.renderChips) { try { window.renderChips(h, window.CHIPS); } catch (e) { console.error('chips', id, e); } }
    }
    hydrateStock(h);
  } else if (f) renderFund(f);
  else if (id === 'gurus' && window.renderGurus) { try { window.renderGurus(window.GURUS); } catch (e) { console.error('gurus', e); } }
}

// 基本面卡片共用樣式（class 定義在 index.html 的「基本面卡片」段）
const CS = id => ((window.CHIPS || {}).stocks || {})[id] || {};
const pill = (t, bg, c) => `<span class="fb-pill" style="background:${bg};color:${c}">${esc(t)}</span>`;
const fbLabel = t => `<div class="fb-lb">${t}</div>`;

function moatSVG(id) {
  const d = FUNDAMENTALS[id]?.moat;
  if (!d) return '';
  let score = Math.max(1, Math.min(5, Math.round(+d.score) || 1)); const color = /^#[0-9a-f]{3,8}$/i.test(d.color || '') ? d.color : '#38bdf8', pl = d.pillars;   // 顏色會放進 style：只收色碼
  // 六面向：每週查證時 AI 逐軸評分並附理由（fundamentals.axes_errors 檢查）；沒有逐軸分數（舊資料）就不畫雷達圖，不用字眼湊分數
  const etf = FUNDAMENTALS[id]?.kind === 'etf';
  const dims = etf ? ['規模', '費用', '追蹤效果', '流動性', '配息', '獨特性'] : ['品牌', '切換成本', '規模', '網路效應', '技術/IP', '現金流'];
  const ax = d.axes && typeof d.axes === 'object' ? d.axes : {};
  const okAx = dims.every(k => ax[k] && Number.isInteger(+ax[k].s) && +ax[k].s >= 1 && +ax[k].s <= 5);
  const vals = okAx ? dims.map(k => +ax[k].s) : null;
  // 有逐軸分數時，總評＝六面向平均（四捨五入到整數畫星等，頁面顯示一位小數），不用 AI 另給的總分（12/23 看圖：平均 3.5 標 3、2.67 標 3，取整不一）
  const avg = vals ? vals.reduce((a, v) => a + v, 0) / vals.length : null;
  // 等級用「剛好一半往下」（2.5 → 窄，和文字「偏窄」一致）；星星畫到半顆，分數和星數才對得上（12/23 看圖：4.5 分亮 5 顆、3.5 分亮 4 顆）
  if (avg != null) score = Math.max(1, Math.min(5, Math.ceil(avg - 0.5)));
  const half = avg != null ? Math.round(avg * 2) / 2 : score;
  const level = (etf ? ['', '競爭力弱', '競爭力偏弱', '競爭力中等', '競爭力強', '競爭力很強'] : ['', '無護城河', '窄護城河', '中等護城河', '寬護城河', '極寬護城河'])[score];
  const lvBg = ['', '#2a1218', '#2a2110', '#2a2110', '#0f2a20', '#12203a'][score], lvTx = ['', '#fb7185', '#fbbf24', '#fbbf24', '#34d399', '#7dd3fc'][score];
  const cx = 90, cy = 90, r = 68;
  const pt = (i, v) => { const a = Math.PI * 2 * i / 6 - Math.PI / 2; return [cx + v / 5 * r * Math.cos(a), cy + v / 5 * r * Math.sin(a)]; };
  const hex = v => dims.map((_, i) => pt(i, v).join(',')).join(' ');
  const grid = [1, 2, 3, 4, 5].map(lv => `<polygon points="${hex(lv)}" fill="none" stroke="#22304a" stroke-width="0.8"/>`).join('')
    + dims.map((_, i) => { const [x, y] = pt(i, 5); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#22304a" stroke-width="0.8"/>`; }).join('');
  const labels = dims.map((dim, i) => { const [x, y] = pt(i, 5.8); return `<text x="${x}" y="${y + 4}" text-anchor="${x < cx - 5 ? 'end' : x > cx + 5 ? 'start' : 'middle'}" font-size="9" fill="#8b9bb4" font-family="system-ui">${dim}</text>`; }).join('');
  const dots = (vals || []).map((v, i) => { const [x, y] = pt(i, v); return `<circle cx="${x}" cy="${y}" r="3" fill="${color}" stroke="#0b1220" stroke-width="1.5"/>`; }).join('');
  // 左右預留標籤寬度（中文約 9px、英數約 5.5px），避免文字被切
  const lw = s => Array.from(s).reduce((a, ch) => a + (/[\x00-\x7f]/.test(ch) ? 5.5 : 9), 0);
  const padX = Math.max(0, Math.ceil(Math.max(...dims.map(lw)) - (cx - r * 5.8 / 5 * Math.cos(Math.PI / 6))) + 6);
  const stars = [0, 1, 2, 3, 4].map(i => half >= i + 1 ? `<span style="color:${color};font-size:14px">★</span>`
    : half > i ? `<span class="star-half" style="background:linear-gradient(90deg,${color} 50%,#2b3d5c 50%);-webkit-background-clip:text;background-clip:text;color:transparent;font-size:14px">★</span>`
    : '<span style="color:#2b3d5c;font-size:14px">★</span>').join('');
  const neg = d.pillars_neg || [];
  return `<div class="fb fb-moat">
    <div class="fb-moat-h"><div class="fb-row"><span class="fb-lv" style="background:${lvBg};color:${lvTx}">${level}</span><span>${stars}</span></div><span class="fb-s">${avg != null ? avg.toFixed(1) + '/5 分（六面向平均）' : score + '/5 分'}</span></div>
    <div class="fb-moat-b">
      ${vals ? `<div class="fb-radar"><svg width="${180 + 2 * padX}" height="188" viewBox="${-padX} -4 ${180 + 2 * padX} 188">${grid}<polygon points="${vals.map((v, i) => pt(i, v).join(',')).join(' ')}" fill="${color}22" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>${dots}${labels}</svg></div>` : ''}
      <div class="fb-moat-t">
        <div class="fb-mb">${fbLabel(etf ? '產品優勢' : '護城河支柱')}<div class="fb-lh">${pl.map(p => pill(p, color + '18', color)).join('')}</div></div>
        ${neg.length ? `<div class="fb-mb">${fbLabel('風險因素')}<div class="fb-lh">${neg.map(p => pill(p, '#b92b2715', '#fb7185')).join('')}</div></div>` : ''}
        <div class="fb-desc">${esc(d.desc)}</div>
        ${vals ? `<div class="fb-ax">${dims.map(k => `<div class="fb-ax-r"><span class="fb-ax-k">${esc(k)} <b>${+ax[k].s}</b></span><span class="fb-ax-w">${esc(ax[k].why || '')}</span></div>`).join('')}</div>` : ''}
      </div>
    </div>
  </div>`;
}

// ── EPS 折線 + 預測卡：數字一律用頁面財報表同一份資料（chips），AI 查證的數字只在沒有這份資料時才用 ──
function epsSVG(id) {
  const cs = CS(id), fin = cs.fin || {};
  const fq = (fin.q || []).filter(q => typeof q.eps === 'number').slice(-6);
  const ef = ((cs.est || {}).f || []).filter(x => /今年|明年/.test(x.p) && typeof x.eps === 'number');
  const d = FUNDAMENTALS[id]?.eps || {};
  if (!fq.length && !ef.length && !FUNDAMENTALS[id]?.eps) return '';
  // 折線只畫季度 EPS；有財報表的股票只用財報表，沒有就不畫（不退回 AI 文字裡的數字）
  // 中間缺一季（來源沒有）：保留那一季的位置、標「—」、線斷開，不可讓前後兩季看起來相連
  const all = [];   // 來源整季沒有列（不是有列但沒 EPS）也要補上那一季
  (fin.q || []).forEach(q => {
    const n = s => +s.slice(0, 4) * 4 + +s.slice(5) - 1, pv = all[all.length - 1];
    if (pv) for (let k = n(pv.q) + 1; k < n(q.q); k++) all.push({ q: Math.floor(k / 4) + 'Q' + (k % 4 + 1) });
    all.push(q);
  });
  const i0 = all.findIndex(q => q === fq[0]);
  const hist = fq.length || fin.q ? (i0 < 0 ? [] : all.slice(i0)).map(q => ({ q: q.q, v: typeof q.eps === 'number' ? q.eps : null })) : (d.hist || []).filter(h => typeof h.v === 'number');
  const forecast = ef.length ? ef.map(x => ({ y: x.p + '度' + (x.n ? '（' + (+x.n | 0) + ' 位）' : ''), v: x.eps })) : (d.forecast || []).filter(f => typeof f.v === 'number');
  if (!hist.length && !forecast.length) return '';
  // 季 EPS 與分析師預估幣別不同時（例如美國存託憑證），兩邊都標幣別
  const fcur = fin.eps_cur || fin.cur, ecur = (cs.est || {}).cur;
  const mix = new Set([fin.cur, fcur, ecur].filter(Boolean)).size > 1 && !!(fq.length || ef.length);
  // 縱軸依資料範圍（不從 0 起算，否則數值相近的季看起來像一條水平線）；有正有負才包含 0
  const vs = hist.map(h => h.v).filter(v => v !== null), lo0 = Math.min(...vs), hi0 = Math.max(...vs), pad = (hi0 - lo0) * 0.15 || Math.abs(hi0) * 0.1 || 0.1;
  const minV = lo0 - pad, range = (hi0 + pad) - minV || 1;
  const W = 340, H = 92, P = 14, T = 16, iH = H - T - 18, total = Math.max(hist.length, 2);
  const X = i => P + i / (total - 1) * (W - 2 * P), Y = v => T + iH - (v - minV) / range * iH;
  const zeroY = Y(0), segs = [[]];
  hist.forEach((h, i) => { if (h.v === null) segs.push([]); else segs[segs.length - 1].push(X(i) + ',' + Y(h.v)); });
  // 前一季比較高、後面沒有更低：線從左上方下來，數字放點的下方才不會壓到線（12/26 看圖）
  const lowSide = i => { const p = hist[i - 1], n = hist[i + 1], v = hist[i].v; return !!p && p.v !== null && p.v > v && (!n || n.v === null || n.v >= v); };
  const dots = hist.map((h, i) => ({ ...h, i })).filter(h => h.v !== null);
  const svg = dots.length < 2 ? '' : `<svg class="fb-svg" width="100%" viewBox="0 0 ${W} ${H}" style="margin:0 auto 10px;max-height:130px">
      ${zeroY > T && zeroY < T + iH ? `<line x1="${P}" y1="${zeroY}" x2="${W - P}" y2="${zeroY}" stroke="#22304a" stroke-width="1" stroke-dasharray="3,3"/>` : ''}
      ${segs.filter(s => s.length > 1).map(s => `<polyline points="${s.join(' ')}" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}
      ${dots.map(h => `<circle cx="${X(h.i)}" cy="${Y(h.v)}" r="3.5" fill="${h.v >= 0 ? '#fb7185' : '#34d399'}" stroke="#0b1220" stroke-width="1.5"/>`).join('')}${hist.map((h, i) => `<text x="${X(i)}" y="${H - 3}" text-anchor="middle" font-size="7.5" fill="#8796b2">${esc(h.q)}</text>`).join('')}${hist.map((h, i) => `<text x="${X(i)}" y="${h.v === null ? T + iH / 2 : lowSide(i) ? Y(h.v) + 13 : Y(h.v) - 7}" text-anchor="middle" font-size="8" fill="${h.v === null ? '#8796b2' : '#cbd5e1'}">${h.v === null ? '—' : fe2(h.v)}</text>`).join('')}
    </svg>`;
  const gap = dots.length < 2 ? [] : hist.filter(h => h.v === null).map(h => h.q);
  // 今年度預估比官方累計還低（12/23 看圖：預估遠低於前三季累計），讀者會以為數字錯：直接註明
  const lowFc = ef.find(x => /今年/.test(x.p) && fin.eps_cum && typeof fin.eps_cum.v === 'number' && String(fin.eps_cum.q).slice(0, 4) === String(new Date().getFullYear()) && x.eps < fin.eps_cum.v - 0.005);
  const cards = forecast.map(f => `<div class="fb-fc" style="background:${f.v >= 0 ? '#12203a' : '#2a2110'}"><div class="fb-fc-y">${esc(f.y)}</div>
      <div class="fb-fc-v" style="color:${f.v >= 0 ? '#38bdf8' : '#fbbf24'}">${fe2(f.v)}</div><div class="fb-fc-n">全年 EPS 預測${mix && ecur ? '（' + esc(CUR_NAME(ecur)) + '）' : ''}</div></div>`).join('');
  return `<div class="fb">
    <div class="fb-hd"><span class="fb-t">每季 EPS 趨勢${mix && fq.length ? '（' + esc(CUR_NAME(fcur)) + '）' : ''}</span><span class="fb-s9">下方卡片為全年預測</span></div>
    ${svg}<div class="fb-row6">${cards}</div>
    ${fq.length && ef.length ? '<div class="fb-s fb-n">季度 EPS 取自各季財報，全年為分析師預估；兩者計算口徑可能不同（例如是否排除一次性項目），各季相加不一定等於全年預估。</div>' : ''}
    ${gap.length ? '<div class="fb-s fb-n">圖中「—」：來源沒有提供 ' + gap.map(esc).join('、') + ' 的 EPS，折線在那裡斷開。</div>' : ''}
    ${lowFc ? '<div class="fb-s fb-n">注意：今年度預估 ' + fe2(lowFc.eps) + ' 低於已公布的' + esc(fin.eps_cum.q.slice(0, 4)) + ' 年' + ['', '第一季', '上半年', '前三季', '全年'][fin.eps_cum.n] + '累計 ' + fe2(fin.eps_cum.v) + '：兩者口徑不同（累計可能含業外或一次性收益，分析師預估通常排除），不是資料錯誤。</div>' : ''}
  </div>`;
}

// ── ETF：淨值與折溢價（交易所 ETF 專區每日資料）；淨值與收盤同一天，標籤寫日期，避免和頁首最新收盤混淆 ──
function navCard(id) {
  const n = CS(id).nav;
  if (!n || typeof n.nav !== 'number') return '<div class="fb"><div style="font-size:11px;color:#94a3b8">無資料（交易所 ETF 專區尚未提供這檔的淨值）</div></div>';
  const p = n.prem, abs = Math.abs(p), dt = n.date ? esc(md(n.date)) + ' ' : '';
  const cell = (k, v, c) => `<div class="fb-nc"><div class="fb-nc-k">${k}</div><div class="fb-nc-v" style="color:${c || '#e6edf7'}">${v}</div></div>`;
  return `<div class="fb"><div class="fb-row6">${cell(dt + '淨值', n.nav.toFixed(2))}${cell(dt + '收盤', n.price.toFixed(2))}${cell(abs < 0.05 ? '平價' : p > 0 ? '溢價' : '折價', (p > 0 ? '+' : '') + p.toFixed(2) + '%', abs < 1 ? '#e6edf7' : p > 0 ? '#fb7185' : '#34d399')}</div>
    <div class="fb-hint">${abs < 1 ? '收盤價貼近淨值，價格合理。' : p > 0 ? '收盤價高於淨值超過 1%，買進等於多付溢價，宜等價差縮小。' : '收盤價低於淨值超過 1%，留意流動性或市場情緒。'}</div>
    <div class="fb-s" style="margin-top:4px">${esc(n.src || '證交所')}${n.date ? '・' + esc(n.date) : ''}</div></div>`;
}

// ── 投行目標價量尺：共識、最高、最低用頁面財測同一份資料（chips est.pt）；AI 查到的只保留具名券商 ──
// 頁面有沒有分析師／券商目標價（標題與註解只提真的有的內容）
const hasPT = id => typeof ((CS(id).est || {}).pt || {}).mean === 'number' || ((FUNDAMENTALS[id] || {}).targets || []).length > 0;
const RIVER_KIND = { PE: '本益比', PB: '股價淨值比', PS: '股價營收比' };
// 合理區間＝當天河流圖的偏低線～偏高線，由程式產生（12/26：以前每週由 AI 抄一次，倍數線每天小幅移動，同一頁會出現兩組數字）
function fairRange(id, cp) {
  const rv = CS(id).river || {}, K = RIVER_KIND[rv.kind], m = (rv.mult || []).map(Number), base = Number(((rv.pts || []).slice(-1)[0] || [])[2]);
  if (!K || m.length !== 5 || !(base > 0) || !m.every(x => x > 0)) return '';
  const x = k => window.multFmt(m, m[k]), px = k => fmtP(m[k] * base), u = cp === 'NT$' ? ' 元' : ' 美元';
  return '依' + K + '河流圖偏低線到偏高線，約 ' + x(1) + '～' + x(3) + ' 倍，對應股價約 ' + px(1) + '～' + px(3) + u + '；中位線約 ' + x(2) + ' 倍（' + px(2) + u + '）。';
}
// 目前位置也每天由程式算（12/24 看圖：合理區間遠低於收盤卻沒說明）
function fairNow(id, cp) {
  const rv = CS(id).river || {}, px = Number((P.stocks[id] || {}).p), now = Number(rv.now), m = (rv.mult || []).map(Number), pct = Number(rv.pct);
  const K = RIVER_KIND[rv.kind];
  if (!K || m.length !== 5 || !(px > 0) || !(now > 0)) return '';
  return '<div class="fb-fair-now">目前收盤 ' + cp + fmtP(px) + '，' + K + '約 ' + window.multFmt(m, now) + ' 倍'
    + (pct >= 0 && pct <= 100 ? '，位於河流圖期間 ' + Math.round(pct) + '% 分位' : '') + '</div>';
}
function targetsSVG(id) {
  const d = FUNDAMENTALS[id];
  if (!d) return '';
  if (d.kind === 'etf') return navCard(id);
  const pt = CS(id).est?.pt, ptn = CS(id).est?.ptn;
  const named = (d.targets || []).filter(t => !/共識|平均|均值|最高|最低|consensus/i.test(t.firm || ''));
  // 只有 1 位分析師（最高＝最低）時不重複列；最高／最低是 Yahoo 彙整的統計，具名券商另列（查證時間可能不同）
  const targets = pt && typeof pt.mean === 'number'
    ? [{ firm: '共識平均' + (Number.isInteger(+ptn) && +ptn > 0 ? '（' + (+ptn) + ' 位）' : ''), pt: pt.mean, rating: '', stat: 1 },
       ...(typeof pt.high === 'number' && pt.high !== pt.low ? [{ firm: '統計最高', pt: pt.high, rating: '', stat: 1 }] : []),
       ...(typeof pt.low === 'number' && pt.high !== pt.low ? [{ firm: '統計最低', pt: pt.low, rating: '', stat: 1 }] : []), ...named]
    : (d.targets || []);
  const cp = curOf(id), fair = fairRange(id, cp);
  if (!targets.length && !fair) return '';
  const pts = targets.filter(t => typeof t.pt === 'number').map(t => t.pt);
  const qEnd = ((CS(id).fin?.q || []).slice(-1)[0] || {}).end || '';
  const minPt = Math.min(...pts), range = Math.max(...pts) - minPt || 1;
  // 本站紅＝偏多、綠＝偏空（台股習慣）；中立類先判斷（Market Perform 不是買進）；共識等沒有評等的列用中性色
  // 台股券商評等統一用中文（12/23 看圖：同頁「Buy」和「買進」混用）
  const ZH = [[/^(Strong )?Buy$/i, '買進'], [/^Outperform$/i, '優於大盤'], [/^Overweight$/i, '加碼'], [/^(Hold|Neutral)$/i, '中立'], [/^Underperform$/i, '劣於大盤'], [/^Underweight$/i, '減碼'], [/^Sell$/i, '賣出']];
  const isTw = (H.tw || []).some(h => h.id === id), zh = r => isTw && r ? (ZH.find(([re]) => re.test(r.trim())) || [0, r])[1] : r;
  // 統計值（共識、最高、最低）藍色；具名券商沒揭露評等用灰色，刻度上才分得出來
  const st = (r, stat) => stat ? { bg: '#12203a', tx: '#7dd3fc', dot: '#7dd3fc' } : !r ? { bg: '#1f2533', tx: '#cbd5e1', dot: '#64748b' }
    : /Hold|Neutral|Equal|Market ?Perform|Sector ?Perform|In-?Line|Peer|Fair|中立|中性|持有|區間|觀望/i.test(r) ? { bg: '#1f2533', tx: '#cbd5e1', dot: '#94a3b8' }
    : /Sell|Underperform|Underweight|Reduce|Negative|賣出|減碼|減持|減少持股|劣於|落後/i.test(r) ? { bg: '#0f2a20', tx: '#34d399', dot: '#34d399' }
    : /Buy|Outperform|Overweight|Accumulate|Positive|\bAdd\b|買進|買入|加碼|增持|增加持股|優於|跑贏/i.test(r) ? { bg: '#2a1218', tx: '#fb7185', dot: '#fb7185' } : { bg: '#1f2533', tx: '#cbd5e1', dot: '#94a3b8' };
  // 量尺用 HTML（寬度跟著卡片、字級固定）：SVG 縮放時桌機只佔四成寬、手機字縮到 8px 以下（12/24 看圖）
  // 目標價相近的點會疊在一起：由左到右排，和同一層前一個點距離不到 3.5% 就放到上一層／下一層（最多三層）
  const lanes = [15, 5, 25], lastX = [-99, -99, -99];
  const ticks = targets.filter(t => typeof t.pt === 'number').map(t => ({ t, x: Math.max(1, Math.min(99, (t.pt - minPt) / range * 100)) }))
    .sort((a, b) => a.x - b.x).map(({ t, x }) => {
      let k = lastX.findIndex(v => x - v >= 3.5);
      if (k < 0) k = lastX.indexOf(Math.min(...lastX));
      lastX[k] = x;
      return `<i style="left:calc(10px + (100% - 20px) * ${(x / 100).toFixed(4)});top:${lanes[k]}px;background:${st(t.rating, t.stat).dot}"></i>`;
    }).join('');
  // 具名券商在 Yahoo 統計最高～最低之外：註明，避免讀者以為「最低」寫錯（12/23 看圖）。Yahoo 不提供各家名單與日期，只能說不在統計內，不可說它比較新（12/26：有比統計舊的也標成「較新報告」）
  const out = t => !t.stat && pt && typeof t.pt === 'number' ? (typeof pt.high === 'number' && t.pt > pt.high * 1.001 ? '高於統計最高' : typeof pt.low === 'number' && t.pt < pt.low * 0.999 ? '低於統計最低' : '') : '';
  const rows = targets.map(t => {
    const s = st(t.rating, t.stat), cons = /共識|均值/.test(t.firm), o = out(t), dt = /^20\d\d[/-]\d{1,2}([/-]\d{1,2})?$/.test(t.date || '') ? t.date.replace(/-/g, '/') : '';
    // 發布日早於最新一季的季底＝最新財報公布前的報告，可能還沒反映最新財報（12/23 看圖連兩輪：目標價都是 7 月的）
    const pre = dt && qEnd && dt.replace(/\/(\d)(?=\/|$)/g, '/0$1') < qEnd ? '最新財報前' : '';
    const sub = [dt, pre, o && o + '（不在 Yahoo 統計內）'].filter(Boolean).map(x => '<span class="nw">' + esc(x) + '</span>').join('　');   // 一組說明不在中間斷行
    return `<div class="fb-tr${cons ? ' cons' : ''}"><div class="fb-tr-l"><span class="fb-dot" style="background:${s.dot}"></span><span class="fb-tr-n"><span class="fb-tr-f" style="font-weight:${cons ? '600' : '400'}">${esc(t.firm)}</span>${sub ? `<span class="fb-tr-dt">${sub}</span>` : ''}</span></div>
      <div class="fb-tr-r">${t.rating ? `<span class="fb-rt" style="background:${s.bg};color:${s.tx}">${esc(zh(t.rating))}</span>` : ''}<span class="fb-tr-v">${typeof t.pt === 'number' ? cp + fmtP(t.pt) : t.pt == null || t.pt === '' ? '' : esc(String(t.pt))}</span></div></div>`;
  }).join('');
  return `<div class="fb">${targets.length ? '<div class="fb-t" style="margin-bottom:10px">投行目標價</div>' : ''}
    ${pts.length >= 2 ? `<div class="fb-scale"><div class="fb-bar"></div>${ticks}<span class="l">${cp + fmtP(minPt)}</span><span class="r">${cp + fmtP(Math.max(...pts))}</span></div>` : ''}
    ${rows}
    ${pt && typeof pt.mean === 'number' ? '<div class="fb-s fb-n" style="margin-top:4px">' + (targets.some(t => /^統計最/.test(t.firm)) ? '共識平均與統計最高／最低' : '共識平均') + '：Yahoo 彙整分析師 12 個月目標價' + (named.length ? '；具名券商為 AI 查證，名稱下方為發布日' : '') + '</div>' : ''}
    ${fair ? `<div class="fb-fair"><span>合理區間（依當天河流圖）</span><div>${fair}</div>${fairNow(id, cp)}</div>` : ''}</div>`;
}

// ── 財報四格卡：個股大字一律取自財報表（chips），AI 文字只當下方說明 ──
function earningsSVG(id) {
  const d = FUNDAMENTALS[id]?.earnings;
  if (!d) return '';
  const etf = FUNDAMENTALS[id].kind === 'etf', cs = CS(id), fin = cs.fin || {};
  const fq = fin.q || [], last = fq[fq.length - 1] || {}, cur = { TWD: '元', USD: '美元' }[fin.cur] || '';
  const ago = last.q ? fq.find(x => x.q === (+last.q.slice(0, 4) - 1) + last.q.slice(4)) : null;
  const yoy = typeof last.revg === 'number' ? last.revg : ago && ago.rev && last.rev != null ? (last.rev / ago.rev - 1) * 100 : null;
  // 「實際 vs 預期」只在公布日對得上最新一季（季底後 10～100 天）時才放大字
  const h0 = ((cs.est || {}).hist || []).slice(-1)[0], lend = last.end ? new Date(last.end.replace(/\//g, '-')) : null;
  const h = h0 && lend && (dd => dd >= 10 && dd <= 100)((new Date(h0[0].replace(/\//g, '-')) - lend) / 864e5) ? h0 : null;
  const ec = fin.eps_cum, ecur = (cs.est || {}).cur;
  const nw = (...xs) => xs.filter(Boolean).map(x => '<span style="white-space:nowrap">' + esc(x) + '</span>').reduce((a, x, i, all) => a + (i && !/[，）]<\/span>$/.test(all[i - 1]) && !/^<[^>]+>（/.test(x) ? ' ' : '') + x, '');   // 數字＋單位不拆行
  const epsBig = h && typeof h[2] === 'number'
    ? nw(last.q + (ecur && ecur !== fin.cur ? '（' + CUR_NAME(ecur) + '）' : ''), '實際 ' + fe2(h[2]), typeof h[1] === 'number' ? '預期 ' + fe2(h[1]) + '（' + (h[2] > h[1] + 0.005 ? '優於' : h[2] < h[1] - 0.005 ? '低於' : '符合') + '預期）' : '')   // 實際、預期兩段用空白分開（不用「／」，換行時不會掛在行尾或行首），評語跟著預期值不獨自一行
    : last.eps != null ? nw(last.q, fe2(last.eps) + ' ' + (CUR_NAME(fin.eps_cur || fin.cur) === '台幣' ? '元' : CUR_NAME(fin.eps_cur || fin.cur)))
    : ec && typeof ec.v === 'number' ? nw(ec.q.slice(0, 4) + ' 年' + ['', '第一季', '上半年', '前三季', '全年'][ec.n] + '累計', fe2(ec.v) + ' 元', '（官方）') : '';
  // ETF 殖利率由程式用近 12 個月配息合計（div12）÷ 頁面最新收盤算，不用 AI 文字裡的舊收盤
  const dv = +(FUNDAMENTALS[id] || {}).div12, px = (P.stocks || {})[id] || {};
  const yld = etf && dv > 0 && +px.p > 0 ? nw('殖利率約 ' + (dv / px.p * 100).toFixed(2) + '%') : '';
  const yNote = yld ? nw('近 12 個月配息合計', dv.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 3 }) + ' 元', '÷ ' + (px.d || '') + ' 收盤', Number(px.p).toFixed(2) + ' 元') : '';   // 數字和「元」不拆；「÷」跟著後面的收盤，不會掛在行尾
  const items = etf ? [['💰', '基金規模', '', d.rev], ['📊', '配息／殖利率', yld && yld + '<div class="fb-s" style="font-weight:400;margin-top:2px">' + yNote + '</div>', d.eps], ['📐', '內扣費用率', '', d.margin], ['🔭', '追蹤指數與投資策略', '', d.guide, 1]]
    : [['💰', '最新營收', last.rev != null ? nw(last.q, Number(last.rev).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' 億' + cur + (yoy == null ? '' : '，'), yoy == null ? '' : '年' + (yoy >= 0 ? '增 ' : '減 ') + Math.abs(yoy).toFixed(1) + '%') : '', d.rev],
       ['📊', '每股盈餘', epsBig, d.eps], ['📐', '毛利率', typeof last.gm === 'number' ? nw(last.q, last.gm + '%') : '', d.margin], ['🔭', '公司展望', '', d.guide, 1]];
  const shown = items.filter(it => it[2] || it[3]), half = shown.filter(it => !it[4]);
  if (half.length % 2) half[half.length - 1][4] = 1;   // 半寬卡片是奇數時，最後一張拉滿整列，右邊不留白
  const cards = shown.map(([icon, label, big, val, wide]) => `<div class="fb-ec"${wide ? ' style="grid-column:1/-1"' : ''}>
      <div class="fb-ec-h"><span class="ic">${icon}</span><span class="lb">${label}</span></div>
      ${big ? `<div class="fb-ec-b">${big}</div>` : ''}${val ? `<div class="${big ? 'fb-ec-s' : 'fb-ec-v'}">${esc(val)}</div>` : ''}</div>`).join('');
  return `<div style="margin-bottom:12px"><div class="fb-t" style="margin-bottom:8px">${etf ? 'ETF 概況' : '最新財報 <span style="font-size:10.5px;color:#8796b2;font-weight:500">大字取自財報表，小字為 AI 查證說明</span>'}</div>
    <div class="fb-g2">${cards}</div></div>`;
}

// ── 基本面渲染主入口 ──
// 投資主題：持股資料的主題若只是預留字（新增、美股、台股），改用基本面查證給的主題
function themeOf(h) {
  const t = h.tag || {}, ph = !t.t || /^(新增|美股|台股)$/.test(t.t);
  const th = ((window.FUNDAMENTALS || {})[h.id] || {}).theme;
  return ph && th ? { t: th, c: 't-b' } : { t: t.t || '—', c: /^t-[a-z]$/.test(t.c || '') ? t.c : 't-x' };   // 樣式名稱放進 class：只收 t-x 這種格式
}
function curOf(id) {
  const h = (H.us || []).concat(H.tw || []).find(x => x.id === id);
  return h && h.cur === 'TWD' ? 'NT$' : '$';
}
function daysSince(d) {
  if (!d) return 9999;
  const t = new Date(String(d).replace(/\//g, '-') + 'T00:00:00+08:00');
  return Math.floor((Date.now() - t.getTime()) / 86400000);
}
/* 個股頁由上而下的順序（台股、美股相同） */
function layoutStock(h) {
  const panel = document.getElementById('p-' + h.id);
  if (!panel) return;
  const el = id => document.getElementById(id);
  const fund = el('fund-' + h.id), card = fund && fund.parentElement;
  if (card && card.parentElement === panel && card.firstElementChild !== fund) {
    const etf = (FUNDAMENTALS[h.id] || {}).kind === 'etf';
    card.firstElementChild.textContent = etf ? '🏰 產品競爭力' : ['🏰 護城河', epsSVG(h.id) ? 'EPS 預測與趨勢' : '', hasPT(h.id) ? '投行目標價' : '合理估值'].filter(Boolean).join(' · ');
  }
  [panel.querySelector('.pnl-grid'),        // 1 成本均價、收盤、浮動損益
   panel.querySelector('.ai-wrap'),         // 2 今日分析、技術信號、三情境
   el('fin-' + h.id),                       // 3 財報分析（ETF：產品結構）
   card,                                    // 4 護城河、EPS、目標價
   el('hold-' + h.id),                      // 5 大戶與散戶持股（美股：機構持股、內部人買賣）
   el('chips-' + h.id),                     // 6 河流圖
   el('inst-' + h.id),                      // 7 三大法人、融資融券（美股：空單）
   panel.querySelector('.spark'),           // 8 近 60 日走勢
   panel.querySelector('.lots'),            // 9 持有人明細
  ].forEach(x => { if (x && x.parentElement === panel) panel.appendChild(x); });
}
function renderFundamentals(id) {
  const container = document.getElementById('fund-' + id);
  if (!container) return;
  const fd = FUNDAMENTALS[id];
  if (!fd) {
    container.innerHTML = '<div style="color:var(--muted)">尚無基本面資料。agent 會在下次自動更新時上網查證後補上。</div>';
    return;
  }
  const etf = fd.kind === 'etf';
  const sections = [
    {label: etf ? '🧭 競爭力評分' : '🏰 護城河', fn: moatSVG},
    {label:'📈 EPS 預測與趨勢',fn:epsSVG},
    {label: etf ? '🎯 淨值與折溢價' : hasPT(id) ? '🎯 投行目標價 & 合理估值' : '🎯 合理估值',fn:targetsSVG},
  ];   // 財報在「財報分析」卡、ETF 概況在「產品結構」卡（chips.js）
  const age = daysSince(fd.asof);
  const src = (fd.sources || []).filter(s => s && s.url).slice(0, 4)
    .map(s => '<a href="' + esc(httpsUrl(s.url)) + '" target="_blank" rel="noopener">' + esc(s.title || '來源') + '</a>' + (/^\d{4}\/\d{2}\/\d{2}$/.test(s.date || '') ? '<span class="nw">（' + esc(s.date) + '）</span>' : '')).join('・');
  const head = '<div class="fd-meta' + (age > 14 ? ' old' : '') + '">🤖 資料日期 ' + esc(fd.asof || '—')
    + (!fd.asof ? '（舊資料，日期不明，等待 AI 更新）' : age > 14 ? '（已超過 ' + age + ' 天，等待更新）' : '') + '・AI 上網查證整理，每週更新'
    + (fd.profile ? '<br>' + esc(fd.profile) : '') + (src ? '<br>來源：' + src : '') + '</div>';

  container.innerHTML = head + sections.map(s => {
    const html = s.fn(id);
    if (!html) return '';
    return `\u003cdiv style="margin-bottom:4px">
      \u003cdiv style="font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.09em;color:#8796b2;margin-bottom:6px;display:flex;align-items:center;gap:6px">
        ${s.label}
        \u003cspan style="flex:1;height:1px;background:#1f2d45">\u003c/span>
      \u003c/div>
      ${html}
    \u003c/div>`;
  }).join('');
}

let H = {}, P = {}, F = {}, A = { stocks: {} }, S = null, HI = {}, T = { trades: [] }, CM = null;
window.LIVE = {};

function money(n) { return Math.round(n).toLocaleString('en-US'); }
function md(d) { if (!d) return ''; const s = String(d).split('/'); return s.length >= 3 && /^\d+$/.test(s[1]) && /^\d+$/.test(s[2].slice(0, 2).replace(/\D.*$/, '')) ? (+s[1]) + '/' + parseInt(s[2], 10) : esc(d); }   // 不是日期就跳脫（資料字串進 innerHTML）
function sgn(n) { return n > 0 ? '+' : ''; }
// 頁首漲跌：箭頭＋正負號，漲跌同一種寫法（▲+0.26%、▼-2.34%）；先四捨五入再判斷方向
function chgTx(c) { const r = +(+c).toFixed(2) || 0; return (r > 0 ? '▲' : r < 0 ? '▼' : '') + sgn(r) + r.toFixed(2) + '%'; }
function signOf(n) { return n > 0 ? '+' : n < 0 ? '-' : ''; }
function cls(n) { return n > 0 ? 'up' : n < 0 ? 'dn' : 'eq'; }   // 平盤用中性色（不是紅也不是綠）

/* ── 加密資料：公開網站只放 data.enc.json（AES-GCM，金鑰由密碼經 PBKDF2 推導），輸入密碼後在瀏覽器內解密 ── */
const KEY_STORE = 'pt-key';
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const unb64 = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf)));
let DEC = null;   // 解密後的 {檔名: 內容}；本機開發（沒有 data.enc.json）時為 null，直接讀明文檔
async function openEnc(enc, key) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(enc.iv) }, key, b64(enc.ct));
  return new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream('gzip'))).json();   // 加密前先壓縮（publish.encrypt）
}
async function keyFromPassword(pw, enc) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b64(enc.salt), iterations: enc.iter },
    base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
}
async function savedKey(enc) {
  for (const st of [sessionStorage, localStorage]) {
    try {
      const s = JSON.parse(st.getItem(KEY_STORE) || 'null');
      if (s && s.salt === enc.salt) return await crypto.subtle.importKey('raw', b64(s.k), 'AES-GCM', false, ['decrypt']);
    } catch (e) {}
  }
  return null;
}
function lockScreen(enc) {
  return new Promise(resolve => {
    const d = document.createElement('div');
    d.id = 'lock';
    d.innerHTML = '<form autocomplete="on"><div class="lk-i"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></div>'
      + '<h2>投資組合報表</h2><p>請輸入密碼</p>'
      + '<input type="text" name="username" value="portfolio" autocomplete="username" style="display:none">'
      + '<input type="password" id="lock-pw" autocomplete="current-password" placeholder="密碼" required>'
      + '<label><input type="checkbox" id="lock-rem" checked> 記住這台裝置</label>'
      + '<button type="submit" id="lock-go">解鎖</button><div class="lk-err" id="lock-err"></div></form>';
    document.body.appendChild(d);
    const f = d.querySelector('form'), pw = d.querySelector('#lock-pw'), btn = d.querySelector('#lock-go'), err = d.querySelector('#lock-err');
    setTimeout(() => pw.focus(), 50);
    loadFonts();   // 輸入密碼的時間先下載
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      btn.disabled = true; err.textContent = ''; btn.textContent = '解鎖中…';
      try {
        const key = await keyFromPassword(pw.value, enc);
        const data = await openEnc(enc, key);
        const s = JSON.stringify({ salt: enc.salt, k: unb64(await crypto.subtle.exportKey('raw', key)) });
        try { sessionStorage.setItem(KEY_STORE, s); if (d.querySelector('#lock-rem').checked) localStorage.setItem(KEY_STORE, s); } catch (e) {}
        d.remove();
        resolve(data);
      } catch (e) {
        err.textContent = '密碼不正確，請再試一次';
        btn.disabled = false; btn.textContent = '解鎖'; pw.select();
      }
    });
  });
}
async function unlockData() {
  if (!document.querySelector('meta[name="data-enc"]')) return null;   // 發布版才有這個標記；本機開發直接讀明文檔
  const r = await fetch('data.enc.json', { cache: 'no-cache' });   // 每次都向網站確認有沒有新版，沒更新就用手機裡的，不重新下載
  if (!r.ok) return null;
  const enc = await r.json();
  if (!window.crypto || !crypto.subtle || !window.DecompressionStream) throw new Error('瀏覽器不支援加密功能，請更新到最新版 Chrome／Safari／Edge（iPhone 要 iOS 16.4 以上）');
  const k = await savedKey(enc);
  if (k) { try { return await openEnc(enc, k); } catch (e) {} }
  return lockScreen(enc);
}
function lockSite() {   // 登出：清除這台裝置記住的金鑰
  try { localStorage.removeItem(KEY_STORE); sessionStorage.removeItem(KEY_STORE); } catch (e) {}
  location.reload();
}
window.lockSite = lockSite;

async function getJSON(name, optional) {
  if (DEC) {
    if (name in DEC) return DEC[name];
    if (optional) return null;
    throw new Error(name + ' 不在加密資料中');
  }
  const r = await fetch(name + '?v=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) { if (optional) return null; throw new Error(name + ' HTTP ' + r.status); }
  return r.json();
}
async function loadData() {
  DEC = await unlockData();
  const [h, p, f, a, s, hi, t, cm, cp, gu] = await Promise.all([
    getJSON('holdings.json'), getJSON('prices.json'), getJSON('fundamentals.json'),
    getJSON('analysis.json', true), getJSON('summary.json', true), getJSON('history.json', true),
    getJSON('trades.json', true), getJSON('comic.json', true), getJSON('chips.json', true), getJSON('gurus.json', true)
  ]);
  window.GURUS = gu;
  T = t || { trades: [] };
  CM = cm;
  window.CHIPS = cp;
  H = h; P = p; F = f; A = a || { stocks: {} }; A.stocks = A.stocks || {}; S = s; HI = hi || {};
  P.stocks = P.stocks || {};
  P.funds = P.funds || {};
  P.dates = P.dates || {};
  window.H = H; window.P = P; window.HI = HI; window.FUNDAMENTALS = F; window.LIVE = {};
}

/* ── 持有人（全部／各持有人）：所有數字依目前選的人計算 ── */
let OWNER = 'all';
function owners() { return (H.meta && H.meta.owners) || []; }
function pos(h, o) {
  o = o || OWNER;
  if (o === 'all') return { shares: h.shares || 0, avg: h.avg || 0 };
  const l = (h.lots || []).find(x => x.owner === o);
  return l ? { shares: l.shares, avg: l.avg } : { shares: 0, avg: 0 };
}
function fpos(f, o) {
  o = o || OWNER;
  if (o === 'all') return { units: f.units || 0, principal: f.principal || 0 };
  const l = (f.lots || []).find(x => x.owner === o);
  return l ? { units: l.units, principal: l.principal } : { units: 0, principal: 0 };
}
function held(h, o) { return pos(h, o).shares > 0; }
function whoLabel() { return OWNER === 'all' ? '全部' : OWNER; }
function pm(n, p) { return (n >= 0 ? '+' : '-') + p + money(Math.abs(n)); }

function calc(h, o) {
  const pr = P.stocks[h.id] || {};
  const q = pos(h, o);
  const price = pr.p, c = (pr.c == null ? 0 : pr.c);
  const cost = q.avg * q.shares;
  const mv = (price == null ? 0 : price) * q.shares;
  const pnl = (price == null ? 0 : (price - q.avg)) * q.shares;
  const ret = q.avg && q.shares ? (price - q.avg) / q.avg * 100 : 0;
  const prev = price != null && c > -100 ? price / (1 + c / 100) : price;
  const day = price == null ? 0 : (price - prev) * q.shares;
  return { price, c, cost, mv, pnl, ret, day, shares: q.shares, avg: q.avg };
}

/* ── 個股分頁：以標籤比對更新價格卡（不動其餘敘述內容） ── */
function hydrateStock(h) {
  const panel = document.getElementById('p-' + h.id);
  if (!panel) return;
  const fn = panel.querySelector('.pch-left .fullname');
  if (fn) {   // 持股名稱只寫代號（美股常見）時，改顯示公司正式名稱，避免標題重複兩次代號
    const sym = String(h.symbol || '').split('.')[0].toUpperCase();
    const full = ((window.CHIPS || {}).stocks || {})[h.id]?.name;
    const nm = sameCode(h.name, sym) ? (full || '') : h.name;
    fn.textContent = nm;
    fn.style.display = nm ? '' : 'none';
  }
  const { price, c, cost, pnl, ret, shares, avg } = calc(h);
  const pr = P.stocks[h.id] || {};
  const dl = md(pr.stale && pr.d ? pr.d : (h.cur === 'USD' ? P.dates.us : P.dates.tw));
  const none = shares === 0;
  const cs = h.cur === 'TWD' ? 'NT$' : '$';
  const noneTx = h.cleared ? '已出清' : (whoLabel() + ' 未持有');

  if (price != null) {
    const pcp = panel.querySelector('.pch-price');
    if (pcp) {
      pcp.className = 'pch-price ' + cls(c);
      pcp.innerHTML = cs + fmtP(price) + ' <span style="font-size:13px">' + chgTx(c) + '</span>'
        + (pr.stale ? ' <span class="tag t-a" title="本次抓取失敗，顯示前次收盤">資料延遲 ' + md(pr.d) + '</span>' : '')
        + (h.cleared ? ' <span class="tag t-x">已出清</span>' : '');
    }
    panel.querySelectorAll('.pch-right div').forEach(d => {
      if (d.children.length === 0 && /收盤/.test(d.textContent)) d.textContent = dl + '收盤 ';
    });
  }

  panel.querySelectorAll('.pnl-card').forEach(card => {
    const lab = card.querySelector('.pnl-label');
    const val = card.querySelector('.pnl-val');
    const sub = card.querySelector('.pnl-sub');
    if (!lab || !val) return;
    const label = lab.textContent.trim();
    if (label === '成本均價') {
      val.textContent = none ? '—' : cs + fmtP(avg);
      if (sub) sub.innerHTML = none ? esc(noneTx) : '<span class="nw">' + esc(whoLabel() + ' ' + (+shares || 0).toLocaleString('en-US') + ' 股') + '</span>　<span class="nw">' + esc('成本 ' + cs.trim() + money(cost)) + '</span>';   // 兩段各自不拆，窄螢幕在兩段之間換行（不用「|」，換行時不會掛在行尾）
    } else if (label.indexOf('收盤') >= 0 && price != null) {
      lab.textContent = dl + '收盤';
      val.textContent = cs + fmtP(price);
      val.className = 'pnl-val ' + cls(c);
      card.className = 'pnl-card ' + (c >= 0 ? 'up-bg' : 'dn-bg');
    } else if (label === '浮動損益' && price != null) {
      val.textContent = none ? '—' : (pnl >= 0 ? '+' : '-') + cs + money(Math.abs(pnl));
      val.className = 'pnl-val ' + (none ? '' : cls(pnl));
      if (sub) sub.textContent = none ? noneTx : sgn(pnl) + ret.toFixed(2) + '%';
      card.className = 'pnl-card ' + (none ? '' : (pnl >= 0 ? 'up-bg' : 'dn-bg'));
    }
  });

  if (!A.stocks[h.id]) {
    const o = document.getElementById('o-' + h.id);
    if (o) o.textContent = h.cleared ? '此標的已出清，不再產生每日分析（已出清追蹤見組合總覽）。' : '尚無每日分析，下次收盤更新時會自動產生。';
  }
  renderSpark(h, panel);
  renderLots(h, panel);
  renderAnalysis(h.id);
  layoutStock(h);
  if (price != null) {
    window.LIVE[h.id] = {
      close: '$' + fmtP(price),
      pnl: (pnl >= 0 ? '+' : '-') + '$' + money(Math.abs(pnl)),
      pp: sgn(pnl) + ret.toFixed(2) + '%'
    };
  }
}

/* 個股分頁：每位持有人的明細＋這支的已出清紀錄 */
function renderLots(h, panel) {
  const lots = h.lots || [];
  const closed = (H.closed || []).filter(c => c.id === h.id);
  let box = panel.querySelector('.lots');
  if (!lots.length && !closed.length) { if (box) box.remove(); return; }
  if (!box) {
    box = document.createElement('div');
    box.className = 'lots sumbox';
    const grid = panel.querySelector('.pnl-grid');
    (grid || panel.querySelector('.pch')).insertAdjacentElement('afterend', box);
  }
  const p = (P.stocks[h.id] || {}).p;
  const cur = h.cur === 'TWD' ? 'NT$' : '$';
  const rows = lots.map(l => {
    const pnl = p ? (p - l.avg) * l.shares : 0;
    const ret = l.avg ? (p / l.avg - 1) * 100 : 0;
    const me = OWNER === l.owner ? ' class="me"' : '';
    return '<tr' + me + '><td>👤 ' + esc(l.owner) + '</td><td>' + (+l.shares || 0).toLocaleString('en-US') + '</td><td>' + fmtP(l.avg) + '</td><td>' + cur + money(l.avg * l.shares)
      + '</td><td>' + cur + money((p || 0) * l.shares) + '</td><td class="' + cls(pnl) + '">' + pm(pnl, cur) + '</td><td class="' + cls(pnl) + '">' + sgn(ret) + ret.toFixed(1) + '%</td></tr>';
  }).join('');
  // 這位持有人現在還有持股（部分賣出、或賣完後又買回）就標「已賣出」，不可寫「已出清」
  const holding = new Set(lots.filter(l => +l.shares > 0).map(l => l.owner));
  const crow = closed.map(c => '<tr class="closedrow"><td>👤 ' + esc(c.owner) + ' <span class="tag t-x">' + (holding.has(c.owner) ? '已賣出' : '已出清') + '</span></td><td>' + (+c.shares || 0).toLocaleString('en-US') + '</td><td>' + fmtP(c.avg)
    + '</td><td colspan="2">' + esc(c.sell_date) + ' 賣出 @' + fmtP(c.sell_price) + '</td><td class="' + cls(c.realized || 0) + '">已實現 ' + pm(c.realized || 0, cur) + '</td><td></td></tr>').join('');
  box.innerHTML = '<div class="sum-h">👥 持有人明細</div><table class="an-tb"><thead><tr><th>持有人</th><th>股數</th><th>均價</th><th>成本</th><th>市值</th><th>損益</th><th>報酬率</th></tr></thead><tbody>'
    + rows + crow + '</tbody></table>';
}

/* ── 組合總覽表格（完全由 JS 產生） ── */
function staleTag(h) { const pr = P.stocks[h.id] || {}; return pr.stale ? ' <span class="tag t-a" title="抓取失敗，保留前次收盤">延遲</span>' : ''; }
function ownerTags(h) {
  if (OWNER !== 'all') return '';
  const os = (h.lots || []).map(l => l.owner);
  return os.length && !(os.length === 1 && os[0] === '我') ? ' <span class="who">' + os.map(esc).join('·') + '</span>' : '';
}
function usRow(h) {
  const { price, c, cost, mv, pnl, ret, shares, avg } = calc(h);
  return '<tr><td><a class="golink" href="javascript:void(0)" data-go="' + esc(h.id) + '"><strong>' + esc(h.name) + '</strong>' + ICON('arrow', 'gl-i') + '</a>' + staleTag(h) + ownerTags(h) + '</td>'
    + '<td>' + (+shares || 0).toLocaleString('en-US') + '</td>'
    + '<td>$' + fmtP(avg) + '</td>'
    + '<td>$' + money(cost) + '</td>'
    + '<td class="' + cls(c) + '">$' + fmtP(price) + '</td>'
    + '<td class="' + cls(pnl) + '">$' + money(mv) + '</td>'
    + '<td class="' + cls(pnl) + '">' + (pnl >= 0 ? '+' : '-') + '$' + money(Math.abs(pnl)) + '</td>'
    + '<td class="' + cls(pnl) + '">' + sgn(pnl) + ret.toFixed(1) + '%</td>'
    + '<td><span class="tag ' + themeOf(h).c + '">' + esc(themeOf(h).t) + '</span></td></tr>';
}
function twRow(h) {
  const { price, c, cost, mv, pnl, ret, shares, avg } = calc(h);
  const code = h.symbol.replace(/\.(TW|TWO)$/, '');
  return '<tr><td><a class="golink" href="javascript:void(0)" data-go="' + esc(h.id) + '"><strong>' + esc(code) + '</strong>' + ICON('arrow', 'gl-i') + '</a>' + staleTag(h) + ownerTags(h) + '</td>'
    + '<td>' + esc(h.name) + '</td>'
    + '<td>' + (+shares || 0).toLocaleString('en-US') + '</td>'
    + '<td>NT$' + fmtP(avg) + '</td>'
    + '<td class="' + cls(c) + '">NT$' + fmtP(price) + '</td>'
    + '<td class="' + cls(c) + '">' + signOf(c) + Math.abs(c).toFixed(2) + '%</td>'
    + '<td>NT$' + money(cost) + '</td>'
    + '<td class="' + cls(pnl) + '">NT$' + money(mv) + '</td>'
    + '<td class="' + cls(pnl) + '">' + signOf(pnl) + 'NT$' + money(Math.abs(pnl)) + '</td>'
    + '<td class="' + cls(pnl) + '">' + sgn(pnl) + ret.toFixed(1) + '%</td>'
    + '<td><span class="tag ' + themeOf(h).c + '">' + esc(themeOf(h).t) + '</span></td></tr>';
}
function totals(list, o) {
  let cost = 0, mv = 0, pnl = 0, day = 0;
  list.forEach(h => { const r = calc(h, o); cost += r.cost; mv += r.mv; pnl += r.pnl; day += r.day; });
  const ret = cost ? pnl / cost * 100 : 0;
  return { cost, mv, pnl, ret, day };
}
function fundTotals(o) {
  let mv = 0, cost = 0, n = 0;
  (H.funds || []).forEach(f => { const q = fpos(f, o); const nav = P.funds[f.id]; if (nav != null && q.units > 0) { n++; mv += nav * q.units; cost += q.principal; } });
  return { mv, cost, pnl: mv - cost, ret: cost ? (mv - cost) / cost * 100 : 0, n };
}

function renderOverview() {
  const us = (H.us || []).filter(h => held(h)), tw = (H.tw || []).filter(h => held(h));
  document.getElementById('ov-us').innerHTML = !us.length ? '<div class="empty">' + esc(whoLabel()) + ' 沒有美股持倉</div>' :
    '<table data-cards><thead><tr><th>代號</th><th>股數</th><th>成本均價</th><th>成本總額</th><th>' + md(P.dates.us) + '收盤</th><th>參考市值</th><th>浮動損益</th><th>報酬率</th><th>主題</th></tr></thead><tbody>'
    + us.map(usRow).join('')
    + '</tbody><tfoot>' + (() => { const t = totals(us); return '<tr style="font-weight:700;background:#131d2f"><td colspan="3">美股合計（' + us.length + '支）</td><td>$' + money(t.cost) + '</td><td></td><td class="' + cls(t.pnl) + '">$' + money(t.mv) + '</td><td class="' + cls(t.pnl) + '">' + (t.pnl >= 0 ? '+' : '-') + '$' + money(Math.abs(t.pnl)) + '</td><td class="' + cls(t.pnl) + '">' + sgn(t.pnl) + t.ret.toFixed(1) + '%</td><td></td></tr>'; })()
    + '</tfoot></table>';

  document.getElementById('ov-tw').innerHTML = !tw.length ? '<div class="empty">' + esc(whoLabel()) + ' 沒有台股持倉</div>' :
    '<table data-cards><thead><tr><th>代號</th><th>名稱</th><th>股數</th><th>成本均價</th><th>' + md(P.dates.tw) + '收盤</th><th>漲跌幅</th><th>成本總額</th><th>參考市值</th><th>浮動損益</th><th>報酬率</th><th>主題</th></tr></thead><tbody>'
    + tw.map(twRow).join('')
    + '</tbody><tfoot>' + (() => { const t = totals(tw); return '<tr style="font-weight:700;background:#131d2f"><td colspan="4">台股合計（' + tw.length + '支）</td><td colspan="2"></td><td>NT$' + money(t.cost) + '</td><td class="' + cls(t.pnl) + '">NT$' + money(t.mv) + '</td><td class="' + cls(t.pnl) + '">' + signOf(t.pnl) + 'NT$' + money(Math.abs(t.pnl)) + '</td><td class="' + cls(t.pnl) + '">' + sgn(t.pnl) + t.ret.toFixed(1) + '%</td><td></td></tr>'; })()
    + '</tfoot></table>';

  const ut = totals(us), tt = totals(tw), ft = fundTotals();
  document.getElementById('ov-totals').innerHTML =
    tile('美股成本合計', '$' + money(ut.cost), (us.length) + '支個股 · USD', 'nv') +
    tile('美股' + md(P.dates.us) + '參考市值', '$' + money(ut.mv), 'Yahoo股市收盤確認', cls(ut.pnl)) +
    tile('美股浮動損益', (ut.pnl >= 0 ? '+' : '-') + '$' + money(Math.abs(ut.pnl)), sgn(ut.pnl) + ut.ret.toFixed(1) + '%', cls(ut.pnl)) +
    tile('台股成本合計', 'NT$' + money(tt.cost), (tw.length) + '支個股/ETF', 'nv') +
    tile('台股' + md(P.dates.tw) + '參考市值', 'NT$' + money(tt.mv), 'Yahoo股市收盤', cls(tt.pnl)) +
    tile('台股浮動損益', (tt.pnl >= 0 ? '+' : '-') + 'NT$' + money(Math.abs(tt.pnl)), sgn(tt.pnl) + tt.ret.toFixed(1) + '%', cls(tt.pnl)) +
    tile('基金合計現值', 'USD ' + money(ft.mv), ft.n + '支基金 · 損益' + (ft.pnl >= 0 ? '+' : '-') + '$' + money(Math.abs(ft.pnl)), cls(ft.pnl));

  document.getElementById('ov-title').textContent = '持倉總覽' + (OWNER === 'all' ? '' : '（' + OWNER + '）') + ' ｜ ' + (P.dates.tw || '') + ' 更新';
  const ud = document.getElementById('ov-us-date'); if (ud) ud.textContent = (P.dates.us || '') + ' Yahoo股市收盤確認';
  const td = document.getElementById('ov-tw-date'); if (td) td.textContent = (P.dates.tw || '') + ' 14:30 Yahoo股市收盤';
  renderOwnerTable();
  renderClosed();
}
function fundDates(d) {   // 各檔基金淨值日不同時顯示區間（同 agent/summary.py 的 fund_dates）
  const to = (d || {}).fund || '', fr = (d || {}).fund_from;
  return fr && to && fr !== to ? fr + '～' + to.slice(5) : to;
}

function tile(label, val, sub, c) {
  return '<div class="tot"><div class="tot-label">' + label + '</div><div class="tot-val ' + c + '">' + val + '</div><div class="tot-sub">' + sub + '</div></div>';
}

/* 全部模式：每人小計 */
function renderOwnerTable() {
  let box = document.getElementById('ov-owners');
  if (OWNER !== 'all') { if (box) box.remove(); return; }
  if (!box) {
    box = document.createElement('div');
    box.id = 'ov-owners';
    box.className = 'sumbox';
    document.getElementById('ov-totals').insertAdjacentElement('afterend', box);
  }
  const cell = (t, p, n) => n ? '<td class="' + cls(t.pnl) + '">' + p + money(t.mv) + '<br><small>' + pm(t.pnl, p) + '（' + sgn(t.ret) + t.ret.toFixed(1) + '%）</small></td>' : '<td class="muted">—</td>';
  const rows = owners().map(o => {
    const us = (H.us || []).filter(h => held(h, o)), tw = (H.tw || []).filter(h => held(h, o));
    const u = totals(us, o), t = totals(tw, o), f = fundTotals(o);
    const dayU = us.length ? '<span class="' + cls(u.day) + '">' + pm(u.day, '$') + '</span>' : '';
    const dayT = tw.length ? '<span class="' + cls(t.day) + '">' + pm(t.day, 'NT$') + '</span>' : '';
    return '<tr><td><a href="javascript:void(0)" data-owner="' + esc(o) + '">👤 ' + esc(o) + '</a></td>'
      + cell(u, '$', us.length) + cell(t, 'NT$', tw.length) + cell(f, '$', f.n)
      + '<td>' + [dayU, dayT].filter(Boolean).join('<br>') + '</td></tr>';
  }).join('');
  box.innerHTML = '<div class="sum-h">👥 分人小計 <span class="sub">點名字只看那個人</span></div>'
    + '<table class="an-tb"><thead><tr><th>持有人</th><th>美股 市值／損益</th><th>台股 市值／損益</th><th>基金 現值／損益</th><th>當日損益</th></tr></thead><tbody>' + rows + '</tbody></table>';
}

/* 已出清追蹤：已實現＋賣出後漲跌；不併入持倉合計與獲利統計 */
function renderClosed() {
  const list = (H.closed || []).filter(c => OWNER === 'all' || c.owner === OWNER);
  let box = document.getElementById('ov-closed');
  if (!box) {
    box = document.createElement('div');
    box.id = 'ov-closed';
    box.className = 'sumbox';
    document.getElementById('ov-tw').parentElement.insertAdjacentElement('afterend', box);
  }
  if (!list.length) { box.innerHTML = '<div class="sum-h">📦 已出清追蹤 <span class="sub">' + esc(whoLabel()) + ' 目前沒有已出清的部位</span></div>'; return; }
  const tot = {};
  const rows = list.map(c => {
    const p = (P.stocks[c.id] || {}).p;
    const cur = c.cur === 'TWD' ? 'NT$' : '$';
    const after = p && c.sell_price ? (p / c.sell_price - 1) * 100 : null;
    const diff = p && c.sell_price ? (p - c.sell_price) * c.shares : null;
    const t = tot[cur] = tot[cur] || { realized: 0, diff: 0 };
    t.realized += c.realized || 0; t.diff += diff || 0;
    const verdict = diff == null ? '' : diff > 0 ? '<span class="tag t-a">賣早了</span>' : '<span class="tag t-g">賣得好</span>';
    const code = c.symbol.replace(/\.(TW|TWO)$/, '');
    // 賣出後若還有人持有（包含賣出者自己只賣一部分），標明誰仍持有，避免誤以為整檔都賣了
    const h = (H.us || []).concat(H.tw || []).find(x => x.id === c.id);
    const holders = [...new Set(((h && h.lots) || []).filter(l => l.shares > 0).map(l => l.owner))];
    const ctag = !holders.length ? '全數出清'
      : (holders.includes(c.owner) ? '部分賣出' : esc(c.owner) + '已出清') + '（' + esc(holders.join('、')) + '仍持有）';
    return '<tr><td>👤 ' + esc(c.owner) + '</td><td><a href="javascript:void(0)" data-go="' + esc(c.id) + '"><strong>' + esc(code) + '</strong></a> ' + (c.name && c.name !== code ? esc(c.name) + ' ' : '') + '<span class="tag t-x">' + ctag + '</span></td>'
      + '<td>' + esc(c.sell_date) + '</td><td>' + (+c.shares || 0).toLocaleString('en-US') + '</td><td>' + fmtP(c.avg) + '</td><td>' + fmtP(c.sell_price) + '</td>'
      + '<td class="' + cls(c.realized || 0) + '">' + pm(c.realized || 0, cur) + '</td>'
      + '<td>' + fmtP(p) + '</td>'
      + '<td class="' + cls(after || 0) + '">' + (after == null ? '—' : sgn(after) + after.toFixed(1) + '%') + '</td>'
      + '<td class="' + cls(diff || 0) + '">' + (diff == null ? '—' : pm(diff, cur)) + ' ' + verdict + '</td></tr>';
  }).join('');
  const foot = Object.keys(tot).map(cur => '<tr style="font-weight:700"><td colspan="6">小計（' + (cur === 'NT$' ? 'TWD' : 'USD') + '）</td><td class="' + cls(tot[cur].realized) + '">' + pm(tot[cur].realized, cur)
    + '</td><td></td><td></td><td class="' + cls(tot[cur].diff) + '">' + pm(tot[cur].diff, cur) + '</td></tr>').join('');
  box.innerHTML = '<div class="sum-h">📦 已出清追蹤 <span class="sub">持續追蹤賣出後股價；不併入上方持倉合計，已實現損益見「獲利統計」</span></div>'
    + '<table class="an-tb"><thead><tr><th>持有人</th><th>標的</th><th>賣出日</th><th>賣出股數</th><th>成本均價</th><th>賣出價</th><th>已實現損益</th><th>現價</th><th>賣出後漲跌</th><th>若續抱到今天</th></tr></thead><tbody>'
    + rows + '</tbody><tfoot>' + foot + '</tfoot></table>'
    + '<div class="an-disc">「若續抱到今天」＝（現價 − 賣出價）× 股數；正數代表賣早了少賺，負數代表賣出後下跌、躲過的金額。</div>';
}

/* ── 基金分頁（f1~f5，資料驅動） ── */
// 基金完整名稱與標籤放在 holdings.json（full／ftag，會被加密），網頁程式不寫死任何持倉

function renderFund(f) {
  const box = document.querySelector('.fund-body[data-fund="' + f.id + '"]');
  if (!box) return;
  const ai = ((FUNDAMENTALS._funds || {})[f.id]) || {};
  const meta = { full: f.full, tag: f.ftag, note: ai.note, warn: ai.warn };
  const nav = P.funds[f.id];
  const q = fpos(f);
  const none = q.units <= 0;
  const mv = nav != null && !none ? nav * q.units : null;
  const pnl = mv != null ? mv - q.principal : null;
  const ret = mv != null && q.principal ? pnl / q.principal * 100 : 0;
  const lots = (f.lots || []).map(l => { const v = nav ? nav * l.units : 0; const pl = v - l.principal;
    return '<tr' + (OWNER === l.owner ? ' class="me"' : '') + '><td>👤 ' + esc(l.owner) + '</td><td>' + fmtU(l.units) + '</td><td>USD ' + money(l.principal) + '</td><td>USD ' + money(v) + '</td><td class="' + cls(pl) + '">' + pm(pl, 'USD ') + '</td><td class="' + cls(pl) + '">' + sgn(pl) + (l.principal ? pl / l.principal * 100 : 0).toFixed(2) + '%</td></tr>'; }).join('');
  const dl = md(((P.fund_meta || {})[f.id] || {}).d || P.dates.fund);
  // 頁首漲跌＝和前一個淨值比（不是和成本比）；沒有前一筆淨值就不顯示箭頭
  const pv = (((P.fund_meta || {})[f.id] || {}).prev) || null;
  const dchg = nav != null && pv && pv[1] ? (nav / pv[1] - 1) * 100 : null;
  const warn = meta.warn ? '<div style="background:rgba(251,146,60,.08);border:1px solid rgba(251,146,60,.4);border-radius:4px;padding:8px 12px;margin-bottom:10px;font-size:11px;color:var(--alert)"><strong>⚠️ ' + esc(meta.warn) + '</strong></div>' : '';

  box.innerHTML =
    '<div class="pch"><div class="pch-left">'
    + '<div class="ticker" style="font-size:16px">' + esc(f.name) + '</div>'
    + '<div class="fullname">' + esc(meta.full || '') + '</div>'
    + '<div class="mkt-tag">' + esc(meta.tag || '') + '</div></div>'
    + '<div class="pch-right"><div class="pch-price ' + cls(dchg || 0) + '">USD ' + (nav == null ? '—' : fmtNav(nav)) + (dchg == null ? '' : ' <span style="font-size:13px">' + chgTx(dchg) + '</span>') + '</div>'
    + '<div style="font-size:11px;color:var(--muted);margin-top:3px">' + dl + '淨值 ' + esc(((P.fund_meta || {})[f.id] || {}).src || '') + (((P.fund_meta || {})[f.id] || {}).stale ? ' <span class="tag t-a">資料延遲</span>' : '') + '</div></div></div>'
    + warn
    + '<div class="pnl-grid">'
    + fcard('投資本金', none ? '—' : 'USD ' + money(q.principal), none ? esc(whoLabel()) + ' 未持有' : esc(whoLabel()) + ' 申購本金', 'nv', '')
    + fcard('參考現值', mv == null ? '—' : 'USD ' + money(mv), '最新淨值×' + fmtU(q.units) + '單位', cls(pnl == null ? 0 : pnl), pnl == null ? '' : pnl >= 0 ? 'up-bg' : 'dn-bg')
    + fcard('淨值損益', pnl == null ? '—' : (pnl >= 0 ? '+' : '-') + 'USD ' + money(Math.abs(pnl)), pnl == null ? '' : sgn(pnl) + ret.toFixed(2) + '%' + (f.dist ? '・不含已領配息' : ''), cls(pnl == null ? 0 : pnl), pnl == null ? '' : pnl >= 0 ? 'up-bg' : 'dn-bg')
    + fcard('最新淨值', nav == null ? '—' : 'USD ' + fmtNav(nav), dl + ' ' + esc(((P.fund_meta || {})[f.id] || {}).src || ''), 'nv', '')
    + fcard('庫存單位數', fmtU(q.units), '單位', 'nv', '')
    + '</div>'
    + (lots ? '<div class="lots sumbox"><div class="sum-h">👥 持有人明細</div><table class="an-tb"><thead><tr><th>持有人</th><th>單位數</th><th>本金</th><th>現值</th><th>淨值損益</th><th>報酬率</th></tr></thead><tbody>' + lots + '</tbody></table></div>' : '')
    + '<div class="trig"><strong>🤖 AI 觀點' + (ai.asof ? '（資料日期 ' + esc(ai.asof) + '，每週更新）' : '') + '：</strong><br>'
    + (meta.note ? esc(meta.note) : '尚無最新觀點，agent 會在下次自動更新時上網查證後補上。')
    + ((ai.sources || []).filter(x => x && x.url).length ? '<br><span style="font-size:11px;color:var(--muted)">來源：' + ai.sources.filter(x => x && x.url).slice(0, 3).map(x => '<a href="' + esc(httpsUrl(x.url)) + '" target="_blank" rel="noopener">' + esc(x.title || '來源') + '</a>').join('・') + '</span>' : '')
    + '</div>';

  if (nav != null) {
    window.LIVE[f.id] = {
      close: 'USD ' + fmtNav(nav),
      pnl: pnl == null ? '(未知)' : (pnl >= 0 ? '+' : '-') + 'USD ' + money(Math.abs(pnl)),
      pp: sgn(pnl == null ? 0 : pnl) + ret.toFixed(2) + '%'
    };
  }
}
function fcard(label, val, sub, c, bg) {
  return '<div class="pnl-card ' + bg + '"><div class="pnl-label">' + label + '</div><div class="pnl-val ' + c + '">' + val + '</div><div class="pnl-sub">' + sub + '</div></div>';
}

/* ── 頂部資訊列 ── */
function updateHeader() {
  const basis = document.getElementById('basis');
  if (basis) basis.innerHTML = ['資料基準：美股 ' + (P.dates.us || '—') + '／台股 ' + (P.dates.tw || '—'), '風格：平衡偏積極', '每日自動更新（本機 AI agent）']
    .concat(P.meta && P.meta.updated_at ? ['股價更新 ' + P.meta.updated_at] : []).map(t => '<span class="tm">' + esc(t) + '</span>').join('');
  const dis = document.getElementById('disc');
  if (dis) dis.innerHTML = '⚠️ 本系統為個人投資分析工具，<strong>非投資建議</strong>。所有分析僅供參考，請自行判斷。台股→Yahoo股市 ' + md(P.dates.tw) + '；美股→Yahoo股市 ' + md(P.dates.us) + '（昨收確認）';
  const d = document.getElementById('hd-count');
  if (d) {   // 持股檔數只在解鎖後顯示（公開 index.html 不寫）
    d.textContent = '🇺🇸 美股 ' + (H.us || []).filter(h => !h.cleared).length + '支 · 🇹🇼 台股 ' + (H.tw || []).filter(h => !h.cleared).length + '支 · 💼 基金 ' + (H.funds || []).filter(f => f.units > 0).length + '支 · 護城河 · EPS預測 · 投行目標 · 財報分析';
    // 每一段不拆字，換行只在「·」之間
    d.innerHTML = d.textContent.split(' · ').map(x => '<span style="white-space:nowrap">' + esc(x) + '</span>').join(' · ');
  }
}

/* ── 網路字型：先用手機／電腦內建字型把畫面顯示出來，再下載（中文字型首次約 1.4 MB） ── */
const FONTS = ['Noto+Sans+TC:wght@400;500;700', 'Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600',
  'Noto+Color+Emoji&text=%F0%9F%87%BA%F0%9F%87%B8%F0%9F%87%B9%F0%9F%87%BC'];   // 最後一項：Windows 沒有國旗 emoji，只載入 🇺🇸🇹🇼 用到的字
function loadFonts() {
  if (document.querySelector('link[data-font]')) return;
  FONTS.forEach(f => {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.dataset.font = '1';
    l.href = 'https://fonts.googleapis.com/css2?family=' + f + '&display=swap';
    document.head.appendChild(l);
  });
}

/* ── 啟動 ── */
async function boot() {
  const dtEl = document.getElementById('dt');
  if (dtEl) dtEl.textContent = new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
  try {
    await loadData();
  } catch (e) {
    const w = document.querySelector('.wrap');
    if (w) w.insertAdjacentHTML('afterbegin', '<div style="background:#2a1218;border:1px solid #7f1d2d;border-radius:6px;padding:12px;margin-bottom:12px;color:#fb7185;font-size:12px">⚠️ 資料載入失敗（需透過 http/https 開啟，而非直接雙擊檔案）：' + e + '</div>');
    return;
  }
  (H.us || []).forEach(h => ensurePanel(h, '🇹🇼'));
  (H.tw || []).forEach(h => ensurePanel(h, '💼'));
  (H.funds || []).forEach(ensureFundPanel);
  const q = new URLSearchParams(location.search).get('who');
  const saved = q || localStorage.getItem('owner');
  OWNER = saved && owners().indexOf(saved) >= 0 ? saved : 'all';
  renderOwnerBar();
  renderAll();
  updateHeader();
  requestAnimationFrame(() => setTimeout(loadFonts, 0));   // 第一個畫面畫出來之後
}

function renderAll() {
  (H.us || []).concat(H.tw || [], H.funds || []).forEach(x => DIRTY.add(x.id));   // 打開時才產生（drawPage）
  DIRTY.add('gurus');
  renderOverview();
  renderSummary();
  renderProfit();
  renderSched();
  renderTrades();
  document.querySelectorAll('.ownerbar button').forEach(b => b.classList.toggle('act', b.dataset.o === OWNER));
  if (window.renderComic) window.renderComic(CM);
  if (window.renderGurusOv) { try { window.renderGurusOv(window.GURUS); } catch (e) { console.error('gurus', e); } }
  buildDir();
  const cur = document.querySelector('.panel.act');
  if (cur) drawPage(cur.id.slice(2));
}

/* ── 所有標的索引：個股／基金分頁不放上方導覽列，改放在組合總覽 ──
   全部：列出所有標的；選某個人：只列那個人持有的標的。 */
const DIR_GROUPS = [['us', '美股', 'globe'], ['tw', '台股', 'building'], ['funds', '基金', 'briefcase'], ['closed', '已出清', 'archive']];
function buildDir() {
  const nav = document.querySelector('.nav');
  let box = document.getElementById('ov-dir');
  if (!box) {
    box = document.createElement('div');
    box.id = 'ov-dir';
    box.className = 'sumbox';
    box.innerHTML = '<div class="sum-h">' + ICON('grid') + ' 所有標的 <span class="sub" id="ov-dir-sub"></span></div>'
      + DIR_GROUPS.map(g => '<div class="dir-g" data-g="' + g[0] + '"><span class="dir-l">' + ICON(g[2]) + g[1] + '</span><span class="dir-c"></span></div>').join('');
  }
  const ttl = document.getElementById('ov-comic') || document.getElementById('ov-title');
  if (ttl.nextElementSibling !== box) ttl.insertAdjacentElement('afterend', box);
  const group = {};
  (H.us || []).forEach(h => group[h.id] = h.cleared ? 'closed' : 'us');
  (H.tw || []).forEach(h => group[h.id] = h.cleared ? 'closed' : 'tw');
  (H.funds || []).forEach(f => group[f.id] = 'funds');
  // 把導覽列上的個股／基金連結搬進索引（新加入的股票也會自動搬過來）
  nav.querySelectorAll('a[data-go]').forEach(a => {
    const id = a.dataset.go;
    if (!(id in group)) return;
    a.classList.add('dir-a');
    a.dataset.id = id;
    if (!a.querySelector('.tile')) {
      const all = (H.us || []).concat(H.tw || [], H.funds || []);
      const h = all.find(x => x.id === id) || {};
      const code = a.textContent.trim();
      const g = DIR_GROUPS.find(x => x[0] === group[id]);
      // 基金：名稱本身就是磚塊標題，副標用類型（例如「月配息 · 升息風險」），不放會被截斷的長全名
      const nm = group[id] === 'funds' ? (h.ftag || '') : (h.name && !sameCode(h.name, code) ? h.name : (h.full || ''));
      // 以「·」分段：每段是一個不拆行的小塊，用間距分隔、不印分隔點，換行時不會有點落在行首或行尾
      const segs = String(nm).split(/\s*[·・]\s*/).filter(Boolean);
      const sub = segs.length > 1 ? segs.map(x => '<span>' + esc(x) + '</span>').join('') : esc(nm);
      a.innerHTML = '<span class="tile t-' + group[id] + '">' + ICON(g[2]) + '</span><span class="dt"><b>' + esc(code) + '</b>'
        + (nm ? '<small' + (segs.length > 1 ? ' class="dt-segs"' : '') + '>' + sub + '</small>' : '') + '</span>';
    }
    box.querySelector('.dir-g[data-g="' + group[id] + '"] .dir-c').appendChild(a);
  });
  nav.querySelectorAll('.nav-sep').forEach(sep => {
    if (/🇺🇸|🇹🇼|💼|📅/.test(sep.textContent)) sep.remove();
  });
  // 依目前選的人決定顯示哪些
  const show = id => {
    if (OWNER === 'all') return true;
    const f = (H.funds || []).find(x => x.id === id);
    if (f) return fpos(f).units > 0;
    if (group[id] === 'closed') return (H.closed || []).some(c => c.id === id && c.owner === OWNER);
    const h = (H.us || []).concat(H.tw || []).find(x => x.id === id);
    return !!h && (held(h) || (H.closed || []).some(c => c.id === id && c.owner === OWNER));
  };
  let n = 0;
  box.querySelectorAll('.dir-g').forEach(g => {
    let k = 0;
    g.querySelectorAll('a.dir-a').forEach(a => { const v = show(a.dataset.id); a.style.display = v ? '' : 'none'; if (v) k++; });
    g.style.display = k ? '' : 'none';
    n += k;
  });
  document.getElementById('ov-dir-sub').textContent = whoLabel() + '・' + n + ' 個標的，點代號看個股分析';
  // 每個個股／基金分頁上方加「回組合總覽」
  Object.keys(group).forEach(id => {
    const p = document.getElementById('p-' + id);
    if (p && !p.querySelector('.backov')) {
      p.insertAdjacentHTML('afterbegin', '<a class="backov" href="javascript:void(0)" data-go="ov"><span class="bk-i">' + ICON('back') + '</span>回組合總覽</a>');
    }
  });
}

function setOwner(o) {
  OWNER = o;
  try { localStorage.setItem('owner', o); } catch (e) {}
  const u = new URL(location.href);
  if (o === 'all') u.searchParams.delete('who'); else u.searchParams.set('who', o);
  history.replaceState(null, '', u);
  renderAll();
}

/* 「檢視」持有人切換：只屬於跟持股數字有關的兩頁（組合總覽、獲利統計），放在頁面內最上方；
   其他頁（名師盤後、排程）沒有這個控制項。個股頁沿用在總覽選的人。 */
const OWNER_PAGES = ['ov', 'profit'];
function renderOwnerBar() {
  const cnt = o => (H.us || []).concat(H.tw || []).filter(h => held(h, o)).length + (H.funds || []).filter(f => fpos(f, o).units > 0).length;
  OWNER_PAGES.forEach(pid => {
    const panel = document.getElementById('p-' + pid);
    if (!panel || panel.querySelector('.ownerbar')) return;
    const bar = document.createElement('div');
    bar.className = 'ownerbar';
    bar.innerHTML = '<span class="ob-l">檢視</span>' + ['all'].concat(owners()).map((o, i) =>
      '<button data-o="' + esc(o) + '"><span class="av av' + (i % 4) + '">' + (o === 'all' ? ICON('users') : esc(o.slice(-1))) + '</span>'
      + '<span class="ob-n">' + (o === 'all' ? '全部' : esc(o)) + '</span><small>' + cnt(o) + '</small></button>').join('');
    bar.querySelectorAll('button').forEach(b => b.addEventListener('click', () => setOwner(b.dataset.o)));
    panel.insertAdjacentElement('afterbegin', bar);
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();


/* ═══════════════════════════════════════════════════════════
   AI 每日分析 / 每日總摘要 / 價格走勢（資料來自 agent 預先產生的 JSON）
   ═══════════════════════════════════════════════════════════ */
function esc(x) {
  return String(x == null ? '' : x).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
// EPS 一律至少兩位小數（-0.1 → -0.10），和各季財報表一致
function fe2(v) { return Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 3 }); }
// 價格格式：股價、均價、賣出價、目標價一律兩位小數（4 → 4.00、102 → 102.00），全站一致
function CUR_NAME(c) { return ({ TWD: '台幣', USD: '美元' })[c] || String(c || ''); }   // 回傳純文字，放進 HTML 時由呼叫處 esc
// 基金淨值：至少兩位小數，官方公布到第 4 位的照實顯示
function fmtNav(v) { return typeof v === 'number' && isFinite(v) ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : '—'; }
function fmtU(v) { return typeof v === 'number' && isFinite(v) ? v.toLocaleString('en-US', { maximumFractionDigits: 4 }) : (v == null ? '—' : esc(v)); }   // 單位數、股數：千分位
function sameCode(name, code) { const k = s => String(s || '').toUpperCase().replace(/[^A-Z0-9\u4e00-\u9fff]/g, ''); return k(name) === k(code); }   // 名稱只是代號加符號（例如「XXXX★」）也算只寫代號
function symName(sym, name) {   // 代號＋名稱；名稱只是代號就不重複
  const code = String(sym || '').replace(/\.(TW|TWO)$/, '');
  return '<strong>' + esc(code) + '</strong>' + (name && !sameCode(name, code) ? ' ' + esc(name) : '');
}
function fmtP(v) { return typeof v === 'number' && isFinite(v) ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : (v == null ? '—' : esc(v)); }

function renderAnalysis(id) {
  const etf = (FUNDAMENTALS[id] || {}).kind === 'etf';   // ETF 不放財報與財測
  const out = document.getElementById('o-' + id);
  const a = A.stocks[id];
  if (!out || !a) return;
  const t = a.technical || {}, ac = a.actions || {};
  const sc = (a.scenarios || []).map(s => {
    const c = s.name === '樂觀' ? 'up' : s.name === '悲觀' ? 'dn' : 'nv';
    return '<tr><td><strong class="' + c + '">' + esc(s.name) + '</strong></td><td>' + esc(s.prob) + '%</td><td class="' + c + '">' + fmtP(s.target) + '</td><td class="sc-d">' + esc(s.desc) + '</td></tr>';
  }).join('');
  const news = (a.news || []).filter(n => n && n.title).map(n =>
    '<li>' + (/^\d{4}\/\d{2}\/\d{2}$/.test(n.date || '') ? '<span class="an-nd">' + esc(n.date.slice(5)) + '</span> ' : '') + (n.url ? '<a href="' + esc(httpsUrl(n.url)) + '" target="_blank" rel="noopener">' + esc(n.title) + '</a>' : esc(n.title)) + '</li>').join('');
  const lv = (arr) => (arr || []).map(v => '<span style="white-space:nowrap">' + fmtP(v) + '</span>').join(' / ') || '—';   // 價位不拆行，換行只在價位之間
  out.className = 'ai-out an';
  out.innerHTML =
    '<div id="an-' + esc(id) + '">'
    + '<div class="an-meta">🤖 ' + esc(a.generated_at) + ' 產生 · <span class="nw">依據 ' + esc(a.close_date) + ' 收盤 ' + fmtP(a.close) + '</span>'
    + (a.headline ? ' · <strong>' + esc(a.headline) + '</strong>' : '') + '</div>'
    + '<div class="an-tabs" role="tablist">'
    + '<button class="seg pri" data-sec="all" data-an="1"><span class="seg-i">' + ICON('zap') + '</span>今日分析</button>'
    + '<button class="seg" data-sec="tech" data-an="1"><span class="seg-i">' + ICON('pulse') + '</span>技術信號</button>'
    + '<button class="seg" data-sec="sc" data-an="1"><span class="seg-i">' + ICON('branch') + '</span>三情境</button>'
    + (a.fundamental || a.chips ? '<button class="seg" data-sec="fc" data-an="1"><span class="seg-i">' + ICON('users') + '</span>' + (etf ? '籌碼' : '財報籌碼') + '</button>' : '')
    + '</div>'
    + '<div class="an-sec" data-sec="tech"><div class="an-h">📡 技術信號</div>'
    + '<div class="an-grid">'
    + '<div><b>趨勢</b>' + esc(t.trend) + '</div>'
    + '<div><span class="lv-pair"><b>支撐</b><span class="lv-s">' + lv(t.support) + '</span></span><span class="lv-pair"><b>壓力</b><span class="lv-r">' + lv(t.resistance) + '</span></span></div>'
    + '<div><b>量價</b>' + esc(t.volume_price) + '</div>'
    + '<div><b>短線觀察</b>' + esc(t.watch) + '</div>'
    + '<div><b>風險</b>' + esc(t.risk) + '</div>'
    + '</div></div>'
    + (a.fundamental || a.chips ? '<div class="an-sec" data-sec="fc">' + (etf ? '' : '<div class="an-h">📑 財報與財測</div><div class="an-grid">'
      + [['財報', 'earnings'], ['財測', 'outlook'], ['評價', 'valuation'], ['影響', 'impact']].map(k => '<div><b>' + k[0] + '</b>' + esc((a.fundamental || {})[k[1]] || '—') + '</div>').join('')
      + '</div>') + '<div class="an-h">🐳 籌碼面・' + esc((a.chips || {}).signal || '—') + '</div><div>' + esc((a.chips || {}).summary || '—') + '</div></div>' : '')
    + '<div class="an-sec" data-sec="sc"><div class="an-h">📊 三情境</div>'
    + '<table class="an-tb sc-tb"><thead><tr><th>情境</th><th>機率</th><th>目標價</th><th>條件</th></tr></thead><tbody>' + sc + '</tbody></table>'
    + '<div class="an-note" style="font-size:11px;color:var(--muted);margin:4px 0 8px">' + (etf ? '三情境是 AI 依今日技術面、籌碼與產品結構推估的短中期價位，不是投資建議。' : '三情境是 AI 依今日技術面、籌碼與財報推估的短中期價位' + (hasPT(id) ? '；和下方「投行目標價」（分析師 12 個月目標）來源與期間不同，數字不必相同。' : '，不是投資建議。')) + '</div>'
    + '<div class="an-h">🎯 觀察條件</div>'
    + '<div class="an-grid">'
    + '<div><b>持有</b>' + esc(ac.hold) + '</div><div><b>加碼</b>' + esc(ac.add) + '</div>'
    + '<div><b>減碼</b>' + esc(ac.trim) + '</div><div><b>停損</b><span class="alert">' + esc(ac.stop) + '</span></div>'
    + '</div></div>'
    + (news ? '<div class="an-sec" data-sec="news"><div class="an-h">📰 相關新聞</div><ul class="an-news">' + news + '</ul></div>' : '')
    + '<div class="an-disc">' + esc(a.disclaimer || '僅供個人參考，非投資建議') + '</div>'
    + '</div>';
  const lab = out.closest('.ai-wrap') && out.closest('.ai-wrap').querySelector('.ai-label');
  if (lab) lab.textContent = 'AI 每日分析（agent 自動產生）';
}

function renderSpark(h, panel) {
  const hi = HI[h.id];
  if (!hi || !hi.c || hi.c.length < 2) return;
  const c = hi.c.slice(-60), d = hi.d.slice(-60);
  let box = panel.querySelector('.spark');
  if (!box) {
    box = document.createElement('div');
    box.className = 'spark';
    box.innerHTML = '<div class="ai-label">近 ' + c.length + ' 個交易日收盤走勢</div>';
    const grid = panel.querySelector('.pnl-grid');
    (grid || panel.querySelector('.pch')).insertAdjacentElement('afterend', box);
  }
  // 畫布寬＝實際顯示寬度（1:1 不縮放），字級固定 10px；視窗改變寬度時重畫（見下方 resize）
  const W = Math.max(280, Math.round(box.clientWidth || (panel.clientWidth - 32) || 640)), Ht = 120, pad = 22;
  const av0 = pos(h).avg || c[c.length - 1];
  const lo = Math.min(...c, av0), up = Math.max(...c, av0), rg = (up - lo) || 1;
  const x = i => pad + i * (W - pad * 2) / (c.length - 1);
  const y = v => 8 + (Ht - 24) * (1 - (v - lo) / rg);
  const pts = c.map((v, i) => x(i).toFixed(1) + ',' + y(v).toFixed(1)).join(' ');
  const col = c[c.length - 1] >= c[0] ? '#ff5c7a' : '#2ee59d';  // 紅漲綠跌
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Ht);
  svg.setAttribute('width', W);
  svg.setAttribute('height', Ht);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', h.name + ' 近 ' + c.length + ' 日收盤走勢');
  const mk = (tag, attrs) => { const e = document.createElementNS(ns, tag); Object.keys(attrs).forEach(k => e.setAttribute(k, attrs[k])); svg.appendChild(e); return e; };
  const av = pos(h).avg;
  if (av) mk('line', { x1: pad, x2: W - pad, y1: y(av), y2: y(av), stroke: '#fbbf24', 'stroke-dasharray': '4 3', 'stroke-width': 1 });
  mk('polyline', { points: pts, fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-linejoin': 'round' });
  if (av) {   // 成本標籤放在不被走勢線壓到的位置（右上／右下／左上／左下取重疊最少），並畫在線的上層
    const txt = whoLabel() + '成本 ' + fmtP(av), tw = txt.length * 9 + 8, ya = y(av);
    const cands = [['end', W - pad, ya - 4], ['end', W - pad, ya + 13], ['start', pad, ya - 4], ['start', pad, ya + 13]]
      .filter(([, , ty]) => ty > 10 && ty < Ht - 14);
    const hit = ([a, tx, ty]) => { const x0 = a === 'end' ? tx - tw : tx, x1 = x0 + tw;
      let n = 0; c.forEach((v, i) => { const px = x(i), py = y(v); if (px >= x0 - 4 && px <= x1 + 4 && py >= ty - 13 && py <= ty + 4) n++; });
      for (let i = 1; i < c.length; i++) { const ax = x(i - 1), bx = x(i), ay = y(c[i - 1]), by = y(c[i]);
        if (bx < x0 || ax > x1) continue; if (Math.min(ay, by) <= ty + 4 && Math.max(ay, by) >= ty - 13) n++; }
      return n; };
    const best = (cands.length ? cands : [['end', W - pad, ya - 4]]).map(k => [k, hit(k)]).sort((p, q) => p[1] - q[1])[0][0];
    mk('text', { x: best[1], y: best[2], 'text-anchor': best[0], 'font-size': 10, fill: '#fbbf24', stroke: '#0b1220', 'stroke-width': 3,
      'paint-order': 'stroke', 'stroke-linejoin': 'round' }).textContent = txt;
  }
  mk('text', { x: pad, y: Ht - 4, 'font-size': 10, fill: '#8796b2' }).textContent = md(d[0]);
  mk('text', { x: W - pad, y: Ht - 4, 'font-size': 10, fill: '#8796b2', 'text-anchor': 'end' }).textContent = md(d[d.length - 1]) + ' 收 ' + fmtP(c[c.length - 1]);
  box.querySelectorAll('svg').forEach(x => x.remove());
  box.appendChild(svg);
  box.dataset.w = box.clientWidth;
}
let sparkT;
window.addEventListener('resize', () => { clearTimeout(sparkT); sparkT = setTimeout(() => {
  (H.us || []).concat(H.tw || []).forEach(h => { const p = document.getElementById('p-' + h.id), b = p && p.querySelector('.spark');
    if (b && b.clientWidth && +b.dataset.w !== b.clientWidth) renderSpark(h, p); });
}, 200); });

function renderSummary() {
  const ov = document.getElementById('p-ov');
  if (!ov || !S) return;
  let box = document.getElementById('ov-summary');
  if (!box) {
    box = document.createElement('div');
    box.id = 'ov-summary';
    box.className = 'sumbox';
    document.getElementById('ov-title').insertAdjacentElement('afterend', box);
  }
  const m = (n, p) => (n >= 0 ? '+' : '-') + p + money(Math.abs(n));
  const row = (flag, lab, g, p, d) => '<tr><td>' + flag + ' ' + lab + '</td><td>' + esc(d || '') + '</td><td>' + p + money(g.mv) + '</td>'
    + (g.day_pnl == null ? '<td>—</td>' : '<td class="' + cls(g.day_pnl) + '">' + m(g.day_pnl, p) + '</td>')
    // 報酬率固定放在金額下一行（三列對齊），不會因寬度不同有的擠到第二行、有的沒有
    + '<td class="' + cls(g.pnl) + '"><span style="white-space:nowrap">' + m(g.pnl, p) + '</span><br><small style="white-space:nowrap">' + sgn(g.ret_pct) + g.ret_pct.toFixed(1) + '%</small></td></tr>';
  const G = OWNER === 'all' ? null : (() => {
    const us = (H.us || []).filter(h => held(h)), tw = (H.tw || []).filter(h => held(h));
    const u = totals(us), t = totals(tw), f = fundTotals();
    const g = x => ({ mv: x.mv, pnl: x.pnl, ret_pct: x.ret, day_pnl: x.day });
    return { us: g(u), tw: g(t), funds: Object.assign(g(f), { day_pnl: null }) };
  })();
  const ids = new Set((H.us || []).concat(H.tw || []).filter(h => held(h) && !h.cleared).map(h => h.id));
  const ranked = Array.from(ids).map(id => ({ id, h: (H.us || []).concat(H.tw || []).find(x => x.id === id), pr: P.stocks[id] || {} }))
    .filter(x => x.pr.p && !x.pr.stale).map(x => ({ name: x.h.name, c: x.pr.c || 0 })).sort((a, b) => b.c - a.c);
  const TOP = ranked.slice(0, 3), BOT = ranked.slice().reverse().slice(0, 3);
  const mv = (arr) => (arr || []).map(x => { const d = x.d || ((P.stocks || {})[x.id] || {}).d;   // 台美股收盤日不同，標日期
    return '<span class="nw">' + esc(x.name) + (d ? '<small style="color:var(--muted)">（' + md(d) + '）</small>' : '') + ' <span class="' + cls(x.c) + '">' + sgn(x.c) + x.c.toFixed(2) + '%</span></span>'; }).join('、') || '—';   // 一檔一組不拆行
  const mine = a => OWNER === 'all' || !a.id || ids.has(a.id) || (H.funds || []).some(f => f.id === a.id && fpos(f).units > 0);
  const al = (S.alerts || []).filter(a => a.level !== 'info' && mine(a));
  const below = (S.alerts || []).filter(a => a.level === 'info' && mine(a)).length;
  const st = S.market_status || {};
  // 總摘要的持股事件抓 45 天（排程頁用）；總覽只列 14 天內
  const lim = (d => d.setDate(d.getDate() + 14) && d)(new Date()), ev14 = (S.events || []).filter(e => new Date(String(e.date).replace(/\//g, '-')) <= lim);
  const closed = ['tw', 'us'].filter(k => st[k] && st[k] !== '正常').map(k => (k === 'tw' ? '台股' : '美股') + esc(st[k]));
  box.innerHTML =
    '<div class="sum-h">🧾 每日總摘要' + (OWNER === 'all' ? '' : '（' + esc(OWNER) + '）') + ' <span class="sub">' + esc(S.generated_at) + ' 自動產生</span></div>'
    + '<table class="an-tb"><thead><tr><th>類別</th><th>資料日</th><th>總市值</th><th>當日損益</th><th>累計損益</th></tr></thead><tbody>'
    + row('🇺🇸', '美股 USD', G ? G.us : S.us, '$', S.dates && S.dates.us)
    + row('🇹🇼', '台股 TWD', G ? G.tw : S.tw, 'NT$', S.dates && S.dates.tw)
    + row('💼', '基金 USD', G ? G.funds : Object.assign({ day_pnl: null }, S.funds), '$', S.dates && fundDates(S.dates))
    + '</tbody></table>'
    + (closed.length ? '<div class="sum-l">ℹ️ ' + closed.join('；') + '</div>' : '')
    + '<div class="sum-l">▲ 漲幅前三：' + mv(TOP) + '</div>'
    + '<div class="sum-l">▼ 跌幅前三：' + mv(BOT) + '</div>'
    + (al.length ? '<div class="sum-l"><b>⚠️ 異常提醒</b><ul>' + al.map(a => '<li class="' + (a.level === 'high' ? 'alert' : 'fl') + '">' + esc(a.text) + '</li>').join('') + '</ul></div>' : '')
    + (below ? '<div class="sum-l" style="color:var(--muted)">低於成本：' + below + ' 支（見各分頁）</div>' : '')
    + (ev14.length ? '<div class="sum-l"><b>📅 近 14 天事件</b><ul>' + ev14.map(e => '<li>' + esc(e.date) + ' ' + esc(e.name) + ' ' + esc(e.type) + '</li>').join('') + '</ul></div>' : '')
    + '<div class="an-disc">僅供個人參考，非投資建議</div>';
}


/* ── 新加入的股票：自動建立導覽連結與分頁（舊股票的手寫分頁不動） ── */
function ensurePanel(h, beforeSep) {
  if (document.getElementById('p-' + h.id)) return;
  const nav = document.querySelector('.nav');
  const code = h.symbol.replace(/\.(TW|TWO)$/, '');
  const a = document.createElement('a');
  a.href = 'javascript:void(0)';
  a.dataset.go = h.id;
  a.textContent = h.cur === 'TWD' ? code : h.symbol;
  const sep = Array.from(nav.querySelectorAll('.nav-sep')).find(x => x.textContent.indexOf(beforeSep) >= 0);
  if (sep) nav.insertBefore(a, sep); else nav.appendChild(a);
  const p = document.createElement('div');
  p.id = 'p-' + h.id;
  p.className = 'panel';
  const tag = themeOf(h);
  p.innerHTML =
    '<div class="pch"><div class="pch-left"><div class="ticker">' + esc(h.cur === 'TWD' ? code : h.symbol) + '</div>'
    + '<div class="fullname">' + esc(h.name) + '</div>'
    + '<div class="mkt-tag">' + (h.cur === 'TWD' ? '台股' : '美股') + '</div></div>'
    + '<div class="pch-right"><div class="pch-price">—</div><div style="font-size:11px;color:var(--muted);margin-top:3px">收盤 </div>'
    + '<div style="margin-top:4px"><span class="tag ' + esc(tag.c) + '">' + esc(tag.t) + '</span></div></div></div>'
    + '<div class="pnl-grid">'
    + '<div class="pnl-card"><div class="pnl-label">成本均價</div><div class="pnl-val nv">—</div><div class="pnl-sub"></div></div>'
    + '<div class="pnl-card"><div class="pnl-label">收盤</div><div class="pnl-val">—</div><div class="pnl-sub">Yahoo股市</div></div>'
    + '<div class="pnl-card"><div class="pnl-label">浮動損益</div><div class="pnl-val">—</div><div class="pnl-sub"></div></div>'
    + '</div>'
    + '<div class="ai-wrap"><div class="ai-label">AI 每日分析</div><div class="ai-out idle" id="o-' + esc(h.id) + '">尚無每日分析</div></div>'
    + '<div style="background:var(--card);border:1px solid var(--border);border-radius:5px;padding:14px;margin-bottom:14px"><div style="font-size:11px;font-weight:700;letter-spacing:.07em;color:var(--muted);margin-bottom:10px">🏰 護城河 · EPS預測 · 投行目標 · 財報分析</div><div id="fund-' + esc(h.id) + '" style="font-size:12px;color:var(--muted)">載入中...</div></div>';
  const after = document.getElementById('p-f1') || document.getElementById('p-sched');
  if (after) after.parentNode.insertBefore(p, after); else document.querySelector('.wrap').appendChild(p);
}

function ensureFundPanel(f) {
  if (document.getElementById('p-' + f.id)) return;
  const nav = document.querySelector('.nav');
  const a = document.createElement('a');
  a.href = 'javascript:void(0)';
  a.dataset.go = f.id;
  a.textContent = f.short || f.name;
  const sep = Array.from(nav.querySelectorAll('.nav-sep')).find(x => x.textContent.indexOf('📅') >= 0);
  if (sep) nav.insertBefore(a, sep); else nav.appendChild(a);
  const p = document.createElement('div');
  p.id = 'p-' + f.id;
  p.className = 'panel';
  p.innerHTML = '<div class="fund-body" data-fund="' + esc(f.id) + '"></div>';
  const after = document.getElementById('p-sched');
  if (after) after.parentNode.insertBefore(p, after); else document.querySelector('.wrap').appendChild(p);
}

/* ── 獲利統計分頁：每人已實現（已出清）＋持有中浮動損益 ── */
function profitOf(o) {
  const cl = (H.closed || []).filter(c => o === 'all' || c.owner === o);
  const real = { TWD: 0, USD: 0 }, cnt = { TWD: 0, USD: 0 }, win = { TWD: 0, USD: 0 };
  cl.forEach(c => { real[c.cur] += c.realized || 0; cnt[c.cur]++; if ((c.realized || 0) > 0) win[c.cur]++; });
  const us = (H.us || []).filter(h => held(h, o)), tw = (H.tw || []).filter(h => held(h, o));
  const u = totals(us, o), t = totals(tw, o), f = fundTotals(o);
  return { cl, real, cnt, win, u, t, f, nUs: us.length, nTw: tw.length,
           totTWD: real.TWD + t.pnl, totUSD: real.USD + u.pnl + f.pnl };
}
function renderProfit() {
  const body = document.getElementById('pf-body');
  if (!body) return;
  const me = profitOf(OWNER);
  document.getElementById('pf-who').textContent = whoLabel() + '｜已實現（已出清）＋持有中浮動損益';
  document.getElementById('pf-head').innerHTML =
    '<div class="pch-price ' + cls(me.totTWD) + '">' + pm(me.totTWD, 'NT$') + ' <span style="font-size:13px">台幣總損益</span></div>'
    + '<div class="pch-price ' + cls(me.totUSD) + '" style="font-size:18px">' + pm(me.totUSD, '$') + ' <span style="font-size:12px">美元總損益</span></div>';
  const rate = (w, n) => n ? Math.round(w / n * 100) + '%（' + w + '/' + n + '）' : '—';
  const c = (n, p, show) => show ? '<td class="' + cls(n) + '">' + pm(n, p) + '</td>' : '<td class="muted">—</td>';
  const row = (o, r, bold) => '<tr' + (bold ? ' style="font-weight:700"' : '') + (o === OWNER ? ' class="pf-me"' : '') + '><td>'
    + (o === 'all' ? '合計' : '<a href="javascript:void(0)" data-owner="' + esc(o) + '">👤 ' + esc(o) + '</a>') + '</td>'
    + c(r.real.TWD, 'NT$', r.cnt.TWD) + c(r.t.pnl, 'NT$', r.nTw) + c(r.totTWD, 'NT$', r.cnt.TWD || r.nTw)
    + c(r.real.USD, '$', r.cnt.USD) + c(r.u.pnl + r.f.pnl, '$', r.nUs || r.f.n) + c(r.totUSD, '$', r.cnt.USD || r.nUs || r.f.n)
    + '<td>' + rate(r.win.TWD + r.win.USD, r.cnt.TWD + r.cnt.USD) + '</td></tr>';
  const head = '<thead><tr><th>持有人</th><th>台股 已實現</th><th>台股 持有中</th><th>台幣 總損益</th><th>美股 已實現</th><th>美股＋基金 持有中</th><th>美元 總損益</th><th>出清勝率</th></tr></thead>';
  const table = '<div class="sumbox" id="pf-owners"><div class="sum-h">👥 分人獲利統計 <span class="sub">已實現＝已出清部位的賣出損益；持有中＝目前持股的浮動損益</span></div>'
    + '<table class="an-tb">' + head + '<tbody>' + owners().map(o => row(o, profitOf(o))).join('')
    + '</tbody><tfoot>' + row('all', profitOf('all'), true) + '</tfoot></table></div>';

  const list = me.cl.slice().sort((a, b) => (b.sell_date || '').localeCompare(a.sell_date || ''));
  const detail = !list.length ? '<div class="sumbox" id="pf-detail"><div class="sum-h">📜 已實現明細 <span class="sub">' + esc(whoLabel()) + ' 目前沒有已出清的紀錄</span></div></div>'
    : '<div class="sumbox" id="pf-detail"><div class="sum-h">📜 已實現明細（' + esc(whoLabel()) + '）<span class="sub">共 ' + list.length + ' 筆</span></div>'
    + '<table class="an-tb"><thead><tr><th>賣出日</th><th>持有人</th><th>標的</th><th>股數</th><th>成本均價</th><th>成本</th><th>賣出價</th><th>賣出金額</th><th>獲利</th><th>報酬率</th><th>備註</th></tr></thead><tbody>'
    + list.map(x => {
        const cur = x.cur === 'TWD' ? 'NT$' : '$';
        const cost = x.avg * x.shares, ret = cost ? (x.realized || 0) / cost * 100 : 0;
        return '<tr><td>' + esc(x.sell_date) + '</td><td>👤 ' + esc(x.owner) + '</td><td>' + symName(x.symbol, x.name) + '</td>'
          + '<td>' + (+x.shares || 0).toLocaleString('en-US') + '</td><td>' + fmtP(x.avg) + '</td><td>' + cur + money(cost) + '</td><td>' + fmtP(x.sell_price) + '</td><td>' + cur + money(x.sell_price * x.shares) + '</td>'
          + '<td class="' + cls(x.realized || 0) + '">' + pm(x.realized || 0, cur) + '</td><td class="' + cls(ret) + '">' + sgn(ret) + ret.toFixed(1) + '%</td><td>' + esc(x.note || '') + '</td></tr>';
      }).join('')
    + '</tbody><tfoot>' + ['TWD', 'USD'].filter(k => me.cnt[k]).map(k => '<tr style="font-weight:700"><td colspan="8">小計（' + k + '）</td><td class="' + cls(me.real[k]) + '">' + pm(me.real[k], k === 'TWD' ? 'NT$' : '$') + '</td><td colspan="2"></td></tr>').join('')
    + '</tfoot></table></div>';
  body.innerHTML = table + detail;
}

/* ── 獲利統計分頁：Telegram 回報的交易紀錄 ── */
function renderTrades() {
  const list = (T.trades || []).slice().reverse().filter(r => OWNER === 'all' || (r.owner || '我') === OWNER);
  const panel = document.getElementById('p-profit');
  if (!panel) return;
  if (!list.length) { const b = document.getElementById('tr-log'); if (b) b.remove(); return; }
  let box = document.getElementById('tr-log');
  if (!box) {
    box = document.createElement('div');
    box.id = 'tr-log';
    box.className = 'sumbox';
    panel.appendChild(box);
  }
  const lab = { buy: '買進', sell: '賣出', set: '校正', fund_buy: '申購', fund_sell: '贖回' };
  const sym = c => c === 'TWD' ? 'NT$' : '$';
  let realized = { USD: 0, TWD: 0 };
  list.forEach(r => { if (r.realized != null) realized[r.cur] = (realized[r.cur] || 0) + r.realized; });
  const rows = list.map(r => {
    const qty = r.market === 'fund' ? (fmtU(r.units) + ' 單位') : (r.action === 'set' ? (fmtU(r.after.shares) + ' 股') : (Number(r.shares).toLocaleString('en-US') + ' 股'));
    const px = r.market === 'fund' ? fmtNav(r.nav) : (r.action === 'set' ? '均價 ' + fmtP(r.after.avg) : fmtP(r.price));
    const re = r.realized == null ? '—' : '<span class="' + cls(r.realized) + '">' + (r.realized >= 0 ? '+' : '-') + sym(r.cur) + money(Math.abs(r.realized)) + '</span>';
    const pos = r.market === 'fund' ? (fmtU(r.after.units) + ' 單位') : (r.after.shares ? (+r.after.shares || 0).toLocaleString('en-US') + ' 股 @' + fmtP(r.after.avg) : '已出清');
    return '<tr><td>' + esc(r.date) + '</td><td>👤 ' + esc(r.owner || '我') + '</td><td>' + esc(lab[r.action] || r.action) + '</td><td><strong>' + esc(r.name) + '</strong></td><td>' + esc(qty) + '</td><td>' + esc(px) + '</td><td>' + re + '</td><td>' + esc(pos) + '</td></tr>';
  }).join('');
  box.innerHTML = '<div class="sum-h">📒 交易紀錄（Telegram 回報）<span class="sub">已實現：美元 ' + (realized.USD >= 0 ? '+' : '-') + '$' + money(Math.abs(realized.USD))
    + '｜台幣 ' + (realized.TWD >= 0 ? '+' : '-') + 'NT$' + money(Math.abs(realized.TWD)) + '</span></div>'
    + '<table class="an-tb"><thead><tr><th>日期</th><th>持有人</th><th>動作</th><th>標的</th><th>數量</th><th>價格</th><th>已實現</th><th>交易後持倉</th></tr></thead><tbody>' + rows + '</tbody></table>';
}


// 「A、B、C」清單：每一項是一組，只在項目之間換行
const nwList = s => String(s || '').split('、').filter(Boolean).map((x, i, a) => '<span class="nw">' + esc(x) + (i < a.length - 1 ? '、' : '') + '</span>').join('');

/* ── 排程頁：近期重要事件與資料新鮮度（全部由資料產生） ── */
function renderSched() {
  const tb = document.getElementById('sched-events');
  if (tb) {
    const ev = (S && S.sched) || [];   // 持股財報日與 AI 重要事件已在 summary.sched 合併（同公司同季只留一筆）
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
    const list = ev.filter(e => String(e.date) >= today.slice(0, String(e.date).length)).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const lv = { '最高': 't-r', '高': 't-a', '中': 't-b' };
    tb.innerHTML = list.length ? list.map(e => '<tr><td><strong>' + esc(e.date) + '</strong></td><td>' + esc(e.event) + '</td><td>' + nwList(e.targets) + '</td><td><span class="tag ' + (lv[e.level] || 't-b') + '">' + esc(e.level || '中') + '</span></td></tr>').join('')
      : '<tr><td colspan="4" style="color:var(--muted)">近期沒有查到重要事件</td></tr>';
  }
  const st = document.getElementById('sched-status');
  if (st) {
    const held = (H.us || []).concat(H.tw || []).filter(h => !h.cleared);
    const fd = held.map(h => (FUNDAMENTALS[h.id] || {}).asof).filter(Boolean).sort();
    const miss = held.filter(h => !FUNDAMENTALS[h.id]).map(h => h.name);
    const an = held.filter(h => A.stocks[h.id]).length;
    // 各市場最新一次產生分析的時間（整批或單檔重做都算），和個股頁顯示的時間同一來源
    const lastGen = m => (H[m] || []).map(h => (A.stocks[h.id] || {}).generated_at).filter(Boolean).sort().pop() || ((A.meta || {})[m]) || '—';
    const G = window.GURUS || {}, ev = FUNDAMENTALS._events || {};
    st.innerHTML = [
      '收盤價：<span class="nw">美股 ' + esc(P.dates.us || '—') + '</span>／<span class="nw">台股 ' + esc(P.dates.tw || '—') + '</span>／<span class="nw">基金淨值 ' + esc(fundDates(P.dates) || '—') + '</span>',
      '每日 AI 分析：' + an + '／' + held.length + ' 支（最新 <span class="nw">' + esc(lastGen('us')) + ' 美股</span>、<span class="nw">' + esc(lastGen('tw')) + ' 台股</span>）',
      '基本面（每週 AI 上網查證）：' + (fd.length ? '<span class="nw">最舊 ' + esc(fd[0]) + '</span>、<span class="nw">最新 ' + esc(fd[fd.length - 1]) + '</span>' : '尚未產生')
        + (miss.length ? '；尚缺 ' + esc(miss.join('、')) : ''),
      '重要事件清單：' + (ev.asof ? esc(ev.asof) + ' AI 上網查證' : '尚未產生'),
      '名師盤後：' + (G.date ? esc(G.date) + '（每個交易日 21:30）'
        + (window.guruMissed && window.guruMissed(G) ? '<span class="stale-t">，' + esc(window.guruMissTxt(G)) + '</span>' : '') : '尚未產生'),
    ].map(x => '<div class="sch-l">' + x + '</div>').join('');
  }
}


/* 個股 AI 分析的三個按鈕：直接在頁面上切換顯示（資料是 agent 每天預先產生的，不連到 Claude） */
function anTab(btn) {
  const box = btn.closest('[id^="an-"]');
  const sec = btn.dataset.sec;
  box.querySelectorAll('.an-tabs .seg').forEach(b => b.classList.toggle('pri', b === btn));
  box.querySelectorAll('.an-sec').forEach(d => { d.style.display = sec === 'all' || d.dataset.sec === sec ? '' : 'none'; });
}
