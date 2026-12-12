/* app.js -- data-driven render (holdings.json / prices.json / fundamentals.json) */

function go(id, el) {
  if(el && el.tagName === 'A') { try { el.closest('a') && (el.href='javascript:void(0)'); } catch(e){} }
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('act'));
  document.querySelectorAll('.nav a').forEach(a=>a.classList.remove('act'));
  const p=document.getElementById('p-'+id);
  if(p) p.classList.add('act');
  if(el) el.classList.add('act');
  if(id !== 'ov' && p && !['sched','profit','gurus'].includes(id)) { const o = document.querySelector('.nav a[onclick*="go(\'ov\'"]'); if (o) o.classList.add('act'); }
  window.scrollTo({top:0,behavior:'smooth'});
  return false;
}

function moatSVG(id) {
  const d = FUNDAMENTALS[id]?.moat;
  if (!d) return '';
  const score = d.score;
  const color = d.color || '#38bdf8';
  const levelMap = {1:'無護城河',2:'窄護城河',3:'中等',4:'寬護城河',5:'超寬'};
  const levelBg = {1:'#2a1218',2:'#2a2110',3:'#2a2110',4:'#0f2a20',5:'#12203a'};
  const levelTx = {1:'#fb7185',2:'#fbbf24',3:'#fbbf24',4:'#34d399',5:'#7dd3fc'};

  // 六維度評分
  const dims = ['品牌','切換成本','規模','網路效應','技術/IP','現金流'];
  const pillars = d.pillars;
  const rawVals = [
    pillars.some(p=>/品牌/.test(p)) ? Math.min(5,score+0.5) : Math.max(1,score-1),
    pillars.some(p=>/黏性|鎖定|切換|ERP|壟斷/.test(p)) ? Math.min(5,score+1) : Math.max(1,score-0.5),
    pillars.some(p=>/規模|不可複製|主導/.test(p)) ? Math.min(5,score+0.5) : Math.max(1,score-1),
    pillars.some(p=>/網路|生態|平台/.test(p)) ? Math.min(5,score+0.5) : Math.max(1,score-1.5),
    pillars.some(p=>/技術|壟斷|專利|IP|先進/.test(p)) ? Math.min(5,score+1) : Math.max(1,score-0.5),
    score >= 4 ? Math.min(5,score) : Math.max(1,score-0.5)
  ];

  // SVG 六邊形雷達圖
  const cx = 90, cy = 90, r = 68;
  const n = 6;
  function pt(i, val) {
    const ang = (Math.PI * 2 * i / n) - Math.PI / 2;
    const rv = (val / 5) * r;
    return [cx + rv * Math.cos(ang), cy + rv * Math.sin(ang)];
  }
  // 背景同心六邊形
  let bgHex = '';
  [1,2,3,4,5].forEach(lv => {
    const pts = Array.from({length:n}, (_,i) => pt(i,lv).join(',')).join(' ');
    bgHex += `\u003cpolygon points="${pts}" fill="none" stroke="#22304a" stroke-width="0.8"/>`;
  });
  // 軸線
  let axes = '';
  dims.forEach((_,i) => {
    const [x,y] = pt(i, 5);
    axes += `\u003cline x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#22304a" stroke-width="0.8"/>`;
  });
  // 數據多邊形
  const dataPts = rawVals.map((v,i) => pt(i,v).join(',')).join(' ');
  const hexCol = color;
  // 標籤
  let labels = '';
  dims.forEach((dim,i) => {
    const [x,y] = pt(i, 5.8);
    const anchor = x < cx-5 ? 'end' : x > cx+5 ? 'start' : 'middle';
    labels += `\u003ctext x="${x}" y="${y+4}" text-anchor="${anchor}" font-size="9" fill="#8b9bb4" font-family="system-ui">${dim}\u003c/text>`;
  });
  // 評分點
  let dots = '';
  rawVals.forEach((v,i) => {
    const [x,y] = pt(i,v);
    dots += `\u003ccircle cx="${x}" cy="${y}" r="3" fill="${hexCol}" stroke="#0b1220" stroke-width="1.5"/>`;
  });

  const stars = Array.from({length:5}, (_,i) =>
    `\u003cspan style="color:${i<score?color:'#2b3d5c'};font-size:14px">★\u003c/span>`
  ).join('');

  const pillHtml = d.pillars.map(p =>
    `\u003cspan style="display:inline-block;background:${color}18;color:${color};border-radius:20px;padding:2px 9px;font-size:10px;font-weight:600;margin:2px 2px">${p}\u003c/span>`
  ).join('');
  const negHtml = (d.pillars_neg||[]).map(p =>
    `\u003cspan style="display:inline-block;background:#b92b2715;color:#fb7185;border-radius:20px;padding:2px 9px;font-size:10px;font-weight:600;margin:2px 2px">${p}\u003c/span>`
  ).join('');

  return `\u003cdiv style="background:#0e1626;border:1px solid #1f2d45;border-radius:10px;overflow:hidden;margin-bottom:12px">
    \u003cdiv style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px 0">
      \u003cdiv style="display:flex;align-items:center;gap:10px">
        \u003cspan style="display:inline-block;background:${levelBg[score]};color:${levelTx[score]};border-radius:20px;padding:3px 12px;font-size:11px;font-weight:700">${levelMap[score]}\u003c/span>
        \u003cspan>${stars}\u003c/span>
      \u003c/div>
      \u003cspan style="font-size:10px;color:#6b7a93">${score}/5 分\u003c/span>
    \u003c/div>
    \u003cdiv style="display:flex;gap:0;align-items:flex-start">
      \u003cdiv style="flex-shrink:0;padding:8px 0 8px 10px">
        \u003csvg width="180" height="180" viewBox="0 0 180 180">
          ${bgHex}${axes}
          \u003cpolygon points="${dataPts}" fill="${hexCol}22" stroke="${hexCol}" stroke-width="1.8" stroke-linejoin="round"/>
          ${dots}${labels}
        \u003c/svg>
      \u003c/div>
      \u003cdiv style="flex:1;padding:12px 14px 12px 6px;min-width:0">
        \u003cdiv style="margin-bottom:8px">
          \u003cdiv style="font-size:9px;text-transform:uppercase;letter-spacing:.07em;color:#6b7a93;margin-bottom:4px">護城河支柱\u003c/div>
          \u003cdiv style="line-height:1.8">${pillHtml}\u003c/div>
        \u003c/div>
        ${(d.pillars_neg||[]).length ? `\u003cdiv style="margin-bottom:8px">
          \u003cdiv style="font-size:9px;text-transform:uppercase;letter-spacing:.07em;color:#6b7a93;margin-bottom:4px">風險因素\u003c/div>
          \u003cdiv style="line-height:1.8">${negHtml}\u003c/div>
        \u003c/div>` : ''}
        \u003cdiv style="font-size:11px;color:#8b9bb4;line-height:1.7;border-top:1px solid #22304a;padding-top:8px;margin-top:4px">${d.desc}\u003c/div>
      \u003c/div>
    \u003c/div>
  \u003c/div>`;
}

