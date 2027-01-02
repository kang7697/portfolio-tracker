/* reload.js -- 發布版自動換新：網頁本身是舊版就帶新版本號重新載入一次（同一版本不重複）。
   版本號在發布時寫進 <meta name="build">（publish.fresh_assets）；本機未加密版沒有這個標記就不做事。
   內容安全政策不允許行內程式，所以放在獨立檔案。 */
(function () {
  var m = document.querySelector('meta[name="build"]'), B = m && m.content;
  if (!B) return;
  fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (v) {
    var n = String((v && v.run_id) || '').replace(/\D/g, '');
    if (!n || n === B) return;
    var u = new URL(location.href);
    if (u.searchParams.get('r') === n) return;
    u.searchParams.set('r', n);
    location.replace(u.toString());
  }).catch(function () {});
})();
