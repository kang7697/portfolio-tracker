/* comic.js — 每日總經漫畫：劇本（comic.json）由 agent 每天上網查證後產生，這裡負責畫出來。
   版面：整頁一張 SVG，斜切分格（桌機兩種版型輪替、手機直式），旁白框在格內左上，
   對白框有一般／吶喊（爆炸框）／內心（雲朵框）三種，另有集中線、速度線、陰鬱、閃亮等效果與狀聲詞。
   角色：Q 版吉祥物，彩色線稿、動漫眼（漸層虹膜＋雙反光）、柔和陰影與高光。 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const UP = '#ff4d6d', DN = '#22d39a', CY = '#22d3ee', VI = '#a78bfa';
  let LINE = '#141a2e';                       // 目前角色的線稿色（每個角色不同）

  /* ── 漸層與濾鏡 ── */
  const PAL = {
    bull: ['#ffc2cc', '#ff6b84', '#c2264a'], horn: ['#fffdf0', '#f6e3b0', '#c9a45c'],
    cream: ['#fffdf8', '#ffeedd', '#efc9a4'], bear: ['#b5f7dc', '#34cf98', '#0d7a55'],
    mint: ['#ffffff', '#dffcef', '#a6e9cc'], hawk: ['#e3b689', '#9c6840', '#5e3a22'],
    white: ['#ffffff', '#f3f5fb', '#c5cde0'], beak: ['#fff4b8', '#ffc533', '#d08100'],
    skin: ['#fff4ea', '#ffdcc2', '#eaa985'], hair: ['#6d7fa8', '#2f3a5e', '#151b33'],
    hoodie: ['#b9e0ff', '#4a9bff', '#1f53d1'], suit: ['#67749a', '#323c5e', '#171d33'],
    silver: ['#ffffff', '#e2e7f0', '#a4adc2'], tie: ['#e3d6ff', '#9466ff', '#5a26c4'],
    robo: ['#ffffff', '#eef3fb', '#b9c6dc'], visor: ['#5fa8ff', '#1d4fd8', '#0b1d5e'],
    roboBlue: ['#a9d4ff', '#3b82f6', '#1e3a8a'], barrel: ['#5a6684', '#283049', '#0f1424'],
    orange: ['#ffdcae', '#ff9a3d', '#c25a0a'], label: ['#fffdf2', '#fff0c2', '#eccb7a'],
    hat: ['#fff3a8', '#ffd21f', '#c99400'], chip: ['#d2c6ff', '#7a4cf5', '#34128f'],
    die: ['#ffffff', '#f2eeff', '#d3c8fa'], coin: ['#fff8cf', '#ffc93a', '#b4700e'],
    bar: ['#fffde0', '#ffd83d', '#a86a08'], red: ['#ffadbd', '#f43f5e', '#a01236'],
    green: ['#b4f5d8', '#14b886', '#06684a'], dark: ['#58627a', '#2a3146', '#11162a'],
    topHat: ['#86efac', '#16a34a', '#14532d'], scarf: ['#a5f3fc', '#06b6d4', '#0e6a80'],
  };
  const IRIS = {};
  const irisFill = (c) => { const id = 'cm-iris-' + c.replace('#', ''); IRIS[c] = id; return 'url(#' + id + ')'; };
  function defsSVG() {
    const g = Object.keys(PAL).map(k => {
      const [a, b, c] = PAL[k];
      return '<radialGradient id="cm-' + k + '" cx="34%" cy="28%" r="80%"><stop offset="0" stop-color="' + a + '"/><stop offset=".55" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>';
    }).join('');
    const ir = Object.keys(IRIS).map(c => '<linearGradient id="' + IRIS[c] + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1020"/><stop offset=".45" stop-color="' + c + '"/><stop offset="1" stop-color="' + c + '" stop-opacity=".55"/></linearGradient>').join('');
    return '<defs>' + g + ir
      + '<filter id="cm-drop" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" flood-color="#000" flood-opacity=".38"/></filter>'
      + '<filter id="cm-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.3"/></filter>'
      + '<filter id="cm-blur3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>'
      + '<filter id="cm-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
      + '<pattern id="cm-dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r=".8" fill="#fff" opacity=".06"/></pattern>'
      + '<radialGradient id="cm-spot" cx="50%" cy="62%" r="55%"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="cm-vig" cx="50%" cy="45%" r="75%"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>'
      + '<linearGradient id="cm-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2547"/><stop offset="1" stop-color="#080b18"/></linearGradient>'
      + '<linearGradient id="cm-sky-up" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1036"/><stop offset=".7" stop-color="#43184a"/><stop offset="1" stop-color="#6a2042"/></linearGradient>'
      + '<linearGradient id="cm-sky-down" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061322"/><stop offset=".7" stop-color="#0c2e40"/><stop offset="1" stop-color="#0f4242"/></linearGradient>'
      + '<linearGradient id="cm-sky-flat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1028"/><stop offset=".7" stop-color="#1e1a4c"/><stop offset="1" stop-color="#2e2058"/></linearGradient>'
      + '<linearGradient id="cm-sfx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff59d"/><stop offset=".5" stop-color="#fdd835"/><stop offset="1" stop-color="#fb8c00"/></linearGradient>'
      + '<linearGradient id="cm-frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ef3e0"/><stop offset=".5" stop-color="#e8edff"/><stop offset="1" stop-color="#f5b4ff"/></linearGradient>'
      + '</defs>';
  }
  const G = id => 'url(#cm-' + id + ')';
  const ol = (w) => 'stroke="' + LINE + '" stroke-width="' + (w || 1.9) + '" stroke-linejoin="round" stroke-linecap="round"';
  const el = (cx, cy, rx, ry, fill, x) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" ' + (x === undefined ? ol() : x) + '/>';
  const pa = (d, fill, x) => '<path d="' + d + '" fill="' + fill + '" ' + (x === undefined ? ol() : x) + '/>';
  const gloss = (cx, cy, rx, ry, rot, o) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity="' + (o || .6) + '" filter="url(#cm-blur)" transform="rotate(' + (rot || -25) + ' ' + cx + ' ' + cy + ')"/>';
  const shade = (cx, cy, rx, ry, o) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#000" opacity="' + (o || .2) + '" filter="url(#cm-blur)"/>';
  const rim = (d) => '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/>';

  /* ── 臉：中心 (0,0)；o = {s, iris, skin, screen, ink, noMouth, my} ── */
  function face(expr, o) {
    o = o || {};
    const s = o.s || 1, ink = o.ink || LINE, iris = o.iris || '#7a4a2a', skin = o.skin || '#ffdcc2';
    const k = v => (+v * s).toFixed(2);
    const P = a => a.map(v => typeof v === 'number' ? k(v) : v).join(' ');
    const st = (w, c) => 'fill="none" stroke="' + (c || ink) + '" stroke-width="' + k(w || 2.4) + '" stroke-linecap="round" stroke-linejoin="round"';
    const my = o.my || 0, m = v => v + my;
    let out = '';

    if (o.screen) {
      let e = '';
      const dot = (x) => '<ellipse cx="' + k(x) + '" cy="0" rx="' + k(4.2) + '" ry="' + k(5.6) + '" fill="' + ink + '"/>';
      switch (expr) {
        case 'happy': e = '<path d="' + P(['M', -15, 2, 'Q', -10, -7, -5, 2, 'M', 5, 2, 'Q', 10, -7, 15, 2]) + '" ' + st(3.2) + '/>'
          + '<path d="' + P(['M', -6, 8, 'Q', 0, 14, 6, 8]) + '" ' + st(2.4) + '/>'; break;
        case 'sad': e = dot(-10).replace('ry="' + k(5.6), 'ry="' + k(3.5)) + dot(10).replace('ry="' + k(5.6), 'ry="' + k(3.5))
          + '<path d="' + P(['M', -16, -7, 'L', -6, -9, 'M', 16, -7, 'L', 6, -9]) + '" ' + st(2.2) + '/>'
          + '<path d="' + P(['M', -6, 12, 'Q', 0, 7, 6, 12]) + '" ' + st(2.2) + '/>'; break;
        case 'shocked': e = '<circle cx="' + k(-10) + '" cy="0" r="' + k(6) + '" ' + st(2.6) + '/><circle cx="' + k(10) + '" cy="0" r="' + k(6) + '" ' + st(2.6) + '/>'
          + '<circle cx="' + k(-10) + '" cy="0" r="' + k(1.8) + '" fill="' + ink + '"/><circle cx="' + k(10) + '" cy="0" r="' + k(1.8) + '" fill="' + ink + '"/>'
          + '<ellipse cx="0" cy="' + k(11) + '" rx="' + k(3) + '" ry="' + k(3.6) + '" ' + st(2.2) + '/>'; break;
        case 'angry': e = '<path d="' + P(['M', -16, -5, 'L', -4, 1, 'L', -16, 3, 'Z', 'M', 16, -5, 'L', 4, 1, 'L', 16, 3, 'Z']) + '" fill="' + ink + '"/>'
          + '<path d="' + P(['M', -8, 12, 'L', -4, 9, 'L', 0, 12, 'L', 4, 9, 'L', 8, 12]) + '" ' + st(2.2) + '/>'; break;
        case 'thinking': e = dot(-10) + '<path d="' + P(['M', 5, 0, 'Q', 10, -4, 15, 0]) + '" ' + st(3) + '/>'
          + '<path d="' + P(['M', -4, 11, 'L', 5, 9]) + '" ' + st(2.2) + '/>'; break;
        case 'smug': e = '<path d="' + P(['M', -15, 1, 'Q', -10, -3, -5, 1, 'M', 5, 1, 'Q', 10, -3, 15, 1]) + '" ' + st(3.2) + '/>'
          + '<path d="' + P(['M', -5, 9, 'Q', 2, 14, 8, 6]) + '" ' + st(2.4) + '/>'; break;
        default: e = dot(-10) + dot(10)
          + '<circle cx="' + k(-8.6) + '" cy="' + k(-2.2) + '" r="' + k(1.4) + '" fill="#fff"/><circle cx="' + k(11.4) + '" cy="' + k(-2.2) + '" r="' + k(1.4) + '" fill="#fff"/>'
          + '<path d="' + P(['M', -4, 10, 'Q', 0, 12.5, 4, 10]) + '" ' + st(2.2) + '/>';
      }
      return '<g filter="url(#cm-glow)">' + e + '</g>';
    }

    const irisUrl = irisFill(iris);
    // 動漫眼：眼白＋漸層虹膜＋瞳孔＋雙反光＋上睫毛
    const eye = (x, dx, dy, big) => {
      const out2 = x < 0 ? -1 : 1;   // 外側方向
      const ir = big ? [2.6, 3.2] : [5.1, 6.9];
      let g = '<ellipse cx="' + k(x) + '" cy="' + k(0.6) + '" rx="' + k(6.6) + '" ry="' + k(8.4) + '" fill="#fff"/>';
      g += '<ellipse cx="' + k(x + dx) + '" cy="' + k(dy + 1.4) + '" rx="' + k(ir[0]) + '" ry="' + k(ir[1]) + '" fill="' + (big ? ink : irisUrl) + '"/>';
      if (!big) {
        g += '<ellipse cx="' + k(x + dx) + '" cy="' + k(dy + 2) + '" rx="' + k(2.3) + '" ry="' + k(3.2) + '" fill="#0d1020"/>';
        g += '<ellipse cx="' + k(x + dx - 1.9) + '" cy="' + k(dy - 2.2) + '" rx="' + k(2.1) + '" ry="' + k(2.7) + '" fill="#fff"/>';
        g += '<circle cx="' + k(x + dx + 2.1) + '" cy="' + k(dy + 4.2) + '" r="' + k(1.05) + '" fill="#fff" opacity=".95"/>';
      } else {
        g += '<circle cx="' + k(x + dx - 0.8) + '" cy="' + k(dy) + '" r="' + k(0.9) + '" fill="#fff"/>';
      }
      // 上睫毛（外側微翹）
      g += '<path d="' + P(['M', x - 7 * out2, 2, 'Q', x - 6.4 * out2, -8.6, x, -8.6, 'Q', x + 6.2 * out2, -8.6, x + 7.6 * out2, -1.2, 'L', x + 9.4 * out2, -3.4]) + '" ' + st(2.5) + '/>';
      g += '<path d="' + P(['M', x - 4.4, 8.6, 'Q', x, 10, x + 4.4, 8.6]) + '" ' + st(1.1) + ' opacity=".45"/>';
      return g;
    };
    const lid = (x, inner, outer) => {
      const sgn = x < 0 ? 1 : -1;
      const xi = x + sgn * 7.6, xo = x - sgn * 7.6;
      return '<path d="' + P(['M', xo - sgn * 1, -10, 'L', xi + sgn * 1, -10, 'L', xi + sgn * 1, inner, 'L', xo - sgn * 1, outer, 'Z']) + '" fill="' + skin + '"/>'
        + '<path d="' + P(['M', xo - sgn * 1, outer, 'L', xi, inner]) + '" ' + st(2.4) + '/>';
    };
    const brow = (d, w) => '<path d="' + P(d) + '" ' + st(w || 2.2) + '/>';
    const blush = '<g filter="url(#cm-blur)"><ellipse cx="' + k(-15.5) + '" cy="' + k(9) + '" rx="' + k(5) + '" ry="' + k(2.8) + '" fill="#ff6f91" opacity=".55"/>'
      + '<ellipse cx="' + k(15.5) + '" cy="' + k(9) + '" rx="' + k(5) + '" ry="' + k(2.8) + '" fill="#ff6f91" opacity=".55"/></g>';
    const openMouth = (d, tongueY) => '<path d="' + P(d) + '" fill="#5b1626" ' + st(1.6) + '/>'
      + '<ellipse cx="0" cy="' + k(tongueY) + '" rx="' + k(3.4) + '" ry="' + k(1.9) + '" fill="#ff8a9e"/>';
    let mouth = '';
    switch (expr) {
      case 'happy':
        out += '<path d="' + P(['M', -16, 3, 'Q', -10.5, -8, -5, 3, 'M', 5, 3, 'Q', 10.5, -8, 16, 3]) + '" ' + st(2.8) + '/>';
        out += brow(['M', -15, -13, 'Q', -10, -16, -5, -14, 'M', 5, -14, 'Q', 10, -16, 15, -13]);
        mouth = openMouth(['M', -7, m(10), 'Q', 0, m(20), 7, m(10), 'Q', 0, m(12), -7, m(10), 'Z'], m(15.4));
        out += blush; break;
      case 'sad':
        out += eye(-10, 0, 2) + eye(10, 0, 2);
        out += brow(['M', -16, -9, 'Q', -11, -12, -5, -15, 'M', 16, -9, 'Q', 11, -12, 5, -15]);
        mouth = '<path d="' + P(['M', -5.5, m(15), 'Q', 0, m(10), 5.5, m(15)]) + '" ' + st(2.2) + '/>';
        out += '<path d="' + P(['M', 12.5, 8, 'Q', 16.5, 14.5, 13.5, 17.5, 'Q', 9.5, 15, 12.5, 8, 'Z']) + '" fill="#9be3ff" stroke="#3b82f6" stroke-width="' + k(0.9) + '"/>';
        break;
      case 'shocked':
        out += eye(-10, 0, 0, true) + eye(10, 0, 0, true);
        out += brow(['M', -16, -17, 'Q', -11, -21, -5, -18, 'M', 5, -18, 'Q', 11, -21, 16, -17]);
        mouth = openMouth(['M', -4.4, m(14), 'Q', -4.4, m(8), 0, m(8), 'Q', 4.4, m(8), 4.4, m(14), 'Q', 4.4, m(20), 0, m(20), 'Q', -4.4, m(20), -4.4, m(14), 'Z'], m(17.5));
        out += '<path d="' + P(['M', 21, -15, 'Q', 25, -8.5, 22, -5.5, 'Q', 18, -7.5, 21, -15, 'Z']) + '" fill="#c9f0ff" stroke="#3b82f6" stroke-width="' + k(0.9) + '"/>';
        out += '<path d="' + P(['M', -22, -6, 'l', -4, -2, 'M', -22, -1, 'l', -5, 0, 'M', 22, -1, 'l', 5, 0]) + '" ' + st(1.4) + ' opacity=".6"/>';
        break;
      case 'angry':
        out += eye(-10, 1, 1.6) + eye(10, -1, 1.6) + lid(-10, -0.5, -7.5) + lid(10, -0.5, -7.5);
        out += brow(['M', -17, -15, 'L', -4, -8.5, 'M', 17, -15, 'L', 4, -8.5], 3);
        mouth = '<path d="' + P(['M', -7, m(10), 'L', 7, m(10), 'Q', 7, m(16.5), 0, m(16.5), 'Q', -7, m(16.5), -7, m(10), 'Z']) + '" fill="#fff" ' + st(1.8) + '/>'
          + '<path d="' + P(['M', -6.5, m(13), 'L', 6.5, m(13)]) + '" ' + st(1) + '/>';
        out += '<g stroke="' + UP + '" stroke-width="' + k(2.2) + '" stroke-linecap="round" fill="none"><path d="' + P(['M', 18, -25, 'q', 3, 3, 0, 6, 'M', 24, -23, 'q', -3, 3, 0, 6, 'M', 17, -16, 'q', 3, -3, 6, 0, 'M', 19, -28, 'q', 3, 3, 6, 0]) + '"/></g>';
        break;
      case 'thinking':
        out += eye(-10, 1.4, -2) + eye(10, 1.4, -2);
        out += brow(['M', -15, -12.5, 'L', -5, -12]) + brow(['M', 5, -16, 'Q', 10, -20, 15, -16]);
        mouth = '<path d="' + P(['M', -5, m(12), 'Q', -2, m(9.5), 1, m(12), 'T', 6, m(11)]) + '" ' + st(2.1) + '/>';
        out += '<g fill="#fff3b0" opacity=".95"><circle cx="' + k(22) + '" cy="' + k(-17) + '" r="' + k(1.8) + '"/><circle cx="' + k(26.5) + '" cy="' + k(-23) + '" r="' + k(2.4) + '"/><circle cx="' + k(32) + '" cy="' + k(-30) + '" r="' + k(3) + '"/></g>';
        break;
      case 'smug':
        out += eye(-10, 1.2, 1.6) + eye(10, 1.2, 1.6) + lid(-10, -1, -1) + lid(10, -1, -1);
        out += brow(['M', -15, -11, 'Q', -10, -14, -5, -12]) + brow(['M', 5, -14.5, 'Q', 10, -18, 15, -14.5]);
        mouth = '<path d="' + P(['M', -5.5, m(11), 'Q', 2, m(16), 8, m(7.5)]) + '" ' + st(2.3) + '/>';
        out += blush; break;
      default:
        out += eye(-10, 0.4, 0) + eye(10, 0.4, 0);
        out += brow(['M', -15, -13, 'Q', -10, -15, -5, -13.5, 'M', 5, -13.5, 'Q', 10, -15, 15, -13]);
        mouth = '<path d="' + P(['M', -4.5, m(11.5), 'Q', 0, m(14.5), 4.5, m(11.5)]) + '" ' + st(2.1) + '/>';
        out += blush.replace(/opacity="\.55"/g, 'opacity=".3"');
    }
    return out + (o.noMouth ? '' : mouth);
  }

  /* ── 手腳 ── */
  const POSE = {
    neutral: [[6, 14], [5, 25]], happy: [[11, -10], [15, -24]], shocked: [[15, -6], [23, -16]],
    sad: [[3, 14], [1, 25]], angry: [[15, 9], [3, 18]],
  };
  function arms(expr, sx, sy, col, hand, opt) {
    opt = opt || {};
    const w = opt.w || 10;
    const seg = (x0, y0, cx, cy, x1, y1) => {
      const d = 'M' + x0 + ',' + y0 + ' Q' + cx + ',' + cy + ' ' + x1 + ',' + y1;
      return '<path d="' + d + '" fill="none" stroke="' + LINE + '" stroke-width="' + w + '" stroke-linecap="round"/>'
        + '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (w - 3.6) + '" stroke-linecap="round"/>'
        + (opt.wing
          ? '<path d="M' + x1 + ',' + (y1 - 4) + ' q' + (x1 > x0 ? 9 : -9) + ',1 ' + (x1 > x0 ? 11 : -11) + ',6 q' + (x1 > x0 ? -6 : 6) + ',2 ' + (x1 > x0 ? -11 : 11) + ',1 z" fill="' + hand + '" ' + ol(1.6) + '/>'
          : '<circle cx="' + x1 + '" cy="' + y1 + '" r="5.4" fill="' + hand + '" ' + ol(1.6) + '/><circle cx="' + (x1 - 1.6) + '" cy="' + (y1 - 1.8) + '" r="1.6" fill="#fff" opacity=".7"/>');
    };
    let o = '';
    if (expr === 'thinking') {
      o += seg(-sx, sy, -sx - 6, sy + 14, -sx - 5, sy + 25);
      o += seg(sx, sy, sx + 12, sy + 12, opt.chinX || 12, opt.chinY || sy - 8);
    } else if (expr === 'smug') {
      o += seg(-sx, sy, -sx - 3, sy + 16, 9, sy + 12);
      o += seg(sx, sy, sx + 3, sy + 16, -9, sy + 13);
    } else {
      const p = POSE[expr] || POSE.neutral;
      o += seg(-sx, sy, -sx - p[0][0], sy + p[0][1], -sx - p[1][0], sy + p[1][1]);
      o += seg(sx, sy, sx + p[0][0], sy + p[0][1], sx + p[1][0], sy + p[1][1]);
    }
    return o;
  }
  const legs = (col, shoe, w) => {
    w = w || 11;
    const leg = (x) => '<rect x="' + x + '" y="-19" width="' + w + '" height="16" rx="' + (w / 2.2) + '" fill="' + col + '" ' + ol(1.7) + '/>';
    const foot = (x) => '<path d="M' + (x - w / 2 - 3) + ',-1 Q' + (x - w / 2 - 3) + ',-8 ' + x + ',-8 Q' + (x + w / 2 + 4) + ',-8 ' + (x + w / 2 + 4) + ',-1 Z" fill="' + (shoe || col) + '" ' + ol(1.7) + '/>'
      + '<ellipse cx="' + (x - 1) + '" cy="-5.6" rx="' + (w / 3) + '" ry="1.2" fill="#fff" opacity=".45"/>';
    return leg(-4 - w) + leg(4) + foot(-4 - w / 2) + foot(4 + w / 2);
  };
  // 胸章、徽章包在 <g class="ov"> 裡：AI 版角色會改用向量疊在 3D 角色上（AI 常把小圖示畫掉或畫歪）
  const pin = (x, y, col, up) => '<g class="ov"><circle cx="' + x + '" cy="' + y + '" r="6.4" fill="' + G(col) + '" ' + ol(1.4) + '/>'
    + '<path d="' + (up ? 'M' + (x - 3) + ',' + (y + 2) + ' L' + x + ',' + (y - 2.6) + ' L' + (x + 3) + ',' + (y + 2) : 'M' + (x - 3) + ',' + (y - 2) + ' L' + x + ',' + (y + 2.6) + ' L' + (x + 3) + ',' + (y - 2)) + '" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<circle cx="' + (x - 2) + '" cy="' + (y - 2.6) + '" r="1.3" fill="#fff" opacity=".7"/></g>';
  const badge = (y, col, txt) => '<g class="ov"><rect x="-15" y="' + y + '" width="30" height="12.5" rx="6.25" fill="' + G(col) + '" ' + ol(1.4) + '/>'
    + '<rect x="-12" y="' + (y + 1.6) + '" width="24" height="3" rx="1.5" fill="#fff" opacity=".35"/>'
    + '<text x="0" y="' + (y + 9.4) + '" text-anchor="middle" font-size="8.2" font-weight="900" fill="#fff" letter-spacing=".6">' + txt + '</text></g>';
  const GLOVE = '#ffffff';

  /* ── 角色：原點在腳底中央，高約 128 ── */
  const CHARS = {
    bull: { name: '牛牛', line: '#7a1d33', draw: (x) =>
      legs(G('bull'), '#5a2a22')
      + el(0, -37, 24, 23, G('bull')) + el(0, -33, 14.5, 14, G('cream'), '') + shade(0, -55, 18, 4, .22)
      + pin(13, -43, 'red', true)
      + arms(x, 21, -48, G('bull'), GLOVE)
      + pa('M-21,-101 Q-40,-103 -45,-126 Q-37,-121 -31,-118 Q-24,-112 -13,-112 Z', G('horn')) + pa('M21,-101 Q40,-103 45,-126 Q37,-121 31,-118 Q24,-112 13,-112 Z', G('horn'))
      + '<path d="M-33,-111 l3,-4 M-38,-116 l3,-4 M33,-111 l-3,-4 M38,-116 l-3,-4" stroke="' + LINE + '" stroke-opacity=".35" stroke-width="1.2"/>'
      + el(-33, -91, 10.5, 5.6, G('bull'), ol(1.7) + ' transform="rotate(-24 -33 -91)"') + el(33, -91, 10.5, 5.6, G('bull'), ol(1.7) + ' transform="rotate(24 33 -91)"')
      + el(-33, -91, 6, 2.6, '#ffb3c1', 'transform="rotate(-24 -33 -91)"') + el(33, -91, 6, 2.6, '#ffb3c1', 'transform="rotate(24 33 -91)"')
      + el(0, -83, 32, 29, G('bull'))
      + pa('M-10,-108 Q-6,-121 0,-111 Q4,-122 9,-109 Q13,-117 14,-106', G('bull'), ol(1.6))
      + el(0, -64, 18, 11, G('cream'), ol(1.7))
      + el(-6, -66.5, 2.3, 3.1, '#a23b54', '') + el(6, -66.5, 2.3, 3.1, '#a23b54', '')
      + '<path d="M-5,-55 Q0,-49 5,-55" fill="none" stroke="#e2b23c" stroke-width="2.4" stroke-linecap="round"/>'
      + gloss(-14, -100, 9, 4.2) + rim('M24,-98 Q31,-88 30,-76')
      + '<g transform="translate(0,-88)">' + face(x, { s: 0.86, iris: '#c2410c', skin: '#ff7d93', my: 19 }) + '</g>' },

    bear: { name: '熊熊', line: '#0b4a37', draw: (x) =>
      legs(G('bear'), '#0b4a37')
      + el(0, -37, 25, 24, G('bear')) + el(0, -33, 15.5, 15, G('cream'), '') + shade(0, -55, 18, 4, .22)
      + pin(13, -43, 'green', false)
      + arms(x, 22, -48, G('bear'), GLOVE)
      + el(-23, -106, 10.5, 10.5, G('bear')) + el(23, -106, 10.5, 10.5, G('bear'))
      + el(-23, -106, 5.4, 5.4, '#ffd0dc', '') + el(23, -106, 5.4, 5.4, '#ffd0dc', '')
      + el(0, -83, 33, 29, G('bear'))
      + pa('M-24,-60 Q0,-50 24,-60 L22,-52 Q0,-43 -22,-52 Z', G('scarf'), ol(1.6)) + pa('M10,-54 l8,12 l-9,1 Z', G('scarf'), ol(1.5))
      + el(0, -68, 13.5, 9, G('cream'), ol(1.6))
      + el(0, -72, 5.2, 3.6, '#10202a', '') + el(-1.6, -73.3, 1.8, 1, '#fff', 'opacity=".9"')
      + gloss(-15, -100, 9, 4.2) + rim('M25,-97 Q32,-87 31,-74')
      + '<g transform="translate(0,-89)">' + face(x, { s: 0.86, iris: '#3f2a1a', skin: '#3fd6a0', my: 17 }) + '</g>' },

    hawk: { name: '鷹派', line: '#3b2414', draw: (x) =>
      '<path d="M-9,-19 v12 M9,-19 v12" stroke="#d08100" stroke-width="4" stroke-linecap="round"/>'
      + '<path d="M-15,-1 l4,-7 l3,7 l3,-7 l3,7 M3,-1 l3,-7 l3,7 l3,-7 l4,7" fill="#ffc533" ' + ol(1.4) + '/>'
      + el(0, -40, 23, 26, G('hawk')) + pa('M-12,-60 Q0,-50 12,-60 Q14,-33 0,-19 Q-14,-33 -12,-60Z', G('white'), ol(1.5))
      + '<path d="M-6,-46 l6,4 l6,-4 M-6,-37 l6,4 l6,-4" fill="none" stroke="#a9b3c9" stroke-width="1.4" stroke-linecap="round"/>'
      + pa('M-3,-61 L3,-61 L4.5,-45 L0,-39 L-4.5,-45 Z', G('red'), ol(1.3))
      + arms(x, 20, -53, G('hawk'), G('hawk'), { wing: true, w: 12 })
      + pa('M-19,-102 L-31,-113 L-15,-108 L-18,-123 L-5,-110 L0,-126 L6,-110 L17,-121 L15,-106 L29,-112 L19,-99Z', G('hawk'), ol(1.7))
      + el(0, -85, 28, 26, G('white'))
      + pa('M-8,-77 Q0,-86 12,-77 Q12,-65 2,-60 Q5,-67 -8,-72 Z', G('beak'), ol(1.7)) + el(4, -77, 1.6, 1, '#8a5200', '')
      + gloss(-13, -100, 8, 3.8) + rim('M22,-98 Q28,-90 27,-80')
      + '<g transform="translate(0,-89)">' + face(x === 'happy' ? 'smug' : x, { s: 0.8, iris: '#f59e0b', skin: '#f3f5fb', noMouth: true }) + '</g>'
      + badge(-31, 'red', '升息') },

    dove: { name: '鴿派', line: '#4a5578', draw: (x) =>
      '<path d="M-7,-19 v13 M7,-19 v13" stroke="#fb7185" stroke-width="3.4" stroke-linecap="round"/>'
      + el(-8, -3, 5.4, 2.6, '#fb7185', ol(1.3)) + el(8, -3, 5.4, 2.6, '#fb7185', ol(1.3))
      + el(0, -38, 23, 25, G('white')) + shade(0, -57, 16, 4, .15)
      + arms(x, 20, -51, G('white'), G('white'), { wing: true, w: 12 })
      + pa('M-3,-107 Q-9,-120 1,-122 Q-1,-114 6,-109', G('white'), ol(1.6))
      + el(0, -83, 27, 25.5, G('white'))
      + pa('M-14,-60 Q0,-54 14,-60 L12,-55 Q0,-50 -12,-55Z', '#60a5fa', ol(1.4)) + pa('M0,-57 l-8,-5 l0,9 z M0,-57 l8,-5 l0,9 z', '#60a5fa', ol(1.3))
      + pa('M-5,-75 L0,-68 L5,-75 Q0,-78 -5,-75Z', G('beak'), ol(1.5))
      + '<path d="M18,-101 Q30,-109 38,-123" fill="none" stroke="#3f6212" stroke-width="2" stroke-linecap="round"/>'
      + el(26, -109, 5.5, 2.5, '#84cc16', ol(1.2) + ' transform="rotate(-40 26 -109)"') + el(33, -116, 5.5, 2.5, '#a3e635', ol(1.2) + ' transform="rotate(20 33 -116)"')
      + el(37.5, -124, 5, 2.3, '#84cc16', ol(1.2) + ' transform="rotate(-50 37.5 -124)"')
      + gloss(-12, -98, 8, 3.8) + rim('M21,-96 Q27,-88 26,-78')
      + '<g transform="translate(0,-87)">' + face(x, { s: 0.78, iris: '#6366f1', skin: '#f3f5fb', noMouth: true }) + '</g>'
      + badge(-31, 'green', '降息') },

    investor: { name: '小散', line: '#3b2a2a', draw: (x) =>
      legs('#3a4663', '#f4f6fb', 10)
      + pa('M-23,-19 Q-24,-48 -13,-55 Q0,-59 13,-55 Q24,-48 23,-19 Z', G('hoodie'))
      + pa('M-16,-56 Q0,-49 16,-56 Q12,-62 0,-62 Q-12,-62 -16,-56Z', '#2f6fe0', ol(1.4))
      + '<path d="M-5,-55 q-1,7 0,11 M5,-55 q1,7 0,11" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="-5" cy="-43" r="1.6" fill="#fff"/><circle cx="5" cy="-43" r="1.6" fill="#fff"/>'
      + '<path d="M-12,-29 Q0,-26 12,-29" stroke="' + LINE + '" stroke-opacity=".4" stroke-width="1.3" fill="none"/>'
      + arms(x, 19, -49, G('hoodie'), G('skin'), { chinX: 10, chinY: -60 })
      + el(-30, -81, 4.8, 6.4, G('skin'), ol(1.6)) + el(30, -81, 4.8, 6.4, G('skin'), ol(1.6))
      + el(0, -84, 31, 30, G('skin')) + shade(0, -56, 16, 3.5, .18)
      + pa('M-32,-82 Q-36,-118 0,-119 Q35,-118 32,-82 Q30,-98 20,-101 Q22,-92 13,-90 Q10,-101 1,-100 Q2,-93 -8,-91 Q-7,-99 -16,-99 Q-26,-96 -32,-82 Z', G('hair'), ol(1.8))
      + '<path d="M-20,-109 Q-2,-117 18,-110" stroke="#9fb4e6" stroke-opacity=".55" stroke-width="3.2" fill="none" stroke-linecap="round"/>'
      + '<path d="M2,-118 Q5,-130 15,-128" fill="none" stroke="' + LINE + '" stroke-width="2.2" stroke-linecap="round"/>'
      + '<g transform="translate(0,-80)">' + face(x, { s: 0.84, iris: '#8b5a2b', skin: '#ffdcc2' }) + '</g>'
      + '<g fill="#cfeaff" fill-opacity=".12" stroke="#2a2f45" stroke-width="1.5"><circle cx="-8.4" cy="-80" r="8.6"/><circle cx="8.4" cy="-80" r="8.6"/></g>'
      + '<path d="M-14,-84 l4,-3 M3,-84 l4,-3" stroke="#fff" stroke-width="1.4" opacity=".7" stroke-linecap="round"/>'
      + '<path d="M0.2,-81 Q0,-82.6 -0.2,-81" stroke="#2a2f45" stroke-width="1.5"/>' },

    banker: { name: '央行', line: '#2a2f45', draw: (x) =>
      legs('#232a42', '#0c0f1c', 10)
      + pa('M-24,-19 Q-25,-48 -13,-55 Q0,-59 13,-55 Q25,-48 24,-19 Z', G('suit'))
      + pa('M-9,-57 L0,-38 L9,-57 Z', '#fff', ol(1.3)) + pa('M-2.8,-55 L2.8,-55 L4.2,-36 L0,-31 L-4.2,-36 Z', G('tie'), ol(1.2))
      + '<path d="M-9,-57 L-2.5,-33 M9,-57 L2.5,-33" stroke="#4b5675" stroke-width="1.8" fill="none"/>'
      + '<g transform="translate(-14,-45)"><path d="M-4,-1 L0,-4 L4,-1Z" fill="#fbbf24"/><path d="M-3,0 v4 M0,0 v4 M3,0 v4" stroke="#fbbf24" stroke-width="1.1"/></g>'
      + arms(x, 20, -49, G('suit'), G('skin'), { chinX: 10, chinY: -62 })
      + el(-29, -81, 4.8, 6.4, G('skin'), ol(1.6)) + el(29, -81, 4.8, 6.4, G('skin'), ol(1.6))
      + el(0, -84, 30, 30, G('skin')) + shade(0, -56, 15, 3.5, .18)
      + pa('M-31,-86 Q-31,-115 0,-115 Q31,-115 31,-86 Q29,-101 16,-104 Q-6,-108 -20,-101 Q-28,-96 -31,-86 Z', G('silver'), ol(1.7))
      + '<path d="M-14,-109 Q2,-113 16,-107" stroke="#fff" stroke-width="3" opacity=".8" fill="none" stroke-linecap="round"/>'
      + '<g transform="translate(0,-82)">' + face(x, { s: 0.8, iris: '#475569', skin: '#ffdcc2', my: 4 }) + '</g>'
      + '<path d="M-17,-78 H-2 M2,-78 H17" stroke="#2a2f45" stroke-width="1.6"/><path d="M-17,-78 Q-9,-72 -2,-78 M2,-78 Q9,-72 17,-78" fill="#cfeaff" fill-opacity=".18" stroke="#2a2f45" stroke-width="1.5"/>'
      + pa('M-10,-70 Q-5,-75 0,-71.5 Q5,-75 10,-70 Q5,-66.5 0,-69 Q-5,-66.5 -10,-70Z', G('silver'), ol(1.4)) },

    robot: { name: 'AI', line: '#2c4a7a', draw: (x) =>
      legs(G('robo'), G('roboBlue'), 10)
      + el(0, -38, 22, 22, G('robo')) + shade(0, -58, 16, 4, .16)
      + '<circle cx="0" cy="-37" r="8" fill="#0b1d5e" ' + ol(1.5) + '/><circle cx="0" cy="-37" r="4.6" fill="' + CY + '" filter="url(#cm-glow)"/>'
      + '<path d="M-13,-25 Q0,-20 13,-25" stroke="' + LINE + '" stroke-opacity=".35" stroke-width="1.2" fill="none"/>'
      + arms(x, 21, -48, G('robo'), G('robo'), { chinX: 12, chinY: -62 })
      + '<path d="M0,-113 V-122" stroke="' + LINE + '" stroke-width="2"/><circle cx="0" cy="-124.5" r="4.2" fill="' + G('roboBlue') + '" ' + ol(1.4) + '/>'
      + el(-34, -86, 6, 10, G('roboBlue'), ol(1.6)) + el(34, -86, 6, 10, G('roboBlue'), ol(1.6))
      + el(0, -85, 34, 29.5, G('robo'))
      + '<path d="M-14,-112 Q-10,-102 -12,-96 M14,-112 Q10,-102 12,-96" stroke="' + LINE + '" stroke-opacity=".3" stroke-width="1.3" fill="none"/>'
      + '<rect x="-27" y="-98" width="54" height="27" rx="13.5" fill="' + G('visor') + '" ' + ol(1.6) + '/>'
      + '<path d="M-20,-93 Q-8,-97 6,-94" stroke="#fff" stroke-opacity=".4" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      + gloss(-16, -103, 8, 3.6, -20, .8) + rim('M27,-103 Q33,-94 32,-80')
      + '<g transform="translate(0,-84.5)">' + face(x, { s: 0.68, screen: true, ink: '#7ff3ff' }) + '</g>' },

    oil: { name: '油桶', line: '#1b1f2e', draw: (x) =>
      legs(G('dark'), '#0c0f1c', 9)
      + arms(x, 28, -60, G('dark'), GLOVE, { chinX: 12, chinY: -54 })
      + '<rect x="-29" y="-104" width="58" height="90" rx="9" fill="' + G('barrel') + '" ' + ol() + '/>'
      + '<rect x="-29" y="-92" width="58" height="5.5" fill="' + G('orange') + '" ' + ol(1.4) + '/>'
      + '<rect x="-29" y="-30" width="58" height="5.5" fill="' + G('orange') + '" ' + ol(1.4) + '/>'
      + '<rect x="-21" y="-80" width="42" height="44" rx="9" fill="' + G('label') + '" ' + ol(1.6) + '/>'
      + '<text x="0" y="-17.5" text-anchor="middle" font-size="7.4" font-weight="900" fill="#ffb366" letter-spacing="1.2">CRUDE</text>'
      + '<rect x="-24" y="-100" width="5" height="62" rx="2.5" fill="#fff" opacity=".16"/>'
      + pa('M-26,-104 Q-26,-122 0,-123 Q26,-122 26,-104 Z', G('hat'), ol(1.7)) + pa('M-32,-104 H32 Q32,-99 28,-99 H-28 Q-32,-99 -32,-104 Z', G('hat'), ol(1.6))
      + '<path d="M0,-123 V-105" stroke="' + LINE + '" stroke-opacity=".35" stroke-width="1.4"/>' + gloss(-12, -116, 7, 3)
      + pa('M27,-88 Q31,-80 27,-76 Q23,-80 27,-88Z', '#141826', ol(1.2))
      + '<g transform="translate(0,-61)">' + face(x, { s: 0.7, iris: '#9a3412', skin: '#fff0c2' }) + '</g>' },

    chip: { name: '晶片', line: '#2e1065', draw: (x) =>
      legs(G('chip'), '#1e0b5c', 10)
      + arms(x, 35, -60, G('chip'), GLOVE, { chinX: 14, chinY: -58 })
      + [-90, -76, -62, -48, -34].map(y => '<rect x="-41" y="' + y + '" width="7" height="4.6" rx="1.4" fill="' + G('hat') + '" ' + ol(1) + '/><rect x="34" y="' + y + '" width="7" height="4.6" rx="1.4" fill="' + G('hat') + '" ' + ol(1) + '/>').join('')
      + [-22, -8, 6, 20].map(xx => '<rect x="' + (xx - 2.3) + '" y="-110" width="4.6" height="7" rx="1.4" fill="' + G('hat') + '" ' + ol(1) + '/>').join('')
      + '<rect x="-35" y="-104" width="70" height="88" rx="14" fill="' + G('chip') + '" ' + ol() + '/>'
      + '<path d="M-30,-26 h11 l4,-4 h9 M30,-26 h-9 l-4,4 M-30,-36 h6 M30,-40 h-6" stroke="#ddd6fe" stroke-opacity=".7" stroke-width="1.2" fill="none" filter="url(#cm-glow)"/>'
      + '<rect x="-25" y="-94" width="50" height="50" rx="10" fill="' + G('die') + '" ' + ol(1.6) + '/>'
      + '<text x="23" y="-22" text-anchor="end" font-size="7.6" font-weight="900" fill="#f5f3ff" letter-spacing="1">AI</text>'
      + gloss(-22, -98, 7, 2.6, -10, .7)
      + '<g transform="translate(0,-70)">' + face(x, { s: 0.76, iris: '#6d28d9', skin: '#f2eeff' }) + '</g>' },

    dollar: { name: '美元', line: '#7c4a03', draw: (x) =>
      legs(G('orange'), '#6b3a07', 9)
      + arms(x, 41, -60, G('orange'), GLOVE, { chinX: 16, chinY: -48 })
      + '<circle cx="0" cy="-60" r="44" fill="' + G('coin') + '" ' + ol(2.2) + '/>'
      + '<circle cx="0" cy="-60" r="38" fill="none" stroke="#c98a1e" stroke-width="1.6"/>'
      + '<circle cx="0" cy="-60" r="41" fill="none" stroke="#a8650c" stroke-opacity=".6" stroke-width="2.4" stroke-dasharray="1.6 3"/>'
      + '<text x="0" y="-78" text-anchor="middle" font-size="15" font-weight="900" fill="#a35f0a" stroke="#ffe9a8" stroke-width=".6">$</text>'
      + '<path d="M-31,-84 A39,39 0 0 1 -8,-97" stroke="#fff" stroke-opacity=".7" stroke-width="3.6" fill="none" stroke-linecap="round" filter="url(#cm-blur)"/>'
      + pa('M-15,-101 Q-15,-123 0,-123 Q15,-123 15,-101 Z', G('topHat'), ol(1.6) + ' transform="rotate(12 0 -101)"')
      + pa('M-22,-101 H22 Q22,-97 18,-97 H-18 Q-22,-97 -22,-101Z', G('topHat'), ol(1.5) + ' transform="rotate(12 0 -101)"')
      + '<rect x="-15" y="-107" width="30" height="4" fill="#fbbf24" transform="rotate(12 0 -101)"/>'
      + '<g transform="translate(0,-54)">' + face(x, { s: 0.88, iris: '#92400e', skin: '#ffc93a' }) + '</g>' },

    gold: { name: '金條', line: '#7a4a06', draw: (x) =>
      legs(G('orange'), '#6b3a07', 9)
      + arms(x, 38, -44, G('orange'), GLOVE, { chinX: 14, chinY: -40 })
      + pa('M-34,-74 L-26,-90 L26,-90 L34,-74 Z', '#fff6bf', ol(1.8))
      + pa('M-46,-16 L-34,-74 L34,-74 L46,-16 Z', G('bar'))
      + '<path d="M-30,-66 L-22,-66 L-35,-25 L-41,-25 Z" fill="#fff" opacity=".45" filter="url(#cm-blur)"/>'
      + '<text x="0" y="-22" text-anchor="middle" font-size="7.2" font-weight="900" fill="#8a5a06" letter-spacing="1.2">999.9</text>'
      + '<path d="M40,-96 l2,6 l6,2 l-6,2 l-2,6 l-2,-6 l-6,-2 l6,-2 Z M-44,-86 l1.4,4 l4,1.4 l-4,1.4 l-1.4,4 l-1.4,-4 l-4,-1.4 l4,-1.4 Z" fill="#fff6bf" filter="url(#cm-glow)"/>'
      + '<g transform="translate(0,-48)">' + face(x, { s: 0.84, iris: '#92400e', skin: '#ffd83d' }) + '</g>' },
  };
  function drawChar(name, expr) {
    const c = CHARS[name];
    LINE = c.line;
    const svg = '<g filter="url(#cm-drop)">' + c.draw(expr) + '</g>';
    LINE = '#141a2e';
    return svg;
  }

  /* ── 決定性亂數（同一天畫面固定） ── */
  function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

  /* ── 場景：高 240、寬 SW ── */
  function scene(name, trend, SW) {
    const c = trend === 'up' ? UP : trend === 'down' ? DN : '#fbbf24';
    const sky = trend === 'up' ? 'up' : trend === 'down' ? 'down' : 'flat';
    const ox = (SW - 300) / 2;
    let o = '<rect width="' + SW + '" height="240" fill="url(#cm-sky-' + sky + ')"/>';
    const R = rng(name.length * 97 + SW);
    const stars = Array.from({ length: Math.round(SW / 14) }, () => '<circle cx="' + (R() * SW).toFixed(0) + '" cy="' + (R() * 110 + 4).toFixed(0) + '" r="' + (R() < .2 ? 1.2 : .6) + '" fill="#e0e7ff" opacity="' + (.3 + R() * .5).toFixed(2) + '"/>').join('');
    let g = '';
    switch (name) {
      case 'market': {
        g += '<rect x="18" y="14" width="264" height="124" rx="10" fill="#050914" stroke="' + c + '" stroke-opacity=".55" stroke-width="1.5"/>';
        for (let i = 1; i < 6; i++) g += '<path d="M18,' + (14 + i * 20) + ' h264" stroke="#22314f" stroke-width=".6" stroke-dasharray="2 4"/>';
        const pts = [];
        for (let i = 0; i <= 14; i++) {
          const k = i / 14;
          const base = trend === 'up' ? 118 - k * 82 : trend === 'down' ? 36 + k * 80 : 76;
          pts.push([28 + k * 244, base + Math.sin(i * 1.7) * 8]);
        }
        pts.slice(0, -1).forEach((p, i) => {
          const q = pts[i + 1], col = q[1] < p[1] ? UP : DN;
          g += '<path d="M' + (p[0] + 8) + ',' + (Math.min(p[1], q[1]) - 5) + ' V' + (Math.max(p[1], q[1]) + 5) + '" stroke="' + col + '" stroke-opacity=".5"/>';
          g += '<rect x="' + (p[0] + 5) + '" y="' + Math.min(p[1], q[1]) + '" width="6" height="' + Math.max(2, Math.abs(q[1] - p[1])) + '" fill="' + col + '" opacity=".55"/>';
        });
        const line = pts.map(p => p[0].toFixed(0) + ',' + p[1].toFixed(0)).join(' ');
        g += '<polygon points="28,138 ' + line + ' 272,138" fill="' + c + '" opacity=".10"/>';
        g += '<polyline points="' + line + '" fill="none" stroke="' + c + '" stroke-width="2.6" stroke-linejoin="round" filter="url(#cm-glow)"/>';
        o += stars; break;
      }
      case 'city':
        o += stars;
        for (let x = -ox - 10, j = 0; x < 300 + ox + 10; x += 36, j++) {
          const h = 60 + ((j * 47) % 70);
          g += '<rect x="' + x + '" y="' + (150 - h) + '" width="34" height="' + h + '" fill="' + (j % 2 ? '#101a36' : '#0c1530') + '" stroke="#26365e" stroke-width=".8"/>';
          for (let y = 158 - h; y < 144; y += 12) g += '<rect x="' + (x + 6) + '" y="' + y + '" width="5" height="5" fill="' + ((y + j) % 3 ? '#fde68a' : CY) + '" opacity="' + ((y * 7 + j) % 5 ? .55 : .12) + '"/><rect x="' + (x + 22) + '" y="' + y + '" width="5" height="5" fill="#fde68a" opacity="' + ((y + j * 3) % 4 ? .45 : .1) + '"/>';
        }
        g += '<circle cx="246" cy="36" r="15" fill="#fef3c7" opacity=".9"/><circle cx="252" cy="32" r="13" fill="#1a1036" opacity=".95"/>';
        break;
      case 'bank':
        o += stars;
        g += '<path d="M36,62 L150,20 L264,62Z" fill="#1c2540" stroke="#fbbf24" stroke-width="1.6" stroke-opacity=".8"/><rect x="36" y="62" width="228" height="10" fill="#2a3556"/>';
        for (let i = 0; i < 6; i++) g += '<rect x="' + (50 + i * 38) + '" y="74" width="16" height="64" fill="#3a4870"/><rect x="' + (50 + i * 38) + '" y="74" width="5" height="64" fill="#fff" opacity=".08"/>';
        g += '<rect x="30" y="138" width="240" height="12" fill="#2a3556"/><circle cx="150" cy="47" r="9" fill="none" stroke="#fbbf24" stroke-width="1.4"/><text x="150" y="51" text-anchor="middle" font-size="10" font-weight="900" fill="#fbbf24">%</text>';
        break;
      case 'globe':
        o += stars;
        g += '<circle cx="150" cy="80" r="64" fill="#0b2545" stroke="' + CY + '" stroke-width="1.5" filter="url(#cm-glow)"/>'
          + '<ellipse cx="150" cy="80" rx="26" ry="64" fill="none" stroke="' + CY + '" stroke-opacity=".45"/><ellipse cx="150" cy="80" rx="48" ry="64" fill="none" stroke="' + CY + '" stroke-opacity=".3"/>'
          + '<path d="M86,80 h128 M94,48 h112 M94,112 h112" stroke="' + CY + '" stroke-opacity=".35"/>'
          + '<path d="M118,50 q16,-10 30,4 q-6,16 -24,11z M158,86 q20,-5 28,10 q-10,16 -30,5z M112,96 q10,-2 14,8 q-8,6 -16,0z" fill="#34d399" opacity=".6"/>'
          + '<path d="M40,40 Q150,-10 260,40" fill="none" stroke="#fbbf24" stroke-width="1.2" stroke-dasharray="3 4" opacity=".7"/>';
        break;
      case 'factory':
        o += stars;
        g += '<path d="M10,150 V92 L60,112 V92 L110,112 V92 L160,112 V150Z" fill="#1c2540" stroke="#3a4870"/>'
          + '<rect x="190" y="46" width="20" height="104" fill="#2a3556"/><rect x="226" y="66" width="20" height="84" fill="#2a3556"/>'
          + '<circle cx="200" cy="36" r="11" fill="#94a3b8" opacity=".4"/><circle cx="212" cy="20" r="15" fill="#94a3b8" opacity=".25"/><circle cx="236" cy="54" r="10" fill="#94a3b8" opacity=".35"/>';
        for (let i = 0; i < 3; i++) g += '<rect x="' + (22 + i * 50) + '" y="122" width="22" height="10" rx="2" fill="#fde68a" opacity=".7"/>';
        break;
      case 'port':
        o += stars + '<rect x="0" y="128" width="' + SW + '" height="22" fill="#0a2440"/>';
        g += '<path d="M36,128 L58,150 H232 L254,128Z" fill="#1c2540" stroke="#3a4870"/>';
        [[66, UP], [100, CY], [134, '#fbbf24'], [168, VI], [202, DN], [83, '#f472b6'], [117, UP], [151, CY], [185, '#fbbf24']].forEach(([x, col], i) => {
          const y = i < 5 ? 106 : 84;
          g += '<rect x="' + x + '" y="' + y + '" width="32" height="21" rx="1.5" fill="' + col + '" opacity=".8" stroke="#0b1220"/>'
            + '<path d="M' + (x + 8) + ',' + (y + 3) + ' v15 M' + (x + 16) + ',' + (y + 3) + ' v15 M' + (x + 24) + ',' + (y + 3) + ' v15" stroke="#000" stroke-opacity=".25"/>';
        });
        g += '<path d="M262,34 V128 M262,40 H206 M216,40 V66" stroke="#fbbf24" stroke-width="3"/>';
        break;
      default: // office
        o += '<rect width="' + SW + '" height="150" fill="#0a1226" opacity=".6"/>';
        g += '<rect x="22" y="22" width="114" height="70" rx="6" fill="#050914" stroke="' + CY + '" stroke-opacity=".6"/>'
          + '<rect x="164" y="22" width="114" height="70" rx="6" fill="#050914" stroke="' + VI + '" stroke-opacity=".6"/>'
          + '<polyline points="32,80 56,62 80,70 104,46 128,52" fill="none" stroke="' + c + '" stroke-width="2.4" filter="url(#cm-glow)"/>'
          + '<rect x="178" y="42" width="12" height="40" rx="2" fill="' + VI + '" opacity=".75"/><rect x="196" y="56" width="12" height="26" rx="2" fill="' + CY + '" opacity=".75"/><rect x="214" y="34" width="12" height="48" rx="2" fill="#fbbf24" opacity=".75"/><rect x="232" y="60" width="12" height="22" rx="2" fill="' + UP + '" opacity=".75"/>';
    }
    o += '<g transform="translate(' + ox.toFixed(1) + ',0)">' + g + '</g>';
    o += '<rect x="0" y="150" width="' + SW + '" height="90" fill="url(#cm-floor)"/><path d="M0,150 H' + SW + '" stroke="' + c + '" stroke-opacity=".35"/>';
    for (let i = -8; i <= 8; i++) o += '<path d="M' + SW / 2 + ',150 L' + (SW / 2 + i * 60) + ',240" stroke="#94a3b8" stroke-opacity=".07"/>';
    o += '<ellipse cx="' + SW / 2 + '" cy="190" rx="' + SW / 2 + '" ry="80" fill="url(#cm-spot)"/>';
    return o;
  }

  /* ── 效果層 ── */
  function fxLayer(fx, trend, SW, seed) {
    const R = rng(seed);
    const cx = SW / 2, cy = 118;
    if (fx === 'burst') {   // 集中線：取代背景
      const pal = trend === 'up' ? ['#7c1d12', '#fb923c', '#fed7aa'] : trend === 'down' ? ['#0c3a5a', '#38bdf8', '#bae6fd'] : ['#3b1d6e', '#c084fc', '#f5d0fe'];
      let o = '<rect width="' + SW + '" height="240" fill="' + pal[0] + '"/>';
      const n = 44, Rr = SW + 240;
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * Math.PI * 2, a1 = a0 + (Math.PI * 2 / n) * (0.35 + R() * 0.3);
        o += '<path d="M' + cx + ',' + cy + ' L' + (cx + Math.cos(a0) * Rr).toFixed(0) + ',' + (cy + Math.sin(a0) * Rr).toFixed(0) + ' L' + (cx + Math.cos(a1) * Rr).toFixed(0) + ',' + (cy + Math.sin(a1) * Rr).toFixed(0) + 'Z" fill="' + (i % 2 ? pal[1] : pal[2]) + '" opacity="' + (.35 + R() * .35).toFixed(2) + '"/>';
      }
      return o + '<radialGradient id="cm-bc' + seed + '"><stop offset="0" stop-color="' + pal[2] + '" stop-opacity=".95"/><stop offset=".45" stop-color="' + pal[2] + '" stop-opacity=".35"/><stop offset="1" stop-color="' + pal[2] + '" stop-opacity="0"/></radialGradient>'
        + '<ellipse cx="' + cx + '" cy="' + (cy + 20) + '" rx="' + (SW * 0.42) + '" ry="105" fill="url(#cm-bc' + seed + ')"/>'
        + '<rect x="0" y="196" width="' + SW + '" height="44" fill="#000" opacity=".25"/>';
    }
    if (fx === 'speed') {
      let o = '';
      for (let i = 0; i < 26; i++) {
        const y = R() * 200 + 10, x = R() * SW * 0.6, l = 40 + R() * SW * 0.5;
        o += '<path d="M' + x.toFixed(0) + ',' + y.toFixed(0) + ' h' + l.toFixed(0) + '" stroke="#fff" stroke-opacity="' + (.12 + R() * .25).toFixed(2) + '" stroke-width="' + (0.8 + R() * 2).toFixed(1) + '" stroke-linecap="round"/>';
      }
      return o;
    }
    if (fx === 'gloom') {
      let o = '<rect width="' + SW + '" height="240" fill="#071028" opacity=".55"/>';
      for (let i = 0; i < 40; i++) {
        const x = R() * (SW + 40), y = R() * 200;
        o += '<path d="M' + x.toFixed(0) + ',' + y.toFixed(0) + ' l-6,16" stroke="#93c5fd" stroke-opacity="' + (.2 + R() * .3).toFixed(2) + '" stroke-width="1"/>';
      }
      return o + '<g fill="#334155" opacity=".85"><ellipse cx="' + SW * 0.3 + '" cy="18" rx="60" ry="22"/><ellipse cx="' + SW * 0.55 + '" cy="10" rx="70" ry="24"/><ellipse cx="' + SW * 0.8 + '" cy="20" rx="56" ry="20"/></g>';
    }
    if (fx === 'sparkle') {
      let o = '';
      for (let i = 0; i < 14; i++) {
        const x = R() * SW, y = R() * 180 + 10, s = 3 + R() * 5;
        o += '<path d="M' + x.toFixed(0) + ',' + (y - s) + ' Q' + x.toFixed(0) + ',' + y + ' ' + (x + s).toFixed(0) + ',' + y + ' Q' + x.toFixed(0) + ',' + y + ' ' + x.toFixed(0) + ',' + (y + s) + ' Q' + x.toFixed(0) + ',' + y + ' ' + (x - s).toFixed(0) + ',' + y + ' Q' + x.toFixed(0) + ',' + y + ' ' + x.toFixed(0) + ',' + (y - s) + 'Z" fill="#fff8c4" opacity="' + (.5 + R() * .5).toFixed(2) + '" filter="url(#cm-glow)"/>';
      }
      return o;
    }
    return '';
  }

  /* ── 文字斷行（中文 1 字寬、英數約 0.56） ── */
  const unitOf = ch => /[%#@MW]/.test(ch) ? 0.9 : /[A-Z0-9$&]/.test(ch) ? 0.66 : /[\x00-\xff]/.test(ch) ? 0.52 : 1;
  function wrap(text, maxU, firstOffset) {
    const chars = Array.from(String(text || ''));
    const lines = []; let cur = '', u = firstOffset || 0;
    chars.forEach(ch => {
      const w = unitOf(ch);
      if (u + w > maxU && cur && !/[，。！？、…）」』：；,.!?)]/.test(ch)) { lines.push(cur); cur = ''; u = 0; }
      cur += ch; u += w;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  const units = s => Array.from(s).reduce((a, ch) => a + unitOf(ch), 0);
  function esc(x) {
    return String(x == null ? '' : x).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  /* ── 旁白框（格內左上） ── */
  function narration(topic, cap, SW, idx, inL, inR, inT) {
    const fs = 11.2, maxW = Math.min(SW - 16 - inL - inR, 270);
    const tagU = topic ? units(topic) * 0.9 + 1.4 : 0;
    const lines = wrap(cap, (maxW - 14) / fs, tagU + 1.6);
    const w = Math.min(maxW, Math.max(...lines.map((l, i) => units(l) + (i ? 0 : tagU + 1.6))) * fs + 14);
    const h = lines.length * (fs + 4) + 9;
    let o = '<g class="cm-nar"><rect x="7" y="7" width="' + w.toFixed(1) + '" height="' + h + '" rx="3" fill="#fffdf3" stroke="#141a2e" stroke-width="1.6"/>'
      + '<rect x="9.5" y="9.5" width="' + (w - 5).toFixed(1) + '" height="' + (h - 5) + '" rx="2" fill="none" stroke="#141a2e" stroke-opacity=".18"/>';
    let x0 = 14;
    o += '<circle cx="' + (x0 + fs * 0.55) + '" cy="' + (12 + fs * 0.5) + '" r="' + (fs * 0.62) + '" fill="#141a2e"/><text x="' + (x0 + fs * 0.55) + '" y="' + (12 + fs * 0.88) + '" text-anchor="middle" font-size="' + (fs * 0.9) + '" font-weight="900" fill="#fff">' + (idx + 1) + '</text>';
    x0 += fs * 1.6;
    if (topic) {
      const tw = units(topic) * fs * 0.9 + 8;
      o += '<rect x="' + x0 + '" y="' + (11 + 0.5) + '" width="' + tw.toFixed(1) + '" height="' + (fs + 1.5) + '" rx="' + ((fs + 1.5) / 2) + '" fill="#7c3aed"/>'
        + '<text x="' + (x0 + tw / 2).toFixed(1) + '" y="' + (12 + fs * 0.86) + '" text-anchor="middle" font-size="' + (fs * 0.86) + '" font-weight="800" fill="#fff">' + esc(topic) + '</text>';
    }
    lines.forEach((l, i) => {
      const x = i ? 14 : 14 + (tagU + 1.6) * fs;
      o += '<text x="' + x.toFixed(1) + '" y="' + (11 + fs + i * (fs + 4)) + '" font-size="' + fs + '" font-weight="700" fill="#141a2e">' + esc(l) + '</text>';
    });
    return { svg: '<g transform="translate(' + inL.toFixed(1) + ',' + inT.toFixed(1) + ')">' + o + '</g></g>', bottom: 7 + h + inT };
  }

  /* ── 對白框：say 圓角、shout 爆炸、think 雲朵 ── */
  function bubbleSVG(b, box, tx, ty) {
    const { x, y, w, h, lines, fs } = box;
    const st = 'fill="#fffef8" stroke="#141a2e" stroke-width="1.9" stroke-linejoin="round"';
    let shape = '';
    const cx = x + w / 2, cy = y + h / 2;
    if (b.style === 'shout') {
      const n = 22, pts = [];
      for (let i = 0; i < n * 2; i++) {
        const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.8 : 1.02;
        pts.push((cx + Math.cos(a) * (w / 2) * r).toFixed(1) + ',' + (cy + Math.sin(a) * (h / 2) * r).toFixed(1));
      }
      shape = '<polygon points="' + pts.join(' ') + '" ' + st + '/>';
    } else if (b.style === 'think') {
      shape = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + Math.min(h / 2, 16) + '" ' + st + '/>';
      for (let i = 0; i < Math.floor(w / 16); i++) shape += '<circle cx="' + (x + 10 + i * 16) + '" cy="' + y + '" r="7" ' + st + '/><circle cx="' + (x + 10 + i * 16) + '" cy="' + (y + h) + '" r="7" ' + st + '/>';
      shape += '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="' + Math.min(h / 2, 14) + '" fill="#fffef8"/>';
      const dx = tx - cx, dy = ty - (y + h);
      shape += '<circle cx="' + (cx + dx * 0.35).toFixed(1) + '" cy="' + (y + h + 9 + dy * 0.1).toFixed(1) + '" r="4" ' + st + '/><circle cx="' + (cx + dx * 0.6).toFixed(1) + '" cy="' + (y + h + 17 + dy * 0.2).toFixed(1) + '" r="2.6" ' + st + '/>';
    } else {
      const tb = Math.max(x + 12, Math.min(x + w - 12, tx));
      shape = '<path d="M' + (tb - 6) + ',' + (y + h - 1) + ' L' + tx.toFixed(1) + ',' + ty.toFixed(1) + ' L' + (tb + 6) + ',' + (y + h - 1) + '" ' + st + '/>'
        + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + Math.min(h / 2, 14) + '" ' + st + '/>'
        + '<path d="M' + (tb - 4.6) + ',' + (y + h - 1.6) + ' L' + (tb + 4.6) + ',' + (y + h - 1.6) + '" stroke="#fffef8" stroke-width="3"/>';
    }
    const col = b.style === 'shout' ? '#b91c1c' : '#141a2e';
    const ty0 = cy - (lines.length * (fs + 3.5) - 3.5) / 2;
    const txt = lines.map((l, i) => '<text x="' + cx.toFixed(1) + '" y="' + (ty0 + fs * 0.86 + i * (fs + 3.5)).toFixed(1) + '" text-anchor="middle" font-size="' + fs + '" font-weight="900" fill="' + col + '">' + esc(l) + '</text>').join('');
    return '<g class="cm-bub">' + shape + txt + '</g>';
  }

  /* ── 一格 ── */
  function panelSVG(p, idx, poly, seed, opt) {
    opt = opt || {};
    const xs = poly.map(q => q[0]), ys = poly.map(q => q[1]);
    const bx = Math.min(...xs), by = Math.min(...ys), bw = Math.max(...xs) - bx, bh = Math.max(...ys) - by;
    const SW = 240 * bw / bh, kk = 240 / bh;
    const [TL, TR, BR, BL] = poly, lp = (a, b, t) => a + (b - a) * t;
    const inL = (Math.max(TL[0], lp(TL[0], BL[0], .62)) - bx) * kk;
    const inR = (bx + bw - Math.min(TR[0], lp(TR[0], BR[0], .62))) * kk;
    const inT = (Math.max(TL[1], TR[1]) - by) * kk;
    const inLb = (Math.max(BL[0], lp(TL[0], BL[0], .62)) - bx) * kk;
    const inRb = (bx + bw - Math.min(BR[0], lp(TR[0], BR[0], .62))) * kk;
    const cast = (p.cast || []).filter(c => CHARS[c.char]).slice(0, 3);
    const n = cast.length;
    const SLOT = { left: Math.max(46 + inLb, SW * 0.24), center: (SW + inLb - inRb) / 2, right: Math.min(SW - 46 - inRb, SW * 0.76) };
    const used = {};
    cast.forEach((c, i) => {
      let pos = SLOT[c.pos] !== undefined ? c.pos : (n === 1 ? 'center' : ['left', 'right', 'center'][i]);
      if (used[pos]) pos = ['left', 'right', 'center'].find(k => !used[k]) || pos;
      used[pos] = true; c._x = SLOT[pos]; c._pos = pos;
    });
    if (n === 2 && cast.every(c => c._pos !== 'center') && SW > 380) { cast[0]._x = SW * 0.3; cast[1]._x = SW * 0.7; }

    const nar = narration(p.topic, p.caption, SW, idx, inL, inR, inT);
    // 對白框排版
    const fs = 12.2;
    const bubs = (p.bubbles || []).slice(0, 2);
    const avail = SW - inL - inR - 16;
    const boxes = bubs.map((b, i) => {
      const who = cast.find(c => c._pos === b.pos) || cast[i] || { _x: SW / 2 };
      const padW = b.style === 'shout' ? 30 : 0;
      const maxW = Math.min(bubs.length > 1 ? (avail - 8) / 2 : avail * 0.7, 190);
      let lines = wrap(b.text, Math.max(b.style === 'shout' ? 5.2 : 4.6, (maxW - 22 - padW) / fs));
      if (lines.length > 1) {   // 平均分配每行字數，避免最後一行只剩一個字
        const bal = Math.ceil(units(b.text) / lines.length) + 0.6;
        const l2 = wrap(b.text, bal);
        if (l2.length === lines.length) lines = l2;
      }
      const pad = b.style === 'shout' ? [30, 16] : [0, 0];
      const w = Math.max(...lines.map(units)) * fs + 22 + pad[0];
      const h = lines.length * (fs + 3.5) + 13 + pad[1];
      return { b, who, lines, w, h, fs };
    });
    let top = nar.bottom + 7;
    boxes.forEach((B, i) => {
      let x = B.who._x - B.w / 2;
      const mid = (SW + inL - inR) / 2;
      if (boxes.length > 1) x = i === 0 && B.who._x <= (boxes[1].who._x) ? Math.min(x, mid - B.w - 4) : Math.max(x, mid + 4);
      B.x = Math.max(8 + inL, Math.min(SW - B.w - 8 - inR, x));
      B.y = top;
    });
    if (boxes.length === 2) {   // 稍微重疊就讓後一個疊在上面（漫畫常見）；重疊太多才上下排
      const [A, B2] = boxes.slice().sort((a, b) => a.x - b.x);
      const ov = A.x + A.w - B2.x;
      if (ov > 0) {
        A.x = Math.max(8 + inL, A.x - ov / 2); B2.x = Math.min(SW - B2.w - 8 - inR, B2.x + ov / 2);
        const ov2 = A.x + A.w - B2.x;
        if (ov2 > 0) B2.y = A.y + A.h + 6;   // 仍重疊就上下排，字一定看得到
      }
    }
    const bubBottom = boxes.length ? Math.max(...boxes.map(B => B.y + B.h)) : nar.bottom;
    let scale = Math.min(1, (230 - (bubBottom + 16)) / 128);
    if (n >= 3) scale = Math.min(scale, SW / 300);
    const xs2 = cast.map(c => c._x).sort((a, b) => a - b);
    for (let i = 1; i < xs2.length; i++) scale = Math.min(scale, (xs2[i] - xs2[i - 1]) / 84);
    scale = Math.max(0.62, scale);
    const headY = 230 - 122 * scale;
    // 狀聲詞：放在角色之間最寬的空隙，字級依空隙寬度決定
    let sfx = '';
    if (p.sfx) {
      const half = 40 * scale, edges = [6 + inLb].concat(...xs2.map(x => [x - half, x + half]), [SW - 6 - inRb]);
      let best = [edges[0], edges[1]];
      for (let i = 0; i < edges.length; i += 2) if (edges[i + 1] - edges[i] > best[1] - best[0]) best = [edges[i], edges[i + 1]];
      const gap = best[1] - best[0], fsz = Math.min(34, Math.max(18, gap / Math.max(1.4, units(p.sfx) + 0.4)));
      const sx = (best[0] + best[1]) / 2, sy = Math.min(205, Math.max(bubBottom + fsz, headY + 40));
      sfx = '<text x="' + sx.toFixed(1) + '" y="' + sy.toFixed(1) + '" text-anchor="middle" font-size="' + fsz.toFixed(1) + '" font-weight="900" font-style="italic" fill="url(#cm-sfx)" stroke="#141a2e" stroke-width="' + (fsz / 7).toFixed(1) + '" paint-order="stroke" stroke-linejoin="round" transform="rotate(-9 ' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')" letter-spacing="1">' + esc(p.sfx) + '</text>';
    }

    // 底圖：AI 生成圖（有的話）或向量場景＋角色；artOnly 只輸出底圖（給 AI 轉繪用）
    const ai = p._ai || {}, bgKey = bgKeyOf(p), bgImg = (ai.bgs || {})[bgKey];
    const base = (bgImg ? '<image href="' + esc(bgImg) + '" x="0" y="0" width="' + SW.toFixed(1) + '" height="240" preserveAspectRatio="xMidYMid slice"/>'
        : (p.fx === 'burst' ? fxLayer('burst', p.trend, SW, seed) : scene(p.scene, p.trend, SW) + fxLayer(p.fx, p.trend, SW, seed)))
      + cast.slice().sort((a, b) => (a._pos === 'center') - (b._pos === 'center')).map(c => {
        const sp = (ai.sprites || {})[c.char + '-' + c.expr];
        return '<g transform="translate(' + c._x.toFixed(1) + ',230) scale(' + scale.toFixed(3) + ')"><ellipse cx="0" cy="0" rx="34" ry="6" fill="#000" opacity=".5" filter="url(#cm-blur)"/>'
          + (sp ? '<image href="' + esc(sp) + '" x="' + SPR.x + '" y="' + SPR.y + '" width="' + SPR.w + '" height="' + SPR.h + '"/>' + overlayOf(drawChar(c.char, c.expr))
            : drawChar(c.char, c.expr)) + '</g>';
      }).join('');
    if (opt.artOnly) return { svg: base, SW };
    const art = base + (bgImg ? '' : '<rect width="' + SW + '" height="240" fill="url(#cm-dots)"/>')
      + sfx
      + '<rect width="' + SW + '" height="240" fill="url(#cm-vig)"/>'
      + nar.svg
      + boxes.map(B => bubbleSVG(B.b, B, B.who._x, headY - 6)).join('');
    const pts = poly.map(q => q.join(',')).join(' ');
    return '<clipPath id="cm-clip' + seed + '"><polygon points="' + pts + '"/></clipPath>'
      + '<g class="cm-panel" clip-path="url(#cm-clip' + seed + ')"><svg x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" viewBox="0 0 ' + SW.toFixed(1) + ' 240" preserveAspectRatio="none" overflow="hidden">' + art + '</svg></g>'
      + '<polygon points="' + pts + '" fill="none" stroke="url(#cm-frame)" stroke-width="3.2" stroke-linejoin="round"/>';
  }

  /* ── 版型：桌機兩種輪替（斜切分格），手機直式 ── */
  const LAYOUTS = {
    A: { W: 1000, H: 640, P: [
      [[0, 0], [600, 0], [560, 300], [0, 300]],
      [[614, 0], [1000, 0], [1000, 300], [574, 300]],
      [[0, 314], [380, 314], [420, 640], [0, 640]],
      [[394, 314], [1000, 314], [1000, 640], [434, 640]]] },
    B: { W: 1000, H: 640, P: [
      [[0, 0], [1000, 0], [1000, 250], [0, 280]],
      [[0, 293], [330, 283], [300, 640], [0, 640]],
      [[344, 282], [640, 273], [660, 640], [314, 640]],
      [[654, 272], [1000, 262], [1000, 640], [674, 640]]] },
    M: { W: 500, H: 1400, P: [
      [[0, 0], [500, 0], [500, 340], [0, 360]],
      [[0, 373], [500, 353], [500, 720], [0, 700]],
      [[0, 713], [500, 733], [500, 1040], [0, 1060]],
      [[0, 1073], [500, 1053], [500, 1400], [0, 1400]]] },
  };

  const SPR = { x: -72, y: -142, w: 144, h: 154 };
  const TXT = /<text[\s\S]*?<\/text>/g;
  const OVL = /<g class="ov">[\s\S]*?<\/g>/g;
  // AI 版角色上要用向量疊回去的部分：胸章／徽章，以及其餘文字（AI 畫中文字會變亂碼）
  const overlayOf = s => (s.match(OVL) || []).join('') + (s.replace(OVL, '').match(TXT) || []).join('');
  const bgKeyOf = p => p.fx === 'burst' ? 'burst-' + (p.trend || 'flat') : (p.scene || 'market') + '-' + (p.trend || 'flat') + '-' + (p.fx || 'none');
  const daySeedOf = C => Array.from(String(C.date || '')).reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const layoutKey = (C, mode) => mode === 'M' ? 'M' : (C.layout === 'A' || C.layout === 'B' ? C.layout : (daySeedOf(C) % 2 ? 'B' : 'A'));
  function pageSVG(C, mode) {
    const daySeed = daySeedOf(C);
    const key = layoutKey(C, mode);
    const L = LAYOUTS[key];
    for (const k in IRIS) delete IRIS[k];
    const panels = C.panels.slice(0, 4).map((p, i) => {
      const q = JSON.parse(JSON.stringify(p));
      if (C.ai) q._ai = C.ai;
      return panelSVG(q, i, L.P[i], daySeed * 10 + i);
    }).join('');
    return '<svg class="cm-page" viewBox="0 0 ' + L.W + ' ' + L.H + '" xmlns="' + NS + '" role="img" aria-label="' + esc(C.title || '') + '" font-family="\'Noto Sans TC\',\'Microsoft JhengHei\',sans-serif">'
      + defsSVG() + panels + '</svg>';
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
  const segHit = (x0, y0, x1, y1, r) => { for (let i = 1; i < 12; i++) { const x = x0 + (x1 - x0) * i / 12, y = y0 + (y1 - y0) * i / 12; if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return 1; } return 0; };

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
    let o = '<rect x="' + cap.x + '" y="' + cap.y + '" width="' + cap.w.toFixed(1) + '" height="' + cap.h.toFixed(1) + '" rx="6" ' + st + '/>';
    const by = i => cap.y + cf * 1.25 + i * cf * 1.4, cx0 = cap.x + pad + cf * .6;
    o += '<circle cx="' + cx0 + '" cy="' + (by(0) - cf * .36) + '" r="' + cf * .62 + '" fill="#141a2e"/>' + T(cx0, by(0) - cf * .04, cf * .9, idx + 1, '#fff', 900, 1);
    if (p.topic) o += '<rect x="' + (cap.x + pad + cf * 1.6) + '" y="' + (by(0) - cf * 1.0) + '" width="' + tagW.toFixed(1) + '" height="' + cf * 1.28 + '" rx="' + cf * .64 + '" fill="#7c3aed"/>' + T(cap.x + pad + cf * 1.6 + tagW / 2, by(0) - cf * .04, cf * .86, p.topic, '#fff', 800, 1);
    cls.forEach((l, i) => { o += T(cap.x + pad + (i ? 0 : first), by(i), cf, l, '#141a2e', 700); });
    // 對白框：在標題框與人臉之間找不重疊、離說話者最近、閱讀順序正確的位置
    let bf, B, pick, bad;
    for (const z of [1, .92, .85, .78]) {   // 放不下就縮小一點字級再試
    bf = G.bub * z;
    B = (p.bubbles || []).slice(0, 2).map((b, i) => {
      const lines = bubLines(b.text), sh = b.style === 'shout', th = b.style === 'think';
      const who = heads.find(h => h.pos === b.pos) || heads[i] || heads[0] || { x: X + W / 2, y: Y + H * .6, w: 0, h: 0 };
      return { b, lines, sh, th, who, hx: who.x + who.w / 2, hy: who.y, w: Math.max(...lines.map(units)) * bf * (sh ? 1.3 : 1) + bf * 1.5, h: lines.length * bf * 1.32 * (sh ? 1.35 : 1) + bf * (sh ? 1.1 : th ? 1.1 : .8) };
    });
    const options = q => {
      const out = [];
      for (let y = cap.y; y <= Y + H * .72 - q.h; y += 9) {
        const [l, r] = inside(y, y + q.h);
        for (let x = l; x <= r - q.w; x += 16) {
          const R = { x, y, w: q.w, h: q.h };
          const bad = hit(R, cap, q.th ? 18 : 7) + heads.reduce((t, h) => t + hit(R, { x: h.x, y: h.y - 4, w: h.w, h: h.h }, 4), 0);
          const tail = q.hy - (y + q.h), off = Math.abs(x + q.w / 2 - q.hx);
          const cross = heads.reduce((t, h) => t + (h === q.who ? 0 : segHit(x + q.w / 2, y + q.h, q.hx, q.hy, h)), 0);
          out.push({ R, bad, c: bad * 60 + cross * 4000 + off * 1.3 + Math.abs(tail - (q.th ? 46 : q.sh ? 36 : 26)) * (q.th || q.sh ? 2 : .7) + (tail < 14 ? (14 - tail) * 60 : 0) });
        }
      }
      return out.sort((m, n) => m.c - n.c).slice(0, 600);
    };
    pick = [];
    if (B.length === 1) pick = options(B[0]).slice(0, 1);
    else if (B.length === 2) {
      let best = null; const O0 = options(B[0]), O1 = options(B[1]);
      O0.forEach(m => O1.forEach(n => {
        const ov = hit(m.R, n.R, 10);
        const t0 = segHit(m.R.x + m.R.w / 2, m.R.y + m.R.h, B[0].hx, B[0].hy, n.R), t1 = segHit(n.R.x + n.R.w / 2, n.R.y + n.R.h, B[1].hx, B[1].hy, m.R);
        const wrong = n.R.x < m.R.x && n.R.y < m.R.y + 20 ? (m.R.y + 20 - n.R.y) * 5 : n.R.y < m.R.y - 10 ? 150 : 0;   // 先講的在上面或左邊
        const c = m.c + n.c + ov * 60 + (t0 + t1) * 3000 + wrong;
        if (!best || c < best.c) best = { c, ov, t: t0 + t1, m, n };
      }));
      if (best) pick = [{ ...best.m, bad: best.m.bad + best.ov + best.t }, best.n];
    }
    bad = pick.length !== B.length || pick.some(k => k.bad > 30) ? 1 : 0;
    if (!bad) break;
    }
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
            if (pick.some((k, i) => segHit(k.R.x + k.R.w / 2, k.R.y + k.R.h, B[i].hx, B[i].hy, { x: x - 10, y: y - 6, w: w + 20, h: h + 12 }))) continue;
            const c = bodies.reduce((t, q) => t + hit(R, q, 2), 0) * .6 + Math.abs(y + h / 2 - (Y + H * .6)) * .4 - f * 3 + (sw ? Math.hypot(x + w / 2 - sw.x - sw.w / 2, y + h / 2 - sw.y - sw.h / 2) * 1.2 : 0);
            if (!best || c < best.c) best = { c, x: x + w / 2, y: y + f * 1.02, f };
          }
        }
      }
      if (best) o += '<text x="' + best.x.toFixed(1) + '" y="' + best.y.toFixed(1) + '" text-anchor="middle" font-size="' + best.f.toFixed(1) + '" font-weight="900" font-style="italic" fill="url(#cm-sfx)" stroke="#141a2e" stroke-width="' + (best.f / 6).toFixed(1) + '" paint-order="stroke" stroke-linejoin="round" transform="rotate(-9 ' + best.x.toFixed(1) + ' ' + best.y.toFixed(1) + ')">' + esc(p.sfx) + '</text>';
    }
    pick.forEach((k, i) => {
      const q = B[i], { x, y, w, h } = k.R, cx = x + w / 2, cy = y + h / 2, tx = q.hx, ty = q.hy - 5;
      const tb = Math.max(x + w * .22, Math.min(x + w * .78, tx)); let sh;
      if (q.th) {
        const n = Math.max(3, Math.round(w / (bf * 1.25))), sp = w / n;
        sh = '<rect x="' + (x - 3) + '" y="' + (y + 3) + '" width="' + (w + 6) + '" height="' + (h - 6) + '" rx="16" @/>';
        for (let j = 0; j < n; j++) [y + 6, y + h - 6].forEach(yy => { sh += '<circle cx="' + (x + sp * (j + .5)).toFixed(1) + '" cy="' + yy + '" r="' + (sp / 2 + 1).toFixed(1) + '" @/>'; });
        const b0 = y + h + sp / 2 - 4, gp = Math.max(0, ty - b0);
        if (gp > 8) [[.3, 6], [.75, 4]].forEach(d => { o += '<circle cx="' + (tb + (tx - tb) * d[0]).toFixed(1) + '" cy="' + (b0 + gp * d[0]).toFixed(1) + '" r="' + d[1] + '" ' + st + '/>'; });
      } else if (q.sh) {
        const pts = [];
        for (let j = 0; j < 44; j++) { const an = j / 44 * Math.PI * 2, r = j % 2 ? .84 : 1.02; pts.push((cx + Math.cos(an) * w / 2 * r).toFixed(1) + ',' + (cy + Math.sin(an) * h / 2 * r).toFixed(1)); }
        sh = '<path d="M' + (tb - 11) + ',' + (cy + h * .25) + ' L' + tx + ',' + ty + ' L' + (tb + 11) + ',' + (cy + h * .25) + 'Z" @/><polygon points="' + pts.join(' ') + '" @/>';
      } else sh = '<path d="M' + (tb - 10) + ',' + (y + h - 8) + ' L' + tx + ',' + ty + ' L' + (tb + 10) + ',' + (y + h - 8) + 'Z" @/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + Math.min(h / 2, bf * 1.2) + '" @/>';
      o += '<g>' + sh.replace(/@/g, st2) + sh.replace(/@/g, fill)
        + q.lines.map((l, j) => T(cx, cy + (j - (q.lines.length - 1) / 2) * bf * 1.32 + bf * .36, bf, l, q.sh ? '#b91c1c' : '#141a2e', 900, 1)).join('') + '</g>';
    });
    const pts = poly.map(q => q.join(',')).join(' ');
    return '<clipPath id="cm-art' + uid + '"><polygon points="' + pts + '"/></clipPath><g class="cm-panel" data-bad="' + bad + '" clip-path="url(#cm-art' + uid + ')"><svg x="' + X + '" y="' + Y + '" width="' + W + '" height="' + H + '"><image href="' + esc(a.src) + '" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"/></svg>' + o + '</g>'
      + '<polygon points="' + pts + '" fill="none" stroke="url(#cm-frame)" stroke-width="3.2" stroke-linejoin="round"/>';
  }
  function artPage(C, mode) {
    const G = ART[mode === 'M' ? 'M' : 'D'], a = artOf(C);
    return '<svg class="cm-page" viewBox="0 0 ' + G.W + ' ' + G.H + '" xmlns="' + NS + '" role="img" aria-label="' + esc(C.title || '') + '" font-family="\'Noto Sans TC\',\'Microsoft JhengHei\',sans-serif">' + defsSVG()
      + C.panels.slice(0, 4).map((p, i) => artPanel(p, a.panels[i], i, G.P[i], G, G.W + '-' + i)).join('') + '</svg>';
  }

  window.renderComic = function (C) {
    let box = document.getElementById('ov-comic');
    if (!C || !(C.panels || []).length) { if (box) box.remove(); return; }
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
      .map(s => '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title || '來源') + '</a>').join('・');
    box.innerHTML = '<div class="sum-h">' + (window.ICON ? window.ICON('comic') : '') + ' 今日總經漫畫 <span>' + esc(C.date) + '・AI 上網整理全球總體經濟，每天更新</span></div>'
      + '<div class="cm-title">' + esc(C.title) + '</div>'
      + (artOf(C) ? artPage(C, mode) : pageSVG(C, mode))
      + (C.summary ? '<div class="cm-sum">' + esc(C.summary) + '</div>' : '')
      + (C.takeaway ? '<div class="cm-take">對我的持股：' + esc(C.takeaway) + '</div>' : '')
      + (src ? '<div class="cm-src">來源：' + src + '</div>' : '')
      + '<div class="an-disc">漫畫為 AI 依公開新聞改編的趣味摘要，僅供參考，非投資建議</div>';
  };
  let rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (window.__comic) window.renderComic(window.__comic); }, 250); });
  // 給 AI 轉繪用的素材底稿：角色（單獨、放大）與背景（無角色，寬 2:1）
  window.COMIC_SPRITE_SVG = function (ch, ex, bg) {
    for (const k in IRIS) delete IRIS[k];
    const body = drawChar(ch, ex).replace(OVL, '').replace(TXT, '');   // 文字與胸章不給 AI 畫，頁面再用向量疊回
    return '<svg xmlns="' + NS + '" viewBox="' + SPR.x + ' ' + SPR.y + ' ' + SPR.w + ' ' + SPR.h + '" width="100%" height="100%">' + defsSVG()
      + (bg ? '<rect x="' + SPR.x + '" y="' + SPR.y + '" width="' + SPR.w + '" height="' + SPR.h + '" fill="' + bg + '"/>' : '') + body + '</svg>';
  };
  window.COMIC_BG_SVG = function (sc, trend, fx) {
    for (const k in IRIS) delete IRIS[k];
    const SW = 480, body = fx === 'burst' ? fxLayer('burst', trend, SW, 7) : scene(sc, trend, SW) + fxLayer(fx, trend, SW, 7);
    return '<svg xmlns="' + NS + '" viewBox="0 0 ' + SW + ' 240" width="100%" height="100%" preserveAspectRatio="none">' + defsSVG() + body + '</svg>';
  };
  window.COMIC_NEEDS = function (C) {   // 這則漫畫需要哪些素材
    const sprites = {}, bgs = {};
    (C.panels || []).slice(0, 4).forEach(p => {
      (p.cast || []).filter(c => CHARS[c.char]).slice(0, 3).forEach(c => { sprites[c.char + '-' + (c.expr || 'neutral')] = [c.char, c.expr || 'neutral']; });
      bgs[bgKeyOf(p)] = [p.scene, p.trend, p.fx || 'none'];
    });
    return { sprites, bgs };
  };
  window.COMIC_CHARS = Object.keys(CHARS);
  window.COMIC_DRAW = (ch, ex) => CHARS[ch] ? drawChar(ch, ex) : '';
  window.COMIC_DEFS = () => '<svg width="0" height="0" style="position:absolute">' + defsSVG() + '</svg>';
})();