// ── EPS 折線 + 預測卡 ──
function epsSVG(id) {
  const d = FUNDAMENTALS[id]?.eps;
  if (!d) return '';
  const hist = d.hist;
  const forecast = d.forecast;
  const allVals = [...hist.map(h=>h.v), ...forecast.map(f=>f.v)];
  const minV = Math.min(...allVals);
  const maxV = Math.max(...allVals);
  const range = maxV - minV || 1;

  // 折線圖 SVG
  const W = 340, H = 80, padL = 8, padR = 8, padT = 10, padB = 18;
  const iW = W - padL - padR;
  const iH = H - padT - padB;
  const total = hist.length + forecast.length;
  function xPos(i) { return padL + (i / (total - 1)) * iW; }
  function yPos(v) { return padT + iH - ((v - minV) / range) * iH; }

  // 歷史線
  let histPts = hist.map((h,i) => `${xPos(i)},${yPos(h.v)}`).join(' ');
  // 預測線
  let fcastPts = forecast.map((f,i) => `${xPos(hist.length+i)},${yPos(f.v)}`).join(' ');
  // 連接點（歷史最後 → 預測第一）
  const joinX1 = xPos(hist.length-1);
  const joinY1 = yPos(hist[hist.length-1].v);
  const joinX2 = xPos(hist.length);
  const joinY2 = yPos(forecast[0].v);

  // 零線
  const zeroY = yPos(0);
  const showZero = zeroY > padT && zeroY < padT + iH;

  // X軸標籤
  let xlabels = '';
  hist.forEach((h,i) => {
    xlabels += `\u003ctext x="${xPos(i)}" y="${H-3}" text-anchor="middle" font-size="7.5" fill="#6b7a93">${h.q}\u003c/text>`;
  });
  forecast.forEach((f,i) => {
    xlabels += `\u003ctext x="${xPos(hist.length+i)}" y="${H-3}" text-anchor="middle" font-size="7.5" fill="#38bdf8">${f.y}\u003c/text>`;
  });

  // 點
  let histDots = hist.map((h,i) => {
    const c = h.v>=0?'#34d399':'#fb7185';
    return `\u003ccircle cx="${xPos(i)}" cy="${yPos(h.v)}" r="3.5" fill="${c}" stroke="#0b1220" stroke-width="1.5"/>`;
  }).join('');
  let fcastDots = forecast.map((f,i) => {
    const c = f.v>=0?'#38bdf8':'#fbbf24';
    return `\u003ccircle cx="${xPos(hist.length+i)}" cy="${yPos(f.v)}" r="3.5" fill="${c}" stroke="#0b1220" stroke-width="1.5" stroke-dasharray=""/>`;
  }).join('');

  // 預測卡
  const fcastCards = forecast.map(f => {
    const isPos = f.v >= 0;
    const col = isPos ? '#38bdf8' : '#fbbf24';
    const bg = isPos ? '#12203a' : '#2a2110';
    return `\u003cdiv style="flex:1;background:${bg};border-radius:8px;padding:10px 8px;text-align:center;min-width:0">
      \u003cdiv style="font-size:10px;color:#6b7a93;margin-bottom:4px;font-weight:500">${f.y}\u003c/div>
      \u003cdiv style="font-size:18px;font-weight:700;font-family:monospace;color:${col}">${isPos?'+':''}${f.v}\u003c/div>
      \u003cdiv style="font-size:9px;color:#6b7a93;margin-top:2px">EPS 預測\u003c/div>
    \u003c/div>`;
  }).join('');

  return `\u003cdiv style="background:#0e1626;border:1px solid #1f2d45;border-radius:10px;padding:12px 14px;margin-bottom:12px">
    \u003cdiv style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      \u003cspan style="font-size:11px;font-weight:600;color:#e6edf7">EPS 歷史趨勢\u003c/span>
      \u003cspan style="font-size:9px;color:#6b7a93">— 歷史  ‐ ‐ 預測\u003c/span>
    \u003c/div>
    \u003csvg width="100%" viewBox="0 0 ${W} ${H}" style="display:block;margin:0 auto 10px;overflow:visible;width:100%;max-width:520px;max-height:130px">
      ${showZero ? `\u003cline x1="${padL}" y1="${zeroY}" x2="${W-padR}" y2="${zeroY}" stroke="#22304a" stroke-width="1" stroke-dasharray="3,3"/>` : ''}
      \u003cpolyline points="${histPts}" fill="none" stroke="#34d399" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      \u003cline x1="${joinX1}" y1="${joinY1}" x2="${joinX2}" y2="${joinY2}" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4,3"/>
      \u003cpolyline points="${joinX2},${joinY2} ${fcastPts}" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-linejoin="round" stroke-dasharray="5,3"/>
      ${histDots}${fcastDots}${xlabels}
    \u003c/svg>
    \u003cdiv style="display:flex;gap:6px;">${fcastCards}\u003c/div>
  \u003c/div>`;
}

// ── 投行目標價量尺 ──
function targetsSVG(id) {
  const d = FUNDAMENTALS[id];
  if (!d) return '';
  const targets = d.targets || [];
  const fair = d.fair;
  if (!targets.length && !fair) return '';
  const cp = curOf(id);

  // 找最高最低目標價
  const pts = targets.filter(t=>typeof t.pt==='number').map(t=>t.pt);
  const minPt = Math.min(...pts);
  const maxPt = Math.max(...pts);
  const range = maxPt - minPt || 1;

  function pct(v) { return Math.max(2, Math.min(98, ((v-minPt)/range)*100)); }

  const ratingStyle = r => {
    if (/Strong Buy|Outperform/.test(r)) return {bg:'#0f2a20',tx:'#34d399',dot:'#34d399'};
    if (/Buy/.test(r)) return {bg:'#0f2a20',tx:'#34d399',dot:'#34d399'};
    if (/Hold|Neutral|Equal|Fair/.test(r)) return {bg:'#2a2110',tx:'#fbbf24',dot:'#fbbf24'};
    return {bg:'#2a1218',tx:'#fb7185',dot:'#fb7185'};
  };

  // 量尺 SVG
  const W = 340, H = 28;
  const barY = 12, barH = 6;
  const ticks = targets.filter(t=>typeof t.pt==='number').map(t => {
    const s = ratingStyle(t.rating);
    const x = (pct(t.pt)/100)*(W-20)+10;
    return `\u003ccircle cx="${x}" cy="${barY+barH/2}" r="5" fill="${s.dot}" stroke="#0b1220" stroke-width="2"/>`;
  }).join('');

  const rows = targets.map(t => {
    const s = ratingStyle(t.rating);
    const isCons = t.firm.includes('共識') || t.firm.includes('均值');
    return `\u003cdiv style="display:flex;align-items:center;justify-content:space-between;padding:6px 10px;border-radius:6px;margin-bottom:3px;background:${isCons?'#12203a':'#0e1626'};border:1px solid ${isCons?'#1e3a5f':'#22304a'}">
      \u003cdiv style="display:flex;align-items:center;gap:8px;min-width:0">
        \u003cspan style="width:8px;height:8px;border-radius:50%;background:${s.dot};flex-shrink:0">\u003c/span>
        \u003cspan style="font-size:11px;color:#cbd5e1;font-weight:${isCons?'600':'400'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.firm}\u003c/span>
      \u003c/div>
      \u003cdiv style="display:flex;align-items:center;gap:7px;flex-shrink:0">
        \u003cspan style="font-size:9px;padding:2px 7px;border-radius:20px;font-weight:600;background:${s.bg};color:${s.tx}">${t.rating}\u003c/span>
        \u003cspan style="font-size:13px;font-weight:700;font-family:monospace;color:#e6edf7;min-width:48px;text-align:right">${typeof t.pt==='number'?cp+t.pt:t.pt}\u003c/span>
      \u003c/div>
    \u003c/div>`;
  }).join('');

  return `\u003cdiv style="background:#0e1626;border:1px solid #1f2d45;border-radius:10px;padding:12px 14px;margin-bottom:12px">
    \u003cdiv style="font-size:11px;font-weight:600;color:#e6edf7;margin-bottom:10px">${targets.length ? '投行目標價' : '合理估值'}\u003c/div>
    ${pts.length >= 2 ? `\u003cdiv style="margin-bottom:10px">
      \u003csvg width="100%" viewBox="0 0 ${W} ${H}" style="display:block;overflow:visible;width:100%;max-width:520px;margin:0 auto;max-height:44px">
        \u003crect x="10" y="${barY}" width="${W-20}" height="${barH}" rx="3" fill="#1f2d45"/>
        \u003ctext x="10" y="${H}" text-anchor="start" font-size="8" fill="#6b7a93">${cp+minPt}\u003c/text>
        \u003ctext x="${W-10}" y="${H}" text-anchor="end" font-size="8" fill="#6b7a93">${cp+maxPt}\u003c/text>
        ${ticks}
      \u003c/svg>
    \u003c/div>` : ''}
    ${rows}
    \u003cdiv style="margin-top:8px;padding:8px 12px;background:#12203a;border-radius:8px;border-left:3px solid #7dd3fc">
      \u003cspan style="font-size:9px;font-weight:700;color:#7dd3fc;text-transform:uppercase;letter-spacing:.06em">合理/預估區間\u003c/span>
      \u003cdiv style="font-size:11px;color:#e6edf7;margin-top:3px;line-height:1.5">${fair}\u003c/div>
    \u003c/div>
  \u003c/div>`;
}

