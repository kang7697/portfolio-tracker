/* ui.js — 全站統一的線條圖示（24×24、currentColor 描邊）與導覽列圖示化。
   app.js / comic.js 用 window.ICON(name) 取得 SVG 字串。 */
// 外部連結只接受 https://（AI 或資料來源寫的網址可能是 javascript: 等），其他一律換成 #
function httpsUrl(u) {   // 用瀏覽器實際解析的結果判斷（只看開頭會被空白、控制字元、帳密 @ 等寫法騙過），回傳正規化後的網址（引號編碼：放在單或雙引號屬性都不會斷開）
  try { const x = new URL(String(u || '').trim()); return x.protocol === 'https:' && !x.username && !x.password && x.hostname ? x.href.replace(/'/g, '%27').replace(/"/g, '%22') : '#'; } catch (e) { return '#'; }
}

(function () {
  const P = {
    dashboard: '<rect x="3" y="3" width="7.5" height="9" rx="2"/><rect x="13.5" y="3" width="7.5" height="5.5" rx="2"/><rect x="13.5" y="11.5" width="7.5" height="9.5" rx="2"/><rect x="3" y="15" width="7.5" height="6" rx="2"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M7.5 13.5h.01M12 13.5h.01M16.5 13.5h.01M7.5 17h.01M12 17h.01"/>',
    profit: '<path d="M3 3v15a3 3 0 0 0 3 3h15"/><path d="M7 15l4-4.5 3 3L20 7"/><path d="M15.5 7H20v4.5"/>',
    users: '<circle cx="9" cy="8" r="3.6"/><path d="M2.5 20.5c0-3.7 2.9-6.3 6.5-6.3s6.5 2.6 6.5 6.3"/><path d="M15.8 4.6a3.6 3.6 0 0 1 0 6.9M18 14.6c2.1.8 3.5 2.9 3.5 5.9"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7.2 8-7.2s8 2.8 8 7.2"/>',
    zap: '<path d="M13.5 2.5L4.5 14h7l-1 7.5 9-11.5h-7z"/>',
    pulse: '<path d="M2.5 12h4l2.5-6.5 4.5 13 3-8.5 1.5 2h3.5"/>',
    branch: '<circle cx="5" cy="12" r="2"/><path d="M7 12h3c2.5 0 3.5-6 7-6M10 12h7M10 12c2.5 0 3.5 6 7 6"/><circle cx="19" cy="6" r="1.8"/><circle cx="19" cy="12" r="1.8"/><circle cx="19" cy="18" r="1.8"/>',
    back: '<path d="M19 12H5.5M11 6l-6 6 6 6"/>',
    comic: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 3v18M3 12h18"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.3 3 14.7 0 18M12 3c-3 3.3-3 14.7 0 18"/>',
    building: '<path d="M4 21V8.5L12 3l8 5.5V21"/><path d="M9.5 21v-5.5h5V21M8.5 11h.01M12 11h.01M15.5 11h.01M2.5 21h19"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13.5" rx="2.5"/><path d="M8.5 7V5.2A2.2 2.2 0 0 1 10.7 3h2.6a2.2 2.2 0 0 1 2.2 2.2V7M3 13h18"/>',
    archive: '<rect x="3" y="3.5" width="18" height="5" rx="1.6"/><path d="M5 8.5v10A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5v-10M10 12.5h4"/>',
    arrow: '<path d="M7 17L17 7M8.5 7H17v8.5"/>',
    pin: '<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    mic: '<rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21.5M8.5 21.5h7"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  };
  window.ICON = function (name, cls) {
    return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.grid) + '</svg>';
  };

  // 導覽列三個主分頁加上圖示
  const NAV = { ov: 'dashboard', gurus: 'mic', sched: 'calendar', profit: 'profit' };
  document.querySelectorAll('.nav a[data-go]').forEach(a => {
    const id = a.dataset.go;
    if (!NAV[id] || a.querySelector('.ico')) return;
    a.classList.add('nv');
    a.innerHTML = '<span class="nv-i">' + window.ICON(NAV[id]) + '</span><span class="nv-t">' + a.textContent.trim() + '</span>';
  });
})();

/* 手機版寬表格：表格塞不下螢幕寬度時，自動改成「一列一張卡片」，每格前面標上欄名，
   所有欄位都看得到、不用左右滑。只在寬度 ≤640px 且真的塞不下時才轉換，其他情況維持表格。 */
(function () {
  const MQ = window.matchMedia('(max-width: 640px)');
  function label(t) {
    if (t.dataset.tbl) return;
    const head = t.querySelector('thead tr') || Array.from(t.rows).find(r => r.cells.length && Array.from(r.cells).every(c => c.tagName === 'TH'));
    if (!head) return;
    head.classList.add('tb-h');
    const names = [];
    Array.from(head.cells).forEach(c => { for (let k = 0; k < (c.colSpan || 1); k++) names.push(c.textContent.trim()); });
    Array.from(t.rows).forEach(r => {
      if (r === head) return;
      let col = 0;
      Array.from(r.cells).forEach(c => {
        const span = c.colSpan || 1;
        // 卡片欄名放 data-tl（不動頁面自己的 data-l，例如名師表的手機版另有排法）
        c.setAttribute('data-tl', span > 1 ? '' : c.hasAttribute('data-l') ? c.getAttribute('data-l') : (names[col] || ''));
        if (span > 1) c.classList.add('tb-wide', 'tb-span');
        if (!c.textContent.trim() && !c.querySelector('svg,img')) c.classList.add('tb-empty');
        col += span;
      });
    });
    t.dataset.tbl = '1';
  }
  // 卡片每列兩格：某格內容排成一行放不進半張卡寬時才占整列（實際量字寬，不靠字數猜），
  // 避免一兩個字單獨換行，也避免短數字被誤判成長內容而讓同類卡片排法不一致
  const cv = document.createElement('canvas').getContext('2d');
  function widen(t) {   // 只量不改，回傳套用函式：很多張表時先全部量完再一起改，瀏覽器只需重排一次
    // 同一張表同一欄統一：只要有一列放不下就整欄都占整列，卡片排法才一致
    const rows = Array.from(t.rows).filter(r => !r.classList.contains('tb-h'));
    const need = {};
    rows.forEach(r => {
      const cs = getComputedStyle(r), half = (r.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.columnGap || 0)) / 2;
      let col = 0;
      Array.from(r.cells).forEach(c => {
        const span = c.colSpan || 1;
        if (!c.classList.contains('tb-span')) {
          const f = getComputedStyle(c);
          cv.font = f.fontWeight + ' ' + f.fontSize + ' ' + f.fontFamily;
          const w = Math.max(...c.innerText.split('\n').map(x => cv.measureText(x.trim()).width));
          if (w > half - 2) need[col] = true;
        }
        col += span;
      });
    });
    return () => rows.forEach(r => {
      let col = 0;
      Array.from(r.cells).forEach(c => {
        if (!c.classList.contains('tb-span')) c.classList.toggle('tb-wide', !!need[col]);
        col += c.colSpan || 1;
      });
    });
  }
  // 沒超出畫面但數字被拆成兩行（例如「USD 1,234.56」斷在中間）：也改卡片
  const NUMERIC = /^[\s\d,.+\-−%$()（）▲▼]*(USD|NT\$|元|美元|億|萬|股|張|單位)?[\s\d,.+\-−%$()（）▲▼]*$/;
  function lines(el) {   // 文字實際排成幾行：同一行內不同字級的片段上下差幾 px，差距小於半個字高視為同一行
    const r = document.createRange();
    r.selectNodeContents(el);
    const fs = parseFloat(getComputedStyle(el).fontSize) || 12;
    const tops = Array.from(r.getClientRects()).filter(x => x.width > 0).map(x => x.bottom).sort((a, b) => a - b);
    let n = 0, last = -1e9;
    tops.forEach(b => { if (b - last > fs * 0.6) { n++; last = b; } });
    return n;
  }
  function cramped(t) {
    for (const c of t.querySelectorAll('td')) {
      const tx = c.textContent.trim();
      if (!tx || tx.length > 24) continue;
      if (NUMERIC.test(tx) && lines(c) > 1) return true;
    }
    return false;
  }
  // 每次版面變動都重新判斷（不是轉過就永遠是卡片）：圖片、字型或內容還沒到位時的暫時寬度不會被固定下來
  // 單一兩個英文字母接中文（V轉、W底、K線）是一個詞，中間加 word joiner 不讓瀏覽器在這裡換行
  const GLUE = /(^|[^A-Za-z])([A-Z]{1,2})(?=[\u4e00-\u9fff])/g;
  const HYPH = /(?<![A-Za-z0-9-])([A-Za-z]{1,3}|\d{1,3})-(?=([A-Za-z0-9]{1,3})(?![A-Za-z0-9-]))/g;   // 8-K、10-Q、F-35 這類短代號不在連字號斷行（12/25 看圖）
  // 只看目前這頁和頁面以外的共用區：沒打開的頁整塊跳過，切過去時 class 改變會再跑一次
  const visible = { acceptNode: n => n.nodeType === 3 ? NodeFilter.FILTER_ACCEPT
    : (n.classList.contains('panel') && !n.classList.contains('act')) || /^(?:script|style|svg|textarea)$/i.test(n.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP };
  const walker = () => document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, visible);
  function glue() {
    const w = walker();
    let n;
    while ((n = w.nextNode())) {
      const s = n.nodeValue;
      if (s.length > 1 && (/[A-Z][\u4e00-\u9fff]/.test(s) || /[A-Za-z0-9]-[A-Za-z0-9]/.test(s))) {
        const t = s.replace(GLUE, '$1$2\u2060').replace(HYPH, '$1-\u2060');
        if (t !== s) n.nodeValue = t;
      }
    }
  }
  // 中文詞不拆到兩行（12/23 看圖：「長期」拆開讀成「廠長」、「財報預／計」）：瀏覽器內建斷詞把 2～4 字的中文詞包成不換行的 span。
  // 內建字典不認得財經詞（財報、換股、分析師都被拆成單字，12/24 看圖），所以先比對財經詞表；數字接單位（105.2 元、12 月）也是一組。
  // 只改 DOM 結構不改文字（textContent 不變），處理過的文字節點記下來，版面變動重跑時不重做
  const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('zh-Hant', { granularity: 'word' }) : null;
  const TERMS = ('三大法人 黃金交叉 死亡交叉 融資餘額 營業利益 自由現金流 買賣超 收盤價 目標價 合理價 營益率 淨利率 毛利率 本益比 淨值比 營收比(?!重) 殖利率 '
    + '稼動率 報酬率 河流圖 偏高線 偏低線 現金流 折溢價 基本面 技術面 籌碼面 月營收 前十大 成分股 可轉債 內部人 自營商 護城河 分析師 '
    + '基金淨值 市值型 回溫 財報 財測 營收 換股 投行 停損 停利 收盤 配息 除息 除權 均價 均線 季線 月線 週線 年線 集保 加碼 減碼 攤平 續抱 站上 跌破 '
    + '量比 量縮 放量 年增 季增 月增 年減 季減 買超 賣超 市值 空頭 多頭 盤後 盤中 上修 下修 評等 擴產 量產 拉貨 業外 稅後 權重 '
    + '櫃買 興櫃 現增 回購 空單 季底 回檔 創高 新高 新低 量價 法人 外資 投信 融資 融券 籌碼 獲利 虧損 '
    // 12/26 手機實看：以下常用詞被內建字典拆開（「一｜部分」「每｜週」「原｜因」）；用中文詞典逐頁比對換行位置找出來的
    // 詞會跨在兩個詞中間時要加後面不可接的字（台股｜市值、出資｜產能、營收｜比重），tests/claims_cases.py 有案例
    + '一部分 三分之一 三分之二 參考性 保管費 遠高於 遠低於 近半年 近一年 投資人 競爭力 機器人 新聞網 新聞稿 理財網 管理層 預付款 不明朗 分散度 差異化 未上市 '
    + '淨現金 高容量 下一階段 比特幣 俱樂部 近一個月 一個月 不足以 商業化 成交量 出貨量 均量 企業級 消費性 趨近於零 獲利了結 '
    + '每週 每月 每季 每年 單月 單季 偏低區 偏高區 另一名 股數 集中度 年增幅 回落 回升 圖框 同類 借錢 原因 資料 黃金 股市(?![值場]) 年初 年中 年底 月初 月底 其他 資產(?!能) 不配息 創新高').split(' ');
  // 依序：數字區間（含「5萬3～5萬5」）；數字＋單位；中文緊接沒有單位的數字（明年3000）；財經詞；段落最後兩個中文字（不讓最後一行只剩一個字，12/24 看圖「…可以／買」）
  // 「5萬3」「6萬點」「4萬」是一個數字（12/26 看圖：「上看5」被當成一組，剩下的「萬3」掉到下一行）；有單位的數字優先，不和前面的詞黏在一起
  const NUM = '\\$?\\d[\\d,]*(?:\\.\\d+)?(?:\\s?[萬億兆](?:\\d[\\d,]*)?)?', UNIT = '(?:%|美元|元|倍|億|萬|張|檔|家|筆|次|天|日均[量線]|日|週|月[底初]|月|季|年[底初]|年|個月|個|片|吋|成|點|口|股|人|名)';
  const RANGE = '(' + NUM + '\\s?[～~–－])(\\s?' + NUM + '\\s?' + UNIT + '?)';
  const ATOM_SRC = RANGE.replace(/\((?!\?)/g, '(?:') + '|[+\\-−]?\\$?\\d[\\d,]*(?:\\.\\d+)?[萬億兆]\\d[\\d,]*(?:\\s?' + UNIT + ')?|(?:[約守]\\s?)?[+\\-−]?' + NUM + '\\s?' + UNIT + '|[\\u4e00-\\u9fff]{2}\\d[\\d,]*(?:\\.\\d+)?(?![\\d,.萬億兆]|\\s?' + UNIT + ')|'
    + TERMS.join('|') + '|第[一二三四][季週期]|(?:證交所|櫃買中心|櫃買)\\s?ETF\\s?專區|[\\u4e00-\\u9fff]{2}[。！？」）]*$';
  // 持股名稱也是一個詞（名稱中間有數字會被「中文緊接數字」拆開，12/24 看圖）：名稱在執行時由資料取得，不寫在程式裡
  let ATOM = new RegExp(ATOM_SRC, 'g'), atomKey = '';
  const LONG = new RegExp('^' + RANGE + '$');
  function names() {
    const h = window.H || {}, xs = [...new Set([...(h.us || []), ...(h.tw || []), ...(h.funds || [])].flatMap(x => [x.name, x.short]))]
      .filter(x => typeof x === 'string' && /[\u4e00-\u9fff]/.test(x) && x.length >= 2 && x.length <= 12).sort((a, b) => b.length - a.length);
    if (xs.join('|') === atomKey) return;
    atomKey = xs.join('|');
    ATOM = new RegExp((xs.length ? xs.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + '|' : '') + ATOM_SRC, 'g');
  }
  const SUF = /^[師率價線比額值面商圖權債股期]$/, CJK2 = /^[\u4e00-\u9fff]{2,4}$/;
  const ONE = /^(?![的與及和或在是了也而並但且於為對將把被從向等之其以及到由就都還又仍])[\u4e00-\u9fff]$/;
  const done = new WeakSet();
  function chunks(s) {   // 回傳 [文字, 是否不拆]
    const out = [];
    const icu = x => {
      if (!SEG) { out.push([x, false]); return; }
      const seg = [...SEG.segment(x)];
      for (let i = 0; i < seg.length; i++) {
        // 字典沒有的詞會被拆成單字（綁|定、機|櫃|組|裝，12/24 看圖「組 / 裝經驗」）：連續的單字（虛字除外）兩兩成詞、單數時最後三字一組
        let j = i;
        while (j < seg.length && ONE.test(seg[j].segment)) j++;
        if (j - i >= 2) {
          for (let k = i; k < j; k += 2) {
            const n = j - k === 3 ? 3 : 2;
            out.push([seg.slice(k, k + n).map(x => x.segment).join(''), true]);
            if (n === 3) break;
          }
          i = j - 1;
          continue;
        }
        let w = seg[i].segment;
        if (seg[i].isWordLike && /^[\u4e00-\u9fff]{2,3}$/.test(w) && seg[i + 1] && SUF.test(seg[i + 1].segment)) w += seg[++i].segment;   // 分析＋師、偏高＋線
        out.push([w, seg[i].isWordLike && CJK2.test(w)]);
      }
    };
    let last = 0;
    for (const m of s.matchAll(ATOM)) {
      if (m.index > last) icu(s.slice(last, m.index));
      const rg = m[0].length > 9 && m[0].match(LONG);   // 長區間（123.45～126.78 美元）整段不拆會在行尾留下一大塊空白：只能在「～」後面換行
      if (rg) out.push([rg[1], true], [rg[2], true]);
      else out.push([m[0], true]);
      last = m.index + m[0].length;
    }
    if (last < s.length) icu(s.slice(last));
    return out;
  }
  function words() {
    names();
    const w = walker(), todo = [];
    let n;
    while ((n = w.nextNode())) {
      const p = n.parentElement;
      if (done.has(n) || !p || !/[\u4e00-\u9fff]/.test(n.nodeValue) || p.closest('.ws,.nw,option')) continue;
      todo.push(n);
    }
    for (const t of todo) {
      // 整段包在一個 span 裡：文字直接放在 flex／grid 容器時，拆開的詞才不會各自變成一個項目被 gap 隔開（12/24 名師頁撐到 737px）
      const f = document.createElement('span');
      f.className = 'ws';
      let buf = '', hit = false;
      const flush = () => { if (buf) { const x = document.createTextNode(buf); done.add(x); f.appendChild(x); buf = ''; } };
      for (const [seg, keep] of chunks(t.nodeValue)) {
        if (keep) {
          flush();
          const sp = document.createElement('span');
          sp.className = 'wj'; sp.textContent = seg; f.appendChild(sp); hit = true;
        } else buf += seg;
      }
      if (!hit) { done.add(t); continue; }
      flush();
      t.parentNode.replaceChild(f, t);
    }
  }
  function fit() {
    glue();
    words();
    // 分三輪：還原成表格 → 量哪些塞不下 → 改卡片並量格寬。每輪先量完再改，不要量一張改一張（每次都會逼瀏覽器重排整頁）
    const shown = [], cards = [];
    document.querySelectorAll('table.an-tb, table[data-cards]').forEach(t => {
      if (!t.offsetParent && !t.classList.contains('tb-cards')) return;   // 不在目前分頁：切過去時再算
      if (!MQ.matches) { t.classList.remove('tb-cards'); return; }
      if (t.classList.contains('tb-cards') && (t.dataset.cards === 'mobile' || !t.offsetParent)) return;
      shown.push(t);
    });
    shown.forEach(t => t.classList.remove('tb-cards'));
    shown.forEach(t => {
      const box = t.parentElement;
      if (t.dataset.cards === 'mobile' || t.scrollWidth > box.clientWidth + 2 || t.scrollWidth > t.clientWidth + 2 || cramped(t)) cards.push(t);
    });
    cards.forEach(label);
    const made = cards.filter(t => t.dataset.tbl);
    made.forEach(t => t.classList.add('tb-cards'));
    made.map(widen).forEach(apply => apply());
    // 卡片格子平均分行：auto-fit 時 7 張卡在 5 欄會變成 5＋2，改成 4＋3，而且最後一列的卡片拉寬補滿（不留空格）
    document.querySelectorAll('.totals-grid, .pnl-grid').forEach(g => {
      if (!g.offsetParent) return;
      g.style.gridTemplateColumns = '';
      [...g.children].forEach(c => { c.style.gridColumn = ''; });
      const max = getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length, n = g.children.length, want = +g.dataset.cols || 0;
      if (want && max >= want && n > want) {   // 依內容分組（例如總覽：美股三張、台股三張、基金一張）：固定欄數，最後一列拉滿，上下對齊
        const r = n % want || want;
        g.style.gridTemplateColumns = 'repeat(' + want * r + ',minmax(0,1fr))';
        [...g.children].forEach((el, i) => { el.style.gridColumn = 'span ' + (i < n - r ? r : want); });
        return;
      }
      if (max > 2 && n > max) {
        const rows = Math.ceil(n / max), c = Math.ceil(n / rows), r = n - (rows - 1) * c;   // 每列 c 張，最後一列 r 張
        if (r === c) { g.style.gridTemplateColumns = 'repeat(' + c + ',minmax(0,1fr))'; return; }
        g.style.gridTemplateColumns = 'repeat(' + c * r + ',minmax(0,1fr))';   // 前面每張佔 r 格、最後一列每張佔 c 格
        [...g.children].forEach((el, i) => { el.style.gridColumn = 'span ' + (i < (rows - 1) * c ? r : c); });
      }
    });
    obs.takeRecords();   // 這裡自己改的 class 不再觸發重算
  }
  let pend = 0;
  const later = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; fit(); }); };
  const obs = new MutationObserver(later);
  obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  document.addEventListener('load', later, true);   // 圖片載入完成（capture 才收得到）
  if (document.fonts) document.fonts.addEventListener('loadingdone', later);   // 字型在畫面出來後才載入，每批到齊都要重新量寬度
  // 只有寬度改變才重算（手機網址列收合、整頁截圖只改高度，不該讓卡片閃回表格）
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    document.querySelectorAll('table.tb-cards').forEach(t => t.classList.remove('tb-cards'));
    later();
  });
  later();
})();
