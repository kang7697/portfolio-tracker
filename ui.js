/* ui.js — 全站統一的線條圖示（24×24、currentColor 描邊）與導覽列圖示化。
   app.js / comic.js 用 window.ICON(name) 取得 SVG 字串。 */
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
  document.querySelectorAll('.nav a[onclick]').forEach(a => {
    const id = (a.getAttribute('onclick').match(/go\('([^']+)'/) || [])[1];
    if (!NAV[id] || a.querySelector('.ico')) return;
    a.classList.add('nv');
    a.innerHTML = '<span class="nv-i">' + window.ICON(NAV[id]) + '</span><span class="nv-t">' + a.textContent.trim() + '</span>';
  });
})();