// ── 財報四格卡 ──
function earningsSVG(id) {
  const d = FUNDAMENTALS[id]?.earnings;
  if (!d) return '';
  const etf = FUNDAMENTALS[id].kind === 'etf';
  const items = etf ? [
    {icon:'💰',label:'基金規模',val:d.rev,accent:'#38bdf8'},
    {icon:'📊',label:'配息／殖利率',val:d.eps,accent:'#34d399'},
    {icon:'📐',label:'內扣費用率',val:d.margin,accent:'#a78bfa'},
    {icon:'🔭',label:'追蹤指數與成分股',val:d.guide,accent:'#fbbf24'},
  ] : [
    {icon:'💰',label:'最新營收',val:d.rev,accent:'#38bdf8'},
    {icon:'📊',label:'每股盈餘',val:d.eps,accent:'#34d399'},
    {icon:'📐',label:'毛利率',val:d.margin,accent:'#a78bfa'},
    {icon:'🔭',label:'公司展望',val:d.guide,accent:'#fbbf24'},
  ];
  const cards = items.map(item => `
    \u003cdiv style="background:#0e1626;border:1px solid #1f2d45;border-radius:8px;padding:10px 12px">
      \u003cdiv style="display:flex;align-items:center;gap:6px;margin-bottom:5px">
        \u003cspan style="font-size:13px">${item.icon}\u003c/span>
        \u003cspan style="font-size:9px;text-transform:uppercase;letter-spacing:.07em;color:#6b7a93;font-weight:600">${item.label}\u003c/span>
      \u003c/div>
      \u003cdiv style="font-size:11.5px;font-weight:600;color:#e6edf7;line-height:1.5">${item.val}\u003c/div>
    \u003c/div>`).join('');
  return `\u003cdiv style="margin-bottom:12px">
    \u003cdiv style="font-size:11px;font-weight:600;color:#e6edf7;margin-bottom:8px">${etf ? 'ETF 概況' : '最新財報'}\u003c/div>
    \u003cdiv style="display:grid;grid-template-columns:1fr 1fr;gap:7px">${cards}\u003c/div>
  \u003c/div>`;
}

// ── 基本面渲染主入口 ──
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
    card.firstElementChild.textContent = etf ? '🏰 產品競爭力' : '🏰 護城河 · EPS 預測與趨勢 · 投行目標價';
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
    {label: etf ? '🏰 產品競爭力' : '🏰 護城河', fn: moatSVG},
    {label:'📈 EPS 預測與趨勢',fn:epsSVG},
    {label: etf ? '🎯 合理估值' : '🎯 投行目標價 & 合理估值',fn:targetsSVG},
  ];   // 財報在「財報分析」卡、ETF 概況在「產品結構」卡（chips.js）
  const age = daysSince(fd.asof);
  const src = (fd.sources || []).filter(s => s && s.url).slice(0, 4)
    .map(s => '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title || '來源') + '</a>').join('・');
  const head = '<div class="fd-meta' + (age > 14 ? ' old' : '') + '">🤖 資料日期 ' + esc(fd.asof || '—')
    + (!fd.asof ? '（舊資料，日期不明，等待 AI 更新）' : age > 14 ? '（已超過 ' + age + ' 天，等待更新）' : '') + '・AI 上網查證整理，每週更新'
    + (fd.profile ? '<br>' + esc(fd.profile) : '') + (src ? '<br>來源：' + src : '') + '</div>';

  container.innerHTML = head + sections.map(s => {
    const html = s.fn(id);
    if (!html) return '';
    return `\u003cdiv style="margin-bottom:4px">
      \u003cdiv style="font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.09em;color:#6b7a93;margin-bottom:6px;display:flex;align-items:center;gap:6px">
        ${s.label}
        \u003cspan style="flex:1;height:1px;background:#1f2d45">\u003c/span>
      \u003c/div>
      ${html}
    \u003c/div>`;
  }).join('');
}

// 頁面初始化時渲染所有基本面數據

async function callClaude(pid, sym, type) {
  // 取得個股資料
  const fd = FUNDAMENTALS[pid] || {};
  const panel = document.getElementById('p-' + pid);
  const live = (window.LIVE || {})[pid] || {};
  const closeEl = document.getElementById('cl-' + pid);
  const pnlEl = document.getElementById('pnl-' + pid);
  const ppEl = document.getElementById('pp-' + pid);
  const close = live.close || (closeEl ? closeEl.textContent.trim() : '(未知)');
  const pnl = live.pnl || (pnlEl ? pnlEl.textContent.trim() : '(未知)');
  const pp = live.pp || (ppEl ? ppEl.textContent.trim() : '(未知)');

  // 組合個股基本資訊
  const moat = fd.moat || {};
  const eps = fd.eps || {};
  const targets = fd.targets || [];
  const earnings = fd.earnings || {};

  // 取護城河資訊
  const moatDesc = moat.desc || '無資料';
  const moatLevel = moat.level || '未評';
  const pillars = (moat.pillars || []).join('、');
  const pillarsNeg = (moat.pillars_neg || []).join('、');

  // 取 EPS
  const epsHist = (eps.hist || []).map(e => e.q + ': ' + e.v).join('、');
  const epsForecast = (eps.forecast || []).map(e => e.y + ': ' + e.v).join('、');

  // 取投行目標
  const targetStr = targets.map(t => t.firm + ' ' + t.rating + ' PT:$' + t.pt).join('、');

  // 取最新財報
  const earningsStr = earnings.rev ? ('營收:' + earnings.rev + ' EPS:' + earnings.eps + ' 毛利率:' + earnings.margin + ' 指引:' + earnings.guide) : '無財報資料';

  // 組合 prompt
  let prompt = '';
  const base = '你是專業股票分析師，繁體中文回覆。\n\n' +
    '【' + sym + ' 個股資料】\n' +
    '最新收盤：' + close + '\n' +
    '浮動損益：' + pnl + '（' + pp + '）\n' +
    '護城河：' + moatLevel + '（' + pillars + '）弱點：' + pillarsNeg + '\n' +
    '護城河描述：' + moatDesc + '\n' +
    'EPS歷史：' + epsHist + '\n' +
    'EPS預測：' + epsForecast + '\n' +
    '投行目標：' + targetStr + '\n' +
    '最新財報：' + earningsStr + '\n\n';

  if (type === '技術信號') {
    prompt = base + '請針對 ' + sym + ' 進行技術面分析，包含：\n' +
      '1. 目前技術信號（趨勢、支撐壓力、動能指標）\n' +
      '2. 短線（1-2週）操作建議\n' +
      '3. 關鍵價位（支撐/壓力）\n' +
      '4. 風險提示\n請用條列式回覆，簡潔有力。';
  } else if (type === '三情境') {
    prompt = base + '請針對 ' + sym + ' 分析三種情境：\n' +
      '1. 樂觀情境（機率與目標價）\n' +
      '2. 基本情境（機率與目標價）\n' +
      '3. 悲觀情境（機率與目標價）\n' +
      '4. 我的持倉建議（持有/加碼/減碼/停損）\n請用條列式回覆，包含具體價位。';
  } else {
    prompt = base + '請針對 ' + sym + ' 進行全面分析，包含技術面、基本面與操作建議。';
  }

  // 顯示 loading 狀態
  const note = aiNote(pid, '正在開啟 Claude.ai 深入追問…');

  // 開啟 Claude.ai 新分頁（使用 URL 傳遞 prompt）
  const encoded = encodeURIComponent(prompt);
  const url = 'https://claude.ai/new?q=' + encoded;
  window.open(url, '_blank');

  // 更新狀態
  setTimeout(() => { if (note) note.textContent = '已在新分頁開啟 Claude.ai（深入追問用；每日分析已顯示在上方）'; }, 1500);
}
function aiNote(pid, text) {
  const out = document.getElementById('o-' + pid);
  if (!out) return null;
  const row = out.closest('.ai-wrap') && out.closest('.ai-wrap').nextElementSibling;
  let n = document.getElementById('note-' + pid);
  if (!n) {
    n = document.createElement('div');
    n.id = 'note-' + pid;
    n.style.cssText = 'font-size:11px;color:var(--muted);margin:-8px 0 12px';
    (row || out).insertAdjacentElement('afterend', n);
  }
  n.textContent = text;
  return n;
}


