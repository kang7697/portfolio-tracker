/* gurus.js -- 名師盤後分頁（資料：gurus.json，由 agent/gurus.py 每天 21:30 產生）
   只寫老師本人說法，不打分數；人物圖為 Q 版示意。 */
(function () {
  const CSS = `
#p-gurus,#ov-gurus{--gu-up:var(--up,#ff5c7a);--gu-dn:var(--dn,#2ee59d);--gu-mid:var(--gold,#fbbf24)}
#p-gurus .gu-h1{font-size:20px;font-weight:800;margin:2px 0 2px}#p-gurus .gu-h1 .nw{white-space:nowrap}
#p-gurus .gu-sub{color:var(--muted);font-size:12.5px}
#p-gurus .gu-h2{font-size:16px;font-weight:700;margin:26px 0 12px;display:flex;align-items:center;gap:10px}
#p-gurus .gu-h2::before{content:"";width:4px;height:17px;border-radius:2px;background:linear-gradient(var(--cyan),var(--violet))}
#p-gurus .gu-box{background:var(--card);border:1px solid var(--border);border-radius:18px;padding:16px;box-shadow:0 20px 50px -20px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.04)}
#p-gurus .mono{font-family:"JetBrains Mono","Noto Sans TC",ui-monospace,monospace}
.gu-hero{display:grid;grid-template-columns:1.1fr 1fr;gap:14px;margin-top:14px}
.gu-idx{display:flex;flex-direction:column;justify-content:center}
.gu-idx .v{font-size:42px;font-weight:700;letter-spacing:-.02em;line-height:1.2}
.gu-idx .chg{font-size:19px;font-weight:600}
.gu-kv{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:10px;font-size:13px;color:var(--muted)}
.gu-kv b{color:var(--ink);font-weight:600}
.gu-up{color:var(--gu-up)!important}.gu-dn{color:var(--gu-dn)!important}.gu-mid{color:var(--gu-mid)!important}
.gu-pg{display:grid;grid-template-columns:auto repeat(3,minmax(0,1fr));gap:8px;align-items:stretch;font-size:13.5px}
.gu-pg .h{font-weight:700;display:flex;align-items:center;gap:6px}
.gu-pg .rl{color:var(--muted);font-size:12px;align-self:center;white-space:nowrap}
.gu-dot{width:10px;height:10px;border-radius:50%;flex:none}
.gu-pc{padding:10px;border-radius:12px;border:1px solid var(--border);background:rgba(255,255,255,.03)}
.gu-pc b{display:block;font-size:14px;text-wrap:balance}.gu-pc small{color:var(--muted);display:block;text-wrap:balance}
.gu-pc.bull{border-color:rgba(255,92,122,.4)}.gu-pc.bull b{color:var(--gu-up)}
.gu-pc.bear{border-color:rgba(46,229,157,.4)}.gu-pc.bear b{color:var(--gu-dn)}
.gu-pc.mid{border-color:rgba(251,191,36,.4)}.gu-pc.mid b{color:var(--gu-mid)}
.gu-pc.none b{color:var(--muted)}
.gu-stage{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;align-items:start}   /* 每人內容長短不同：卡片依內容高度，不拉成等高留大塊空白 */
.gu-card{position:relative;border-radius:20px}
.gu-card .face{background:var(--card);border:1px solid var(--border);border-radius:20px;padding:18px;position:relative;overflow:hidden}
.gu-card .face::after{content:"";position:absolute;inset:0;background:radial-gradient(400px 200px at var(--mx,50%) var(--my,0%),rgba(255,255,255,.07),transparent 60%);pointer-events:none}
.gu-stg{position:relative;margin:-18px -18px 0;height:232px;border-radius:20px 20px 0 0;overflow:hidden;background:radial-gradient(60% 55% at 50% 42%,color-mix(in srgb,var(--c) 26%,transparent),transparent 72%),linear-gradient(180deg,#121c33 0%,#0e1626 72%,transparent 100%)}
.gu-ped{position:absolute;left:50%;bottom:40px;width:220px;height:60px;translate:-50% 0;border-radius:50%;z-index:1;background:radial-gradient(closest-side,color-mix(in srgb,var(--c) 45%,transparent),transparent);filter:blur(3px)}
.gu-fig{position:absolute;left:50%;bottom:-6px;width:168px;height:225px;translate:-50% 0;z-index:2}
.gu-fig img{width:100%;height:100%;object-fit:contain;display:block;-webkit-mask:linear-gradient(90deg,transparent,#000 24%,#000 76%,transparent),linear-gradient(180deg,transparent,#000 12%,#000 68%,transparent 96%);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent,#000 24%,#000 76%,transparent),linear-gradient(180deg,transparent,#000 12%,#000 68%,transparent 96%);mask-composite:intersect}   /* 手機由人物圖自己淡出下緣，不用整塊舞台遮罩 */
.gu-play{position:absolute;right:10px;top:10px;z-index:4;display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;padding:7px 14px;border-radius:999px;color:#fff!important;text-decoration:none!important;overflow:hidden;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 85%,#fff 15%),color-mix(in srgb,var(--c) 70%,#000 30%));box-shadow:0 4px 0 color-mix(in srgb,var(--c) 45%,#000 55%),0 8px 18px -4px color-mix(in srgb,var(--c) 70%,transparent),inset 0 1px 0 rgba(255,255,255,.45);text-shadow:0 1px 1px rgba(0,0,0,.35);transition:transform .15s,box-shadow .15s}
.gu-play:hover{transform:translateY(-2px) scale(1.04)}
.gu-play:active{transform:translateY(3px);box-shadow:0 1px 0 color-mix(in srgb,var(--c) 45%,#000 55%)}
.gu-who{display:flex;align-items:center;gap:10px;margin-top:12px}
.gu-name{font-size:18px;font-weight:700}
.gu-kind{font-size:11px;color:var(--muted);border:1px solid var(--border);border-radius:6px;padding:1px 6px}
.gu-kind.intra{color:var(--gu-mid);border-color:rgba(251,191,36,.45)}
.gu-st{font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;margin-left:auto;white-space:nowrap}
.gu-st.bull{background:rgba(255,92,122,.15);color:var(--gu-up);border:1px solid rgba(255,92,122,.35)}
.gu-st.bear{background:rgba(46,229,157,.12);color:var(--gu-dn);border:1px solid rgba(46,229,157,.35)}
.gu-st.mid,.gu-st.none{background:rgba(251,191,36,.12);color:var(--gu-mid);border:1px solid rgba(251,191,36,.35)}
.gu-quote{margin:14px 0 10px;font-size:15px;font-weight:600;border-left:3px solid var(--cyan);padding-left:10px}
.gu-sect{font-size:12px;color:var(--muted);margin:10px 0 4px;letter-spacing:.04em}
.gu-lv{display:flex;flex-wrap:wrap;gap:6px}
.gu-chip{font-size:12px;padding:3px 9px;border-radius:8px;background:rgba(255,255,255,.05);border:1px solid var(--border)}
.gu-chip.s{border-color:rgba(46,229,157,.35);color:var(--gu-dn)}
.gu-chip.r{border-color:rgba(255,92,122,.35);color:var(--gu-up)}
.gu-chip.h{border-color:rgba(34,211,238,.5);color:var(--cyan);box-shadow:0 0 12px -4px var(--cyan)}
ul.gu-pts{margin:4px 0 0;padding-left:18px;font-size:13.5px;color:#cdd7e6}
ul.gu-pts li{margin:3px 0}
.gu-note{font-size:11.5px;color:var(--gu-mid);margin-top:6px}
.gu-src{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.gu-src a{display:inline-flex;align-items:center;gap:4px;padding:6px 12px;border-radius:10px;font-size:12.5px;color:var(--ink)!important;text-decoration:none!important;background:linear-gradient(180deg,rgba(167,139,250,.22),rgba(167,139,250,.08));border:1px solid rgba(167,139,250,.35);box-shadow:0 3px 0 rgba(76,58,140,.7),inset 0 1px 0 rgba(255,255,255,.12);transition:transform .15s,box-shadow .15s,background .2s}
.gu-src a:hover{transform:translateY(-2px);background:linear-gradient(180deg,rgba(167,139,250,.4),rgba(167,139,250,.15));box-shadow:0 5px 0 rgba(76,58,140,.8),0 10px 20px -6px rgba(167,139,250,.6)}
.gu-src a:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(76,58,140,.7)}
.gu-src a .ar{display:inline-block;transition:transform .2s}
.gu-src a:hover .ar{transform:translate(2px,-2px)}
.gu-empty{color:var(--muted);font-size:13px;margin-top:14px}
#p-gurus table.gu-mx{width:100%;border-collapse:separate;border-spacing:0;font-size:13.5px}
#p-gurus .gu-mx th,#p-gurus .gu-mx td{padding:10px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top;background:none}
#p-gurus .gu-mx th{color:var(--muted);font-weight:500;font-size:12px}
.gu-mx td.k{color:var(--muted);white-space:nowrap}
.gu-vd{font-weight:700;white-space:nowrap}.gu-agree{color:var(--cyan)}.gu-split{color:var(--gu-mid)}
.gu-m{display:none}
.gu-hold{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.gu-hc{background:rgba(255,255,255,.03);border:1px solid var(--border);border-radius:14px;padding:12px 14px;transition:transform .3s,border-color .3s}
.gu-hc:hover{transform:translateY(-3px);border-color:rgba(34,211,238,.45)}
.gu-hc .t{font-weight:700;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 8px}
.gu-hc .t small{color:var(--muted);font-weight:400}
.gu-hc p{margin:6px 0 0;font-size:13px;color:#cdd7e6}
.gu-pill{font-size:11px;padding:1px 7px;border-radius:6px;margin-right:4px}
.gu-pill.bull{background:rgba(255,92,122,.15);color:var(--gu-up)}.gu-pill.bear{background:rgba(46,229,157,.12);color:var(--gu-dn)}.gu-pill.mid{background:rgba(251,191,36,.12);color:var(--gu-mid)}
.gu-how{font-size:11px;color:var(--muted);white-space:nowrap}.gu-rn{font-size:11px;color:var(--muted);line-height:1.5;margin-top:2px}
.gu-foot{margin-top:24px;font-size:12px;color:var(--muted);border-top:1px solid var(--border);padding-top:12px}
#ov-gurus{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13.5px;padding:11px 14px;margin-bottom:14px;border-radius:14px;cursor:pointer;background:linear-gradient(90deg,rgba(34,211,238,.08),rgba(167,139,250,.08));border:1px solid var(--border2);box-shadow:0 4px 0 rgba(14,40,70,.8);transition:transform .15s,box-shadow .15s}
#ov-gurus:hover{transform:translateY(-2px);box-shadow:0 6px 0 rgba(14,40,70,.8),0 12px 24px -8px rgba(34,211,238,.45)}
#ov-gurus:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(14,40,70,.8)}
#ov-gurus .ovg-p{display:inline-block;margin-right:16px}#ov-gurus .ovg-p:last-child{margin-right:0}#ov-gurus .ovg-stale{white-space:nowrap;font-size:12px;color:#fbbf24;flex-basis:100%;order:0}#ov-gurus b{order:0}   /* 人和人之間用間距分開，不用符號：立場文字裡也有頓號，換行時符號會留在行尾 */
#p-gurus .gu-stale{margin:6px 0 4px;padding:8px 12px;border-radius:10px;background:rgba(251,191,36,.1);border:1px solid rgba(251,191,36,.35);color:#fde68a;font-size:13px;text-wrap:pretty}
#ov-gurus .go{margin-left:auto;color:var(--cyan);font-weight:700;white-space:nowrap}
@media(max-width:900px){.gu-stage{grid-template-columns:1fr}.gu-hero{grid-template-columns:1fr}}
@media(max-width:600px){#p-gurus .gu-mx thead{display:none}#p-gurus .gu-mx,#p-gurus .gu-mx tbody,#p-gurus .gu-mx tr,#p-gurus .gu-mx td{display:block;width:100%}
 #p-gurus .gu-mx tr{border-bottom:1px solid var(--border);padding:8px 0}#p-gurus .gu-mx td{border:0;padding:3px 0;display:flex;gap:10px}
 #p-gurus .gu-mx td[data-l]::before{content:attr(data-l);color:var(--muted);min-width:52px;font-size:12px}
 .gu-mx td.k{color:var(--ink);font-weight:700;justify-content:space-between}.gu-m{display:inline}.gu-d{display:none!important}}
.gu-pm{display:grid;gap:14px;font-size:13.5px}.gu-pp{display:grid;gap:6px}.gu-pp .h{font-weight:700;display:flex;align-items:center;gap:6px;margin-bottom:2px}.gu-pp .gu-pc{display:grid;grid-template-columns:3.6em 1fr;column-gap:10px;align-items:baseline}.gu-pp .gu-pc .l{grid-row:1/span 2;color:var(--muted);font-size:12px;font-weight:600}.gu-pp .gu-pc b,.gu-pp .gu-pc small{grid-column:2;text-wrap:pretty}
@media(max-width:480px){.gu-pg{font-size:12.5px;gap:6px}.gu-pc{padding:8px}.gu-idx .v{font-size:34px}}
/* 桌機特效：循環動畫、立體、濾鏡、遮罩與捲到才淡入只在桌機；手機不套用（條件同 index.html「桌機特效」、bg.js 的 PHONE） */
@media not ((max-width:699.98px) or ((pointer:coarse) and ((max-device-width:699.98px) or (max-device-height:699.98px)))){
.gu-pc{opacity:0;transform:translateY(8px) rotateX(20deg);transition:all .6s ease}.gu-pc.on{opacity:1;transform:none}
.gu-row{opacity:0;transform:translateY(10px);transition:all .6s ease}.gu-row.on{opacity:1;transform:none}
.gu-stage{perspective:1400px}
.gu-card{transform-style:preserve-3d;transition:transform .25s ease-out;animation:gu-float 6s ease-in-out infinite}
.gu-card:nth-child(2){animation-delay:-2s}.gu-card:nth-child(3){animation-delay:-4s}
@keyframes gu-float{0%,100%{translate:0 0}50%{translate:0 -8px}}
.gu-card .face{box-shadow:0 30px 60px -25px rgba(0,0,0,.85)}
.gu-glow{position:absolute;inset:-1px;border-radius:21px;z-index:-1;filter:blur(18px);opacity:.45}
.gu-stg{background:radial-gradient(60% 55% at 50% 42%,color-mix(in srgb,var(--c) 26%,transparent),transparent 72%),linear-gradient(180deg,#121c33 0%,#0e1626 62%,#0b1220 100%);-webkit-mask:linear-gradient(180deg,#000 72%,transparent);mask:linear-gradient(180deg,#000 72%,transparent)}
.gu-stg::before{content:"";position:absolute;left:50%;top:-20px;width:260px;height:260px;translate:-50% 0;background:conic-gradient(from 160deg at 50% 0%,transparent 0deg,color-mix(in srgb,#fff 10%,var(--c) 8%) 20deg,transparent 40deg);opacity:.7;filter:blur(10px);animation:gu-beam 7s ease-in-out infinite}
@keyframes gu-beam{0%,100%{opacity:.45}50%{opacity:.8}}
.gu-bokeh{position:absolute;inset:0;pointer-events:none}
.gu-bokeh i{position:absolute;bottom:-10px;width:var(--s);height:var(--s);border-radius:50%;background:color-mix(in srgb,var(--c) 70%,#fff);opacity:0;filter:blur(1px);animation:gu-rise var(--d) linear var(--dl) infinite}
@keyframes gu-rise{0%{transform:translateY(0);opacity:0}15%{opacity:.55}100%{transform:translateY(-230px);opacity:0}}
.gu-fig{animation:gu-bob 5s ease-in-out infinite}
@keyframes gu-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.gu-fig img{-webkit-mask:linear-gradient(90deg,transparent,#000 24%,#000 76%,transparent),linear-gradient(180deg,transparent,#000 12%);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent,#000 24%,#000 76%,transparent),linear-gradient(180deg,transparent,#000 12%);mask-composite:intersect;filter:drop-shadow(0 8px 18px rgba(0,0,0,.45))}
.gu-play{animation:gu-pulse 2.4s ease-in-out infinite}
.gu-play::before{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-20deg);animation:gu-shine 3.2s ease-in-out infinite}
@keyframes gu-shine{0%,60%{left:-60%}100%{left:130%}}
@keyframes gu-pulse{0%,100%{outline:0 solid color-mix(in srgb,var(--c) 50%,transparent);outline-offset:0}50%{outline:3px solid transparent;outline-offset:6px}}
}
@media(prefers-reduced-motion:reduce){#p-gurus *,#ov-gurus{animation:none!important;transition:none!important}.gu-pc,.gu-row{opacity:1;transform:none}}
`;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOBILE = window.matchMedia('(max-width:640px)');
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TONE = { bull: 'gu-up', bear: 'gu-dn', mid: 'gu-mid', none: '' };
  const TL = { bull: '偏多', bear: '偏空', mid: '中性' };
  const num = (n, d) => n == null ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const md = d => { const s = String(d || '').split('/'); return s.length >= 3 ? (+s[1]) + '/' + (+s[2]) : esc(d); };
  // 名師盤後過期：之後已有幾個台股交易日（用台股持股的走勢日期算，休市不算）；排程沒跑到時頁面要講清楚，不可讓過期的「看週一二」看起來像今天
  const after = G => {   // 名師盤後日期之後已有收盤資料的台股交易日（以台股持股走勢日期算）
    const ds = new Set();
    Object.keys(window.HI || {}).forEach(k => { if (/^t/.test(k)) ((window.HI[k] || {}).d || []).forEach(d => { if (d > G.date) ds.add(d); }); });
    return [...ds].sort();
  };
  const missed = G => after(G).length;
  // 寫明算到哪一天（12/24 看圖：「之後 2 個交易日」沒說截至哪天，讀的人用今天算會以為少算）
  const missTxt = G => { const a = after(G); return a.length ? '截至 ' + md(a[a.length - 1]) + ' 已有 ' + a.length + ' 個交易日沒有更新' : ''; };
  const BOKEH = [[12, 4, 9, 0], [24, 3, 11, 3], [38, 5, 13, 6], [63, 3, 10, 1.5], [76, 4, 12, 4.5], [88, 3, 9, 7]]
    .map(b => '<i style="left:' + b[0] + '%;--s:' + b[1] + 'px;--d:' + b[2] + 's;--dl:' + b[3] + 's"></i>').join('');

  function style() {
    if (document.getElementById('gu-css')) return;
    const s = document.createElement('style');
    s.id = 'gu-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  // 目前選的人持有的標的（名稱、代號），用來把卡片裡提到的持股標亮
  let MATCH = {};   // 比對用名稱：由 agent/gurus.py 寫進（加密的）gurus.json，網頁本身不寫任何持股
  function myNames() {
    const all = ((window.H && H.us) || []).concat((window.H && H.tw) || []);
    const own = all.filter(h => h.shares > 0 && !h.cleared);   // 名師盤後沒有「檢視」切換：一律對照三人全部持股
    const out = [];
    own.forEach(h => {
      const code = String(h.symbol || '').replace(/\.(TW|TWO)$/, '');
      (MATCH[h.id] || [String(h.name || '').replace(/[★*]/g, '')]).forEach(n => { if (n.length >= 2 && !/^[A-Z]+$/.test(n)) out.push(n); });
      if (code) out.push(code);
    });
    return { list: out, ids: new Set(own.map(h => h.id)) };
  }

  function chip(x, cls, mine) {
    const hit = mine.list.some(n => n && new RegExp('(?<![A-Za-z0-9])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z0-9])').test(String(x)));
    return '<span class="gu-chip ' + cls + (hit ? ' h' : '') + '">' + E(x) + '</span>';
  }

  function card(p, mine) {
    const vid = p.video || (p.src[0] || {}).url;
    const img = /^data:image\/webp;base64,/.test(p.img || '') ? p.img : '';
    const intra = p.kind === '盤中';
    return '<div class="gu-card"><div class="gu-glow" style="background:' + E(p.color) + '"></div><div class="face">'
      + '<div class="gu-stg" style="--c:' + E(p.color) + '"><div class="gu-bokeh">' + BOKEH + '</div><div class="gu-ped"></div>'
      + (img ? '<div class="gu-fig"><img src="' + img + '" alt="' + E(p.name) + ' Q 版示意"></div>' : '')
      + (vid ? '<a class="gu-play" href="' + E(httpsUrl(vid)) + '" target="_blank" rel="noopener">' + (p.video ? '▶ 看當天影片' : '↗ 看新聞報導') + '</a>' : '')
      + '</div>'
      + '<div class="gu-who"><div class="gu-name">' + E(p.name) + '</div>'
      + '<span class="gu-kind' + (intra ? ' intra' : '') + '">' + E(p.kind || '盤後') + (p.time ? ' ' + E(p.time) : '') + '</span>'
      + '<span class="gu-st ' + E(p.stance.tone) + '">' + E(p.stance.text) + '</span></div>'
      + (p.missing ? '<div class="gu-empty">' + E(p.missing) + '</div>' :
        '<div class="gu-quote">' + E(p.quote) + '</div>'
        + (p.levels.s.length ? '<div class="gu-sect">支撐</div><div class="gu-lv">' + p.levels.s.map(x => chip(x, 's mono', { list: [] })).join('') + '</div>' : '')
        + (p.levels.r.length ? '<div class="gu-sect">壓力 / 目標</div><div class="gu-lv">' + p.levels.r.map(x => chip(x, 'r mono', { list: [] })).join('') + '</div>' : '')
        + (p.good.length ? '<div class="gu-sect">看好</div><div class="gu-lv">' + p.good.map(x => chip(x, '', mine)).join('') + '</div>' : '')
        + (p.bad.length ? '<div class="gu-sect">看壞 / 風險</div><div class="gu-lv">' + p.bad.map(x => chip(x, '', mine)).join('') + '</div>' : '')
        + (p.pts.length ? '<div class="gu-sect">重點</div><ul class="gu-pts">' + p.pts.map(x => '<li>' + E(x) + '</li>').join('') + '</ul>' : ''))
      + (p.note ? '<div class="gu-note">' + E(p.note) + '</div>' : '')
      + '<div class="gu-src">' + p.src.map(s => '<a href="' + E(httpsUrl(s.url)) + '" target="_blank" rel="noopener"><span class="ar">↗</span>' + E(s.title) + '</a>').join('') + '</div>'
      + '</div></div>';
  }

  function render(G) {
    const panel = document.getElementById('p-gurus');
    if (!panel) return;
    style();
    MATCH = (G && G.match) || {};
    if (!G || !(G.people || []).length) {
      panel.innerHTML = '<div class="gu-h1">🎙️ 名師盤後</div><div class="gu-empty">還沒有資料（每個交易日 21:30 更新）</div>';
      return;
    }
    const mine = myNames();
    const m = G.market || {};
    const up = (m.chg || 0) >= 0;
    const ppl = G.people;
    const chgTx = c => m.fut_net < 0 ? (c >= 0 ? '減空 ' : '加空 ') : (c >= 0 ? '加多 ' : '減多 ');
    const fut = m.fut_net == null ? '' : '<span>外資台指期' + (m.fut_date && m.fut_date !== G.date ? '（' + E(md(m.fut_date)) + '）' : '') + ' ' + (m.fut_chg == null ? '' : '<b class="mono">' + chgTx(m.fut_chg) + num(Math.abs(m.fut_chg), 0) + ' 口</b>，')
      + (m.fut_net < 0 ? '淨空 ' : '淨多 ') + '<b class="mono">' + num(Math.abs(m.fut_net), 0) + ' 口</b></span>';
    const pos = [['短線', 'short'], ['中長線', 'long'], ['動作', 'act']];
    const owner = '';
    // 立場表：桌機為「列＝短線／中長線／動作、欄＝三位老師」；手機改成「每位老師一列」，每格寬度足夠、不硬拆字。
    // 依螢幕寬度產生對應的結構（不是把另一種藏起來），寬度跨過門檻時重新產生。
    function stanceHTML(ppl, pos) {
      const cell = (p, r, lab) => { const c = (p.pos || {})[r[1]] || { t: '未表態', sub: '', tone: 'none' };
        return '<div class="gu-pc ' + E(c.tone) + '">' + (lab ? '<span class="l">' + r[0] + '</span>' : '') + '<b>' + E(c.t) + '</b>' + (c.sub ? '<small>' + E(c.sub) + '</small>' : '') + '</div>'; };
      const head = p => '<div class="h"><i class="gu-dot" style="background:' + E(p.color) + '"></i>' + E(p.name) + '</div>';
      if (MOBILE.matches)
        return '<div class="gu-pm">' + ppl.map(p => '<div class="gu-pp">' + head(p) + pos.map(r => cell(p, r, true)).join('') + '</div>').join('') + '</div>';
      return '<div class="gu-pg"><span class="gu-corner"></span>' + ppl.map(head).join('')
        + pos.map(r => '<div class="rl">' + r[0] + '</div>' + ppl.map(p => cell(p, r, false)).join('')).join('') + '</div>';
    }
    MOBILE._gu = () => { const b = panel.querySelector('.gu-stance');   // 永遠用最近一次畫面的資料
      if (b) { b.innerHTML = stanceHTML(ppl, pos); b.querySelectorAll('.gu-pc').forEach(c => c.classList.add('on')); } };
    if (!MOBILE._on) { MOBILE._on = true; MOBILE.addEventListener('change', () => MOBILE._gu && MOBILE._gu()); }
    const rel = (G.rel || []).filter(r => mine.ids.has(r.hid));
    const miss = missed(G);

    panel.innerHTML =
      '<div class="gu-h1">🎙️ 三位老師盤後觀點' + (miss ? '（最近一期）' : '') + ' <span class="nw">' + E(G.date) + (G.weekday ? '（' + E(G.weekday) + '）' : '') + '</span></div>'
      + (miss ? '<div class="gu-stale">⚠️ 這是 ' + E(md(G.date)) + ' 的內容，' + E(missTxt(G)) + '；文中的「明天、下週、週一二」都是以 ' + E(md(G.date)) + ' 為準，已經過去。</div>' : '')
      + '<div class="gu-sub">依公開影片逐字稿與新聞報導整理，只寫老師本人說法、不打分數；人物為 Q 版示意，表情依當天說法；非投資建議。' + (G.generated_at ? ' ' + E(G.generated_at) + ' 更新' : '') + '</div>'
      + '<div class="gu-hero"><div class="gu-box gu-idx"><div class="gu-sub">加權指數收盤</div>'
      + '<div class="v mono" data-to="' + (m.close || 0) + '">' + (m.close == null ? '—' : '0') + '</div>'
      + (m.chg == null ? '' : '<div class="chg mono ' + (up ? 'gu-up' : 'gu-dn') + '">' + (up ? '▲ ' : '▼ ') + num(Math.abs(m.chg), 2) + '（' + (up ? '+' : '−') + num(Math.abs(m.pct), 2) + '%）</div>')
      + '<div class="gu-kv">'
      + (m.turnover == null ? '' : '<span>成交 <b class="mono">' + num(m.turnover, 2) + ' 億</b></span>')
      + (m.foreign == null ? '' : '<span>外資現貨 <b class="mono ' + (m.foreign >= 0 ? 'gu-up' : 'gu-dn') + '">' + (m.foreign >= 0 ? '買超 ' : '賣超 ') + num(Math.abs(m.foreign), 2) + ' 億</b></span>')
      + fut + '</div>'
      + (G.summary ? '<div class="gu-kv"><span>三人看法：<b class="gu-mid">' + E(G.summary) + '</b></span></div>' : '')
      + ((m.src || []).length ? '<div class="gu-kv" style="font-size:11.5px">資料：' + m.src.map(s => E(s)).join('、') + '全日統計。老師引用的成交量、買賣超是節目當時的數字，會和這裡略有不同</div>' : '')
      + '</div>'
      + '<div class="gu-box"><div class="gu-sub" style="margin-bottom:10px">三人立場（依老師本人說法，不打分數）</div><div class="gu-stance">' + stanceHTML(ppl, pos) + '</div></div></div>'
      + '<div class="gu-h2">每人一卡</div><div class="gu-stage">' + ppl.map(p => card(p, mine)).join('') + '</div>'
      + ((G.matrix || []).length ? '<div class="gu-h2">共識與分歧</div><div class="gu-box"><table class="gu-mx" data-cards><thead><tr><th>議題</th>'
        + ppl.map(p => '<th>' + E(p.name) + '</th>').join('') + '<th>結論</th></tr></thead><tbody>'
        + G.matrix.map(r => '<tr class="gu-row"><td class="k">' + E(r.topic) + '<span class="gu-vd gu-m ' + (r.agree ? 'gu-agree' : 'gu-split') + '">' + E(r.label) + '</span></td>'
          + ppl.map(p => '<td data-l="' + E(p.name.slice(0, 1)) + '">' + E(r[p.id] || '—') + '</td>').join('')
          + '<td class="gu-vd gu-d ' + (r.agree ? 'gu-agree' : 'gu-split') + '">' + E(r.label) + '</td></tr>').join('')
        + '</tbody></table></div>' : '')
      + '<div class="gu-h2">對照' + (owner ? E(owner) + '的' : '') + '持股</div>'
      + (rel.length ? '<div class="gu-hold">' + rel.map(r => '<div class="gu-hc"><div class="t">' + E(r.name) + '<small class="mono">' + E(r.code) + '</small></div>' + (r.note ? '<div class="gu-rn">' + E(r.note) + '</div>' : '')
        + r.items.map(v => '<p><span class="gu-pill ' + E(v.tone) + '">' + E(v.who) + '・' + (TL[v.tone] || '') + '</span>' + E(v.text)
          + (v.how === '同業' ? ' <span class="gu-how">（同業提及）</span>' : v.how === '大盤' ? ' <span class="gu-how">（大盤看法）</span>' : '') + '</p>').join('') + '</div>').join('') + '</div>'
        : '<div class="gu-empty">今天三位老師沒有提到' + (owner ? E(owner) : '') + '持有的標的或同業</div>')
      + '<div class="gu-foot">資料來源限制：不抓 TikTok；YouTube 只讀公開標題、說明與逐字稿，不播放；新聞只摘要轉述並附連結。找不到盤後內容時改用盤中報導並標「盤中」。每天存檔，日後統計三人說法與實際走勢的吻合度。</div>';

    // 動態：數字跳動、立場格依序翻入、表格逐列浮現、卡片隨滑鼠傾斜
    const v = panel.querySelector('.gu-idx .v');
    if (v && m.close != null) {
      const to = +v.dataset.to, st = performance.now(), D = RM ? 0 : 1400;
      const tx = v.firstChild;   // 只改文字節點：整個換掉會讓 ui.js 每一格都重排整頁
      (function f(n) { const p = D ? Math.min(1, (n - st) / D) : 1, e = 1 - Math.pow(1 - p, 3); tx.nodeValue = num(to * e, 2); if (p < 1) requestAnimationFrame(f); })(st);
    }
    panel.querySelectorAll('.gu-pc').forEach((c, i) => setTimeout(() => c.classList.add('on'), RM ? 0 : 200 + i * 90));
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .2 }) : null;
    panel.querySelectorAll('.gu-row').forEach((r, i) => { r.style.transitionDelay = i * 90 + 'ms'; if (io) io.observe(r); else r.classList.add('on'); });
    if (!RM && !window.PHONE.matches) panel.querySelectorAll('.gu-card').forEach(el => {
      const f = el.querySelector('.face');
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = 'rotateY(' + (x - .5) * 14 + 'deg) rotateX(' + (.5 - y) * 12 + 'deg)';
        f.style.setProperty('--mx', x * 100 + '%'); f.style.setProperty('--my', y * 100 + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  // 組合總覽一行摘要（點了進名師盤後分頁）
  function renderOv(G) {
    style();
    const ov = document.getElementById('p-ov');
    let box = document.getElementById('ov-gurus');
    if (!ov || !G || !(G.people || []).length) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement('div');
      box.id = 'ov-gurus';
      box.setAttribute('role', 'button');
      box.tabIndex = 0;
      box.onclick = () => go('gurus', document.querySelector('.nav a[data-go="gurus"]'));
      box.onkeydown = e => { if (e.key === 'Enter') box.onclick(); };
    }
    const t = document.getElementById('ov-totals');
    if (t && t.previousElementSibling !== box) t.insertAdjacentElement('beforebegin', box);
    const miss = missed(G);
    box.innerHTML = '<b>🎙️ 名師盤後 ' + E(md(G.date)) + '</b>' + (miss ? '<span class="ovg-stale">最近一期・' + E(missTxt(G)) + '</span>' : '') + '<span>'
      + G.people.map(p => '<span class="ovg-p">' + E(p.name.slice(0, 1)) + ' <b class="' + (TONE[p.stance.tone] || '') + '">' + E(p.stance.text) + '</b></span>').join('')
      + '</span><span class="go">看三人看法 →</span>';   // 重點句多半就是三人看法的重述，總覽只放一次（完整重點在名師分頁）
  }

  window.renderGurus = render;      // 名師頁：打開時才畫
  window.renderGurusOv = renderOv;  // 總覽的一行摘要
  window.guruMissed = missed;
  window.guruMissTxt = missTxt;
})();