/* ═══════════════════════════════════════════════════════════
   資料驅動渲染層（資料與畫面分離）
   holdings.json（持倉）+ prices.json（股價/淨值）→ 前端計算損益
   ═══════════════════════════════════════════════════════════ */

let H = {}, P = {}, F = {}, A = { stocks: {} }, S = null, HI = {}, T = { trades: [] }, CM = null;
window.LIVE = {};

function money(n) { return Math.round(n).toLocaleString('en-US'); }
function md(d) { if (!d) return ''; const s = String(d).split('/'); return s.length >= 3 ? (+s[1]) + '/' + (+s[2]) : d; }
function sgn(n) { return n >= 0 ? '+' : ''; }
function cls(n) { return n >= 0 ? 'up' : 'dn'; }

/* ── 加密資料：公開網站只放 data.enc.json（AES-GCM，金鑰由密碼經 PBKDF2 推導），輸入密碼後在瀏覽器內解密 ── */
const KEY_STORE = 'pt-key';
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const unb64 = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf)));
let DEC = null;   // 解密後的 {檔名: 內容}；本機開發（沒有 data.enc.json）時為 null，直接讀明文檔
async function openEnc(enc, key) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(enc.iv) }, key, b64(enc.ct));
  return JSON.parse(new TextDecoder().decode(pt));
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
  const r = await fetch('data.enc.json?v=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) return null;
  const enc = await r.json();
  if (!window.crypto || !crypto.subtle) throw new Error('瀏覽器不支援加密功能，請用最新版 Chrome／Safari／Edge 開啟');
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
  window.H = H; window.P = P; window.FUNDAMENTALS = F; window.LIVE = {};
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
      pcp.innerHTML = cs + price + ' <span style="font-size:13px">' + (c >= 0 ? '▲' : '▼') + sgn(c) + Math.abs(c).toFixed(2) + '%</span>'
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
      val.textContent = none ? '—' : cs + avg;
      if (sub) sub.textContent = none ? noneTx : (whoLabel() + ' ' + shares.toLocaleString('en-US') + ' 股 | 成本' + cs + money(cost));
    } else if (label.indexOf('收盤') >= 0 && price != null) {
      lab.textContent = dl + '收盤';
      val.textContent = cs + price;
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
      close: '$' + price,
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
    return '<tr' + me + '><td>👤 ' + esc(l.owner) + '</td><td>' + l.shares.toLocaleString('en-US') + '</td><td>' + l.avg + '</td><td>' + cur + money(l.avg * l.shares)
      + '</td><td>' + cur + money((p || 0) * l.shares) + '</td><td class="' + cls(pnl) + '">' + pm(pnl, cur) + '</td><td class="' + cls(pnl) + '">' + sgn(ret) + ret.toFixed(1) + '%</td></tr>';
  }).join('');
  const crow = closed.map(c => '<tr class="closedrow"><td>👤 ' + esc(c.owner) + ' <span class="tag t-x">已出清</span></td><td>' + c.shares.toLocaleString('en-US') + '</td><td>' + c.avg
    + '</td><td colspan="2">' + esc(c.sell_date) + ' 賣出 @' + c.sell_price + '</td><td class="' + cls(c.realized || 0) + '">已實現 ' + pm(c.realized || 0, cur) + '</td><td></td></tr>').join('');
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
  return '<tr><td><a class="golink" href="javascript:void(0)" onclick="return go(\'' + h.id + '\', null)"><strong>' + h.name + '</strong>' + ICON('arrow', 'gl-i') + '</a>' + staleTag(h) + ownerTags(h) + '</td>'
    + '<td>' + shares.toLocaleString('en-US') + '</td>'
    + '<td>$' + avg + '</td>'
    + '<td>$' + money(cost) + '</td>'
    + '<td class="' + cls(c) + '">$' + (price == null ? '—' : price) + '</td>'
    + '<td class="' + cls(pnl) + '">$' + money(mv) + '</td>'
    + '<td class="' + cls(pnl) + '">' + (pnl >= 0 ? '+' : '-') + '$' + money(Math.abs(pnl)) + '</td>'
    + '<td class="' + cls(pnl) + '">' + sgn(pnl) + ret.toFixed(1) + '%</td>'
    + '<td><span class="tag ' + h.tag.c + '">' + h.tag.t + '</span></td></tr>';
}
function twRow(h) {
  const { price, c, cost, mv, pnl, ret, shares, avg } = calc(h);
  const code = h.symbol.replace(/\.(TW|TWO)$/, '');
  return '<tr><td><a class="golink" href="javascript:void(0)" onclick="return go(\'' + h.id + '\', null)"><strong>' + code + '</strong>' + ICON('arrow', 'gl-i') + '</a>' + staleTag(h) + ownerTags(h) + '</td>'
    + '<td>' + h.name + '</td>'
    + '<td>' + shares.toLocaleString('en-US') + '</td>'
    + '<td>$' + avg + '</td>'
    + '<td class="' + cls(c) + '">$' + (price == null ? '—' : price) + '</td>'
    + '<td class="' + cls(c) + '">' + (c >= 0 ? '+' : '-') + Math.abs(c).toFixed(2) + '%</td>'
    + '<td>' + money(cost) + '</td>'
    + '<td class="' + cls(pnl) + '">' + money(mv) + '</td>'
    + '<td class="' + cls(pnl) + '">' + (pnl >= 0 ? '+' : '-') + money(Math.abs(pnl)) + '</td>'
    + '<td class="' + cls(pnl) + '">' + sgn(pnl) + ret.toFixed(1) + '%</td>'
    + '<td><span class="tag ' + h.tag.c + '">' + h.tag.t + '</span></td></tr>';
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
  document.getElementById('ov-us').innerHTML = !us.length ? '<div class="empty">' + whoLabel() + ' 沒有美股持倉</div>' :
    '<table><thead><tr><th>代號</th><th>股數</th><th>成本均價</th><th>成本總額</th><th>' + md(P.dates.us) + '收盤</th><th>參考市值</th><th>浮動損益</th><th>報酬率</th><th>主題</th></tr></thead><tbody>'
    + us.map(usRow).join('')
    + '</tbody><tfoot>' + (() => { const t = totals(us); return '<tr style="font-weight:700;background:#131d2f"><td colspan="3">美股合計（' + us.length + '支）</td><td>$' + money(t.cost) + '</td><td></td><td class="' + cls(t.pnl) + '">$' + money(t.mv) + '</td><td class="' + cls(t.pnl) + '">' + (t.pnl >= 0 ? '+' : '-') + '$' + money(Math.abs(t.pnl)) + '</td><td class="' + cls(t.pnl) + '">' + sgn(t.pnl) + t.ret.toFixed(1) + '%</td><td></td></tr>'; })()
    + '</tfoot></table>';

  document.getElementById('ov-tw').innerHTML = !tw.length ? '<div class="empty">' + whoLabel() + ' 沒有台股持倉</div>' :
    '<table><thead><tr><th>代號</th><th>名稱</th><th>股數</th><th>成本均價</th><th>' + md(P.dates.tw) + '收盤</th><th>漲跌幅</th><th>成本總額</th><th>參考市值</th><th>浮動損益</th><th>報酬率</th><th>主題</th></tr></thead><tbody>'
    + tw.map(twRow).join('')
    + '</tbody><tfoot>' + (() => { const t = totals(tw); return '<tr style="font-weight:700;background:#131d2f"><td colspan="4">台股合計（' + tw.length + '支）</td><td colspan="2"></td><td>' + money(t.cost) + '</td><td class="' + cls(t.pnl) + '">' + money(t.mv) + '</td><td class="' + cls(t.pnl) + '">' + (t.pnl >= 0 ? '+' : '-') + money(Math.abs(t.pnl)) + '</td><td class="' + cls(t.pnl) + '">' + sgn(t.pnl) + t.ret.toFixed(1) + '%</td></tr>'; })()
    + '</tfoot></table>';

  const ut = totals(us), tt = totals(tw), ft = fundTotals();
  document.getElementById('ov-totals').innerHTML =
    tile('美股成本合計', '$' + money(ut.cost), (us.length) + '支個股 · USD', 'nv') +
    tile('美股' + md(P.dates.us) + '參考市值', '$' + money(ut.mv), 'yahoo 收盤確認', cls(ut.pnl)) +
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
    return '<tr><td><a href="javascript:void(0)" onclick="setOwner(\'' + esc(o) + '\')">👤 ' + esc(o) + '</a></td>'
      + cell(u, '$', us.length) + cell(t, 'NT$', tw.length) + cell(f, '$', f.n)
      + '<td>' + [dayU, dayT].filter(Boolean).join('<br>') + '</td></tr>';
  }).join('');
  box.innerHTML = '<div class="sum-h">👥 分人小計 <span>點名字只看那個人</span></div>'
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
  if (!list.length) { box.innerHTML = '<div class="sum-h">📦 已出清追蹤 <span>' + whoLabel() + ' 目前沒有已出清的部位</span></div>'; return; }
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
    return '<tr><td>👤 ' + esc(c.owner) + '</td><td><a href="javascript:void(0)" onclick="go(\'' + c.id + '\', null)"><strong>' + esc(code) + '</strong></a> ' + esc(c.name) + ' <span class="tag t-x">已出清</span></td>'
      + '<td>' + esc(c.sell_date) + '</td><td>' + c.shares.toLocaleString('en-US') + '</td><td>' + c.avg + '</td><td>' + c.sell_price + '</td>'
      + '<td class="' + cls(c.realized || 0) + '">' + pm(c.realized || 0, cur) + '</td>'
      + '<td>' + (p == null ? '—' : p) + '</td>'
      + '<td class="' + cls(after || 0) + '">' + (after == null ? '—' : sgn(after) + after.toFixed(1) + '%') + '</td>'
      + '<td class="' + cls(diff || 0) + '">' + (diff == null ? '—' : pm(diff, cur)) + ' ' + verdict + '</td></tr>';
  }).join('');
  const foot = Object.keys(tot).map(cur => '<tr style="font-weight:700"><td colspan="6">小計（' + (cur === 'NT$' ? 'TWD' : 'USD') + '）</td><td class="' + cls(tot[cur].realized) + '">' + pm(tot[cur].realized, cur)
    + '</td><td></td><td></td><td class="' + cls(tot[cur].diff) + '">' + pm(tot[cur].diff, cur) + '</td></tr>').join('');
  box.innerHTML = '<div class="sum-h">📦 已出清追蹤 <span>持續追蹤賣出後股價；不併入上方持倉合計，已實現損益見「獲利統計」</span></div>'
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
  if (ai.full) meta.full = ai.full;
  if (ai.tag) meta.tag = ai.tag;
  const nav = P.funds[f.id];
  const q = fpos(f);
  const none = q.units <= 0;
  const mv = nav != null && !none ? nav * q.units : null;
  const pnl = mv != null ? mv - q.principal : null;
  const ret = mv != null && q.principal ? pnl / q.principal * 100 : 0;
  const lots = (f.lots || []).map(l => { const v = nav ? nav * l.units : 0; const pl = v - l.principal;
    return '<tr' + (OWNER === l.owner ? ' class="me"' : '') + '><td>👤 ' + esc(l.owner) + '</td><td>' + l.units + '</td><td>USD ' + money(l.principal) + '</td><td>USD ' + money(v) + '</td><td class="' + cls(pl) + '">' + pm(pl, 'USD ') + '</td><td class="' + cls(pl) + '">' + sgn(pl) + (l.principal ? pl / l.principal * 100 : 0).toFixed(2) + '%</td></tr>'; }).join('');
  const dl = md(((P.fund_meta || {})[f.id] || {}).d || P.dates.fund);
  const warn = meta.warn ? '<div style="background:rgba(251,146,60,.08);border:1px solid rgba(251,146,60,.4);border-radius:4px;padding:8px 12px;margin-bottom:10px;font-size:11px;color:var(--alert)"><strong>⚠️ ' + esc(meta.warn) + '</strong></div>' : '';

  box.innerHTML =
    '<div class="pch"><div class="pch-left">'
    + '<div class="ticker" style="font-size:16px">' + f.name + '</div>'
    + '<div class="fullname">' + (meta.full || '') + '</div>'
    + '<div class="mkt-tag">' + (meta.tag || '') + '</div></div>'
    + '<div class="pch-right"><div class="pch-price ' + cls(pnl == null ? 0 : pnl) + '">USD ' + (nav == null ? '—' : nav) + ' <span style="font-size:13px">' + ((pnl == null ? 0 : pnl) >= 0 ? '▲' : '▼') + '</span></div>'
    + '<div style="font-size:11px;color:var(--muted);margin-top:3px">' + dl + '淨值 ' + esc(((P.fund_meta || {})[f.id] || {}).src || '') + (((P.fund_meta || {})[f.id] || {}).stale ? ' <span class="tag t-a">資料延遲</span>' : '') + '</div></div></div>'
    + warn
    + '<div class="pnl-grid">'
    + fcard('投資本金', none ? '—' : 'USD ' + money(q.principal), none ? whoLabel() + ' 未持有' : whoLabel() + ' 申購本金', 'nv', '')
    + fcard('參考現值', mv == null ? '—' : 'USD ' + money(mv), '最新淨值×' + q.units + '單位', cls(pnl == null ? 0 : pnl), pnl == null ? '' : pnl >= 0 ? 'up-bg' : 'dn-bg')
    + fcard(f.pnlLabel, pnl == null ? '—' : (pnl >= 0 ? '+' : '-') + 'USD ' + money(Math.abs(pnl)), pnl == null ? '' : sgn(pnl) + ret.toFixed(2) + '%', cls(pnl == null ? 0 : pnl), pnl == null ? '' : pnl >= 0 ? 'up-bg' : 'dn-bg')
    + fcard('最新淨值', nav == null ? '—' : 'USD ' + nav, dl + ' ' + esc(((P.fund_meta || {})[f.id] || {}).src || ''), 'nv', '')
    + fcard('庫存單位數', String(q.units), '單位', 'nv', '')
    + '</div>'
    + (lots ? '<div class="lots sumbox"><div class="sum-h">👥 持有人明細</div><table class="an-tb"><thead><tr><th>持有人</th><th>單位數</th><th>本金</th><th>現值</th><th>損益</th><th>報酬率</th></tr></thead><tbody>' + lots + '</tbody></table></div>' : '')
    + '<div class="trig"><strong>🤖 AI 觀點' + (ai.asof ? '（資料日期 ' + esc(ai.asof) + '，每週更新）' : '') + '：</strong><br>'
    + (meta.note ? esc(meta.note) : '尚無最新觀點，agent 會在下次自動更新時上網查證後補上。')
    + ((ai.sources || []).filter(x => x && x.url).length ? '<br><span style="font-size:11px;color:var(--muted)">來源：' + ai.sources.filter(x => x && x.url).slice(0, 3).map(x => '<a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.title || '來源') + '</a>').join('・') + '</span>' : '')
    + '</div>';

  if (nav != null) {
    window.LIVE[f.id] = {
      close: 'USD ' + nav,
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
  if (basis) basis.textContent = '資料基準：' + (P.dates.us || '—') + '（美股）/ ' + (P.dates.tw || '—') + '（台股）｜ 風格：平衡偏積極 ｜ 每日自動更新（本機 AI agent）' + (P.meta && P.meta.updated_at ? ' ｜ 最後更新 ' + P.meta.updated_at : '');
  const dis = document.getElementById('disc');
  if (dis) dis.innerHTML = '⚠️ 本系統為個人投資分析工具，<strong>非投資建議</strong>。所有分析僅供參考，請自行判斷。台股→Yahoo股市 ' + md(P.dates.tw) + '；美股→Yahoo股市 ' + md(P.dates.us) + '（昨收確認）';
  document.querySelectorAll('.topbar div').forEach(d => {
    if (d.children.length === 0 && /美股\s*\d+\s*支/.test(d.textContent)) {
      d.textContent = '🇺🇸 美股 ' + (H.us || []).filter(h => !h.cleared).length + '支 · 🇹🇼 台股 ' + (H.tw || []).filter(h => !h.cleared).length + '支 · 💼 基金 ' + (H.funds || []).filter(f => f.units > 0).length + '支 · 護城河 · EPS預測 · 投行目標 · 財報分析';
    }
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
  (H.us || []).concat(H.tw || []).forEach(h => { renderFundamentals(h.id); if (window.renderChips) { try { window.renderChips(h, window.CHIPS); } catch (e) { console.error('chips', h.id, e); } } });
  const q = new URLSearchParams(location.search).get('who');
  const saved = q || localStorage.getItem('owner');
  OWNER = saved && owners().indexOf(saved) >= 0 ? saved : 'all';
  renderOwnerBar();
  renderAll();
  updateHeader();
}

function renderAll() {
  (H.us || []).concat(H.tw || []).forEach(hydrateStock);
  (H.funds || []).forEach(renderFund);
  renderOverview();
  renderSummary();
  renderProfit();
  renderSched();
  renderTrades();
  document.querySelectorAll('.ownerbar button').forEach(b => b.classList.toggle('act', b.dataset.o === OWNER));
  if (window.renderComic) window.renderComic(CM);
  if (window.renderGurus) { try { window.renderGurus(window.GURUS); } catch (e) { console.error('gurus', e); } }
  buildDir();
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
    box.innerHTML = '<div class="sum-h">' + ICON('grid') + ' 所有標的 <span id="ov-dir-sub"></span></div>'
      + DIR_GROUPS.map(g => '<div class="dir-g" data-g="' + g[0] + '"><span class="dir-l">' + ICON(g[2]) + g[1] + '</span><span class="dir-c"></span></div>').join('');
  }
  const ttl = document.getElementById('ov-comic') || document.getElementById('ov-title');
  if (ttl.nextElementSibling !== box) ttl.insertAdjacentElement('afterend', box);
  const group = {};
  (H.us || []).forEach(h => group[h.id] = h.cleared ? 'closed' : 'us');
  (H.tw || []).forEach(h => group[h.id] = h.cleared ? 'closed' : 'tw');
  (H.funds || []).forEach(f => group[f.id] = 'funds');
  // 把導覽列上的個股／基金連結搬進索引（新加入的股票也會自動搬過來）
  nav.querySelectorAll('a[onclick]').forEach(a => {
    const id = (a.getAttribute('onclick').match(/go\('([^']+)'/) || [])[1];
    if (!(id in group)) return;
    a.classList.add('dir-a');
    a.dataset.id = id;
    if (!a.querySelector('.tile')) {
      const all = (H.us || []).concat(H.tw || [], H.funds || []);
      const h = all.find(x => x.id === id) || {};
      const code = a.textContent.trim();
      const g = DIR_GROUPS.find(x => x[0] === group[id]);
      const nm = h.name && h.name !== code ? h.name : (h.full || '');
      a.innerHTML = '<span class="tile t-' + group[id] + '">' + ICON(g[2]) + '</span><span class="dt"><b>' + esc(code) + '</b>'
        + (nm ? '<small>' + esc(nm) + '</small>' : '') + '</span>';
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
      p.insertAdjacentHTML('afterbegin', '<a class="backov" href="javascript:void(0)" onclick="return go(\'ov\', document.querySelector(\'.nav a\'))"><span class="bk-i">' + ICON('back') + '</span>回組合總覽</a>');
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
function fmtP(v) { return typeof v === 'number' ? v.toLocaleString('en-US', { maximumFractionDigits: 2 }) : esc(v); }

function renderAnalysis(id) {
  const etf = (FUNDAMENTALS[id] || {}).kind === 'etf';   // ETF 不放財報與財測
  const out = document.getElementById('o-' + id);
  const a = A.stocks[id];
  if (!out || !a) return;
  const t = a.technical || {}, ac = a.actions || {};
  const sc = (a.scenarios || []).map(s => {
    const c = s.name === '樂觀' ? 'up' : s.name === '悲觀' ? 'dn' : 'nv';
    return '<tr><td><strong class="' + c + '">' + esc(s.name) + '</strong></td><td>' + esc(s.prob) + '%</td><td class="' + c + '">' + fmtP(s.target) + '</td><td>' + esc(s.desc) + '</td></tr>';
  }).join('');
  const news = (a.news || []).filter(n => n && n.title).map(n =>
    '<li>' + (n.url ? '<a href="' + esc(n.url) + '" target="_blank" rel="noopener">' + esc(n.title) + '</a>' : esc(n.title)) + '</li>').join('');
  const lv = (arr) => (arr || []).map(fmtP).join(' / ') || '—';
  out.className = 'ai-out an';
  out.innerHTML =
    '<div id="an-' + esc(id) + '">'
    + '<div class="an-meta">🤖 ' + esc(a.generated_at) + ' 產生 · 依據 ' + esc(a.close_date) + ' 收盤 ' + fmtP(a.close)
    + (a.headline ? ' · <strong>' + esc(a.headline) + '</strong>' : '') + '</div>'
    + '<div class="an-tabs" role="tablist">'
    + '<button class="seg pri" data-sec="all" onclick="anTab(this)"><span class="seg-i">' + ICON('zap') + '</span>今日分析</button>'
    + '<button class="seg" data-sec="tech" onclick="anTab(this)"><span class="seg-i">' + ICON('pulse') + '</span>技術信號</button>'
    + '<button class="seg" data-sec="sc" onclick="anTab(this)"><span class="seg-i">' + ICON('branch') + '</span>三情境</button>'
    + (a.fundamental || a.chips ? '<button class="seg" data-sec="fc" onclick="anTab(this)"><span class="seg-i">' + ICON('users') + '</span>' + (etf ? '籌碼' : '財報籌碼') + '</button>' : '')
    + '</div>'
    + '<div class="an-sec" data-sec="tech"><div class="an-h">📡 技術信號</div>'
    + '<div class="an-grid">'
    + '<div><b>趨勢</b>' + esc(t.trend) + '</div>'
    + '<div><b>支撐</b><span class="lv-s">' + lv(t.support) + '</span>　<b>壓力</b><span class="lv-r">' + lv(t.resistance) + '</span></div>'
    + '<div><b>量價</b>' + esc(t.volume_price) + '</div>'
    + '<div><b>短線觀察</b>' + esc(t.watch) + '</div>'
    + '<div><b>風險</b>' + esc(t.risk) + '</div>'
    + '</div></div>'
    + (a.fundamental || a.chips ? '<div class="an-sec" data-sec="fc">' + (etf ? '' : '<div class="an-h">📑 財報與財測</div><div class="an-grid">'
      + [['財報', 'earnings'], ['財測', 'outlook'], ['評價', 'valuation'], ['影響', 'impact']].map(k => '<div><b>' + k[0] + '</b>' + esc((a.fundamental || {})[k[1]] || '—') + '</div>').join('')
      + '</div>') + '<div class="an-h">🐳 籌碼面・' + esc((a.chips || {}).signal || '—') + '</div><div>' + esc((a.chips || {}).summary || '—') + '</div></div>' : '')
    + '<div class="an-sec" data-sec="sc"><div class="an-h">📊 三情境</div>'
    + '<table class="an-tb"><thead><tr><th>情境</th><th>機率</th><th>目標價</th><th>條件</th></tr></thead><tbody>' + sc + '</tbody></table>'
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
  const W = 640, Ht = 120, pad = 22;
  const av0 = pos(h).avg || c[c.length - 1];
  const lo = Math.min(...c, av0), up = Math.max(...c, av0), rg = (up - lo) || 1;
  const x = i => pad + i * (W - pad * 2) / (c.length - 1);
  const y = v => 8 + (Ht - 24) * (1 - (v - lo) / rg);
  const pts = c.map((v, i) => x(i).toFixed(1) + ',' + y(v).toFixed(1)).join(' ');
  const col = c[c.length - 1] >= c[0] ? '#ff5c7a' : '#2ee59d';  // 紅漲綠跌
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Ht);
  svg.setAttribute('width', '100%');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', h.name + ' 近 ' + c.length + ' 日收盤走勢');
  const mk = (tag, attrs) => { const e = document.createElementNS(ns, tag); Object.keys(attrs).forEach(k => e.setAttribute(k, attrs[k])); svg.appendChild(e); return e; };
  const av = pos(h).avg;
  if (av) {
    mk('line', { x1: pad, x2: W - pad, y1: y(av), y2: y(av), stroke: '#fbbf24', 'stroke-dasharray': '4 3', 'stroke-width': 1 });
    mk('text', { x: W - pad, y: y(av) - 3, 'text-anchor': 'end', 'font-size': 10, fill: '#fbbf24' }).textContent = whoLabel() + '成本 ' + av;
  }
  mk('polyline', { points: pts, fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-linejoin': 'round' });
  mk('text', { x: pad, y: Ht - 4, 'font-size': 10, fill: '#6b7a93' }).textContent = md(d[0]);
  mk('text', { x: W - pad, y: Ht - 4, 'font-size': 10, fill: '#6b7a93', 'text-anchor': 'end' }).textContent = md(d[d.length - 1]) + ' 收 ' + c[c.length - 1];
  let box = panel.querySelector('.spark');
  if (!box) {
    box = document.createElement('div');
    box.className = 'spark';
    box.innerHTML = '<div class="ai-label">近 ' + c.length + ' 個交易日收盤走勢</div>';
    const grid = panel.querySelector('.pnl-grid');
    (grid || panel.querySelector('.pch')).insertAdjacentElement('afterend', box);
  }
  box.querySelectorAll('svg').forEach(x => x.remove());
  box.appendChild(svg);
}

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
    + '<td class="' + cls(g.pnl) + '">' + m(g.pnl, p) + ' (' + sgn(g.ret_pct) + g.ret_pct.toFixed(1) + '%)</td></tr>';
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
  const mv = (arr) => (arr || []).map(x => esc(x.name) + ' <span class="' + cls(x.c) + '">' + sgn(x.c) + x.c.toFixed(2) + '%</span>').join('、') || '—';
  const mine = a => OWNER === 'all' || !a.id || ids.has(a.id) || (H.funds || []).some(f => f.id === a.id && fpos(f).units > 0);
  const al = (S.alerts || []).filter(a => a.level !== 'info' && mine(a));
  const below = (S.alerts || []).filter(a => a.level === 'info' && mine(a)).length;
  const st = S.market_status || {};
  const closed = ['tw', 'us'].filter(k => st[k] && st[k] !== '正常').map(k => (k === 'tw' ? '台股' : '美股') + esc(st[k]));
  box.innerHTML =
    '<div class="sum-h">🧾 每日總摘要' + (OWNER === 'all' ? '' : '（' + esc(OWNER) + '）') + ' <span>' + esc(S.generated_at) + ' 自動產生</span></div>'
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
    + ((S.events || []).length ? '<div class="sum-l"><b>📅 近 14 天事件</b><ul>' + S.events.map(e => '<li>' + esc(e.date) + ' ' + esc(e.name) + ' ' + esc(e.type) + '</li>').join('') + '</ul></div>' : '')
    + '<div class="an-disc">僅供個人參考，非投資建議</div>';
}


/* ── 新加入的股票：自動建立導覽連結與分頁（舊股票的手寫分頁不動） ── */
function ensurePanel(h, beforeSep) {
  if (document.getElementById('p-' + h.id)) return;
  const nav = document.querySelector('.nav');
  const code = h.symbol.replace(/\.(TW|TWO)$/, '');
  const a = document.createElement('a');
  a.href = 'javascript:void(0)';
  a.setAttribute('onclick', "return go('" + h.id + "',this)");
  a.textContent = h.cur === 'TWD' ? code : h.symbol;
  const sep = Array.from(nav.querySelectorAll('.nav-sep')).find(x => x.textContent.indexOf(beforeSep) >= 0);
  if (sep) nav.insertBefore(a, sep); else nav.appendChild(a);
  const p = document.createElement('div');
  p.id = 'p-' + h.id;
  p.className = 'panel';
  const tag = h.tag || { t: '新增', c: 't-x' };
  p.innerHTML =
    '<div class="pch"><div class="pch-left"><div class="ticker">' + esc(h.cur === 'TWD' ? code : h.symbol) + '</div>'
    + '<div class="fullname">' + esc(h.name) + '</div>'
    + '<div class="mkt-tag">' + (h.cur === 'TWD' ? '台股' : '美股') + '</div></div>'
    + '<div class="pch-right"><div class="pch-price">—</div><div style="font-size:11px;color:var(--muted);margin-top:3px">收盤 </div>'
    + '<div style="margin-top:4px"><span class="tag ' + esc(tag.c) + '">' + esc(tag.t) + '</span></div></div></div>'
    + '<div class="pnl-grid">'
    + '<div class="pnl-card"><div class="pnl-label">成本均價</div><div class="pnl-val nv">—</div><div class="pnl-sub"></div></div>'
    + '<div class="pnl-card"><div class="pnl-label">收盤</div><div class="pnl-val">—</div><div class="pnl-sub">yfinance</div></div>'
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
  a.setAttribute('onclick', "return go('" + f.id + "',this)");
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
    + (o === 'all' ? '合計' : '<a href="javascript:void(0)" onclick="setOwner(\'' + esc(o) + '\')">👤 ' + esc(o) + '</a>') + '</td>'
    + c(r.real.TWD, 'NT$', r.cnt.TWD) + c(r.t.pnl, 'NT$', r.nTw) + c(r.totTWD, 'NT$', r.cnt.TWD || r.nTw)
    + c(r.real.USD, '$', r.cnt.USD) + c(r.u.pnl + r.f.pnl, '$', r.nUs || r.f.n) + c(r.totUSD, '$', r.cnt.USD || r.nUs || r.f.n)
    + '<td>' + rate(r.win.TWD + r.win.USD, r.cnt.TWD + r.cnt.USD) + '</td></tr>';
  const head = '<thead><tr><th>持有人</th><th>台股 已實現</th><th>台股 持有中</th><th>台幣 總損益</th><th>美股 已實現</th><th>美股＋基金 持有中</th><th>美元 總損益</th><th>出清勝率</th></tr></thead>';
  const table = '<div class="sumbox" id="pf-owners"><div class="sum-h">👥 分人獲利統計 <span>已實現＝已出清部位的賣出損益；持有中＝目前持股的浮動損益</span></div>'
    + '<table class="an-tb">' + head + '<tbody>' + owners().map(o => row(o, profitOf(o))).join('')
    + '</tbody><tfoot>' + row('all', profitOf('all'), true) + '</tfoot></table></div>';

  const list = me.cl.slice().sort((a, b) => (b.sell_date || '').localeCompare(a.sell_date || ''));
  const detail = !list.length ? '<div class="sumbox" id="pf-detail"><div class="sum-h">📜 已實現明細 <span>' + whoLabel() + ' 目前沒有已出清的紀錄</span></div></div>'
    : '<div class="sumbox" id="pf-detail"><div class="sum-h">📜 已實現明細（' + whoLabel() + '）<span>共 ' + list.length + ' 筆</span></div>'
    + '<table class="an-tb"><thead><tr><th>賣出日</th><th>持有人</th><th>標的</th><th>股數</th><th>成本均價</th><th>成本</th><th>賣出價</th><th>賣出金額</th><th>獲利</th><th>報酬率</th><th>備注</th></tr></thead><tbody>'
    + list.map(x => {
        const cur = x.cur === 'TWD' ? 'NT$' : '$';
        const cost = x.avg * x.shares, ret = cost ? (x.realized || 0) / cost * 100 : 0;
        return '<tr><td>' + esc(x.sell_date) + '</td><td>👤 ' + esc(x.owner) + '</td><td><strong>' + esc(x.symbol.replace(/\.(TW|TWO)$/, '')) + '</strong> ' + esc(x.name) + '</td>'
          + '<td>' + x.shares.toLocaleString('en-US') + '</td><td>' + x.avg + '</td><td>' + cur + money(cost) + '</td><td>' + x.sell_price + '</td><td>' + cur + money(x.sell_price * x.shares) + '</td>'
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
    const qty = r.market === 'fund' ? (r.units + ' 單位') : (r.action === 'set' ? (r.after.shares + ' 股') : (Number(r.shares).toLocaleString('en-US') + ' 股'));
    const px = r.market === 'fund' ? (r.nav || '—') : (r.action === 'set' ? '均價 ' + r.after.avg : r.price);
    const re = r.realized == null ? '' : '<span class="' + cls(r.realized) + '">' + (r.realized >= 0 ? '+' : '-') + sym(r.cur) + money(Math.abs(r.realized)) + '</span>';
    const pos = r.market === 'fund' ? (r.after.units + ' 單位') : (r.after.shares ? r.after.shares.toLocaleString('en-US') + ' 股 @' + r.after.avg : '已出清');
    return '<tr><td>' + esc(r.date) + '</td><td>👤 ' + esc(r.owner || '我') + '</td><td>' + esc(lab[r.action] || r.action) + '</td><td><strong>' + esc(r.name) + '</strong></td><td>' + esc(qty) + '</td><td>' + esc(px) + '</td><td>' + re + '</td><td>' + esc(pos) + '</td></tr>';
  }).join('');
  box.innerHTML = '<div class="sum-h">📒 交易紀錄（Telegram 回報）<span>已實現：美元 ' + (realized.USD >= 0 ? '+' : '-') + '$' + money(Math.abs(realized.USD))
    + '｜台幣 ' + (realized.TWD >= 0 ? '+' : '-') + 'NT$' + money(Math.abs(realized.TWD)) + '</span></div>'
    + '<table class="an-tb"><thead><tr><th>日期</th><th>持有人</th><th>動作</th><th>標的</th><th>數量</th><th>價格</th><th>已實現</th><th>交易後持倉</th></tr></thead><tbody>' + rows + '</tbody></table>';
}


/* ── 排程頁：近期重要事件與資料新鮮度（全部由資料產生） ── */
function renderSched() {
  const tb = document.getElementById('sched-events');
  if (tb) {
    const ev = [];
    ((S && S.events) || []).forEach(e => ev.push({ date: e.date, event: e.name + ' ' + e.type, targets: e.name, level: '高' }));
    (((FUNDAMENTALS._events || {}).items) || []).forEach(e => ev.push(e));
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
    const list = ev.filter(e => String(e.date) >= today.slice(0, String(e.date).length)).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const lv = { '最高': 't-r', '高': 't-a', '中': 't-b' };
    tb.innerHTML = list.length ? list.map(e => '<tr><td><strong>' + esc(e.date) + '</strong></td><td>' + esc(e.event) + '</td><td>' + esc(e.targets || '') + '</td><td><span class="tag ' + (lv[e.level] || 't-b') + '">' + esc(e.level || '中') + '</span></td></tr>').join('')
      : '<tr><td colspan="4" style="color:var(--muted)">近期沒有查到重要事件</td></tr>';
  }
  const st = document.getElementById('sched-status');
  if (st) {
    const held = (H.us || []).concat(H.tw || []).filter(h => !h.cleared);
    const fd = held.map(h => (FUNDAMENTALS[h.id] || {}).asof).filter(Boolean).sort();
    const miss = held.filter(h => !FUNDAMENTALS[h.id]).map(h => h.name);
    const an = held.filter(h => A.stocks[h.id]).length;
    st.innerHTML =
      '• 收盤價：美股 ' + esc(P.dates.us || '—') + '／台股 ' + esc(P.dates.tw || '—') + '／基金淨值 ' + esc(fundDates(P.dates) || '—') + '<br>'
      + '• 每日 AI 分析：' + an + '／' + held.length + ' 支（' + esc(((A.meta || {}).us) || '—') + ' 美股、' + esc(((A.meta || {}).tw) || '—') + ' 台股）<br>'
      + '• 基本面（每週 AI 上網查證）：' + (fd.length ? '最舊 ' + esc(fd[0]) + '、最新 ' + esc(fd[fd.length - 1]) : '尚未產生')
      + (miss.length ? '；尚缺 ' + esc(miss.join('、')) : '') + '<br>'
      + '• 重要事件清單：' + ((FUNDAMENTALS._events || {}).asof ? esc(FUNDAMENTALS._events.asof) + ' AI 上網查證' : '尚未產生');
  }
}


/* 個股 AI 分析的三個按鈕：直接在頁面上切換顯示（資料是 agent 每天預先產生的，不連到 Claude） */
function anTab(btn) {
  const box = btn.closest('[id^="an-"]');
  const sec = btn.dataset.sec;
  box.querySelectorAll('.an-tabs .seg').forEach(b => b.classList.toggle('pri', b === btn));
  box.querySelectorAll('.an-sec').forEach(d => { d.style.display = sec === 'all' || d.dataset.sec === sec ? '' : 'none'; });
}
