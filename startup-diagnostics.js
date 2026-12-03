/* Keep this file compatible with older mobile browsers. */
(function () {
  var state = window.lotteryStartupDiagnostics = { issues: [], error: '' };
  function check(name, run) { try { run(); } catch (error) { state.issues.push(name); } }
  check('正则表达式向后断言', function () { new RegExp('(?<![0-9])1'); });
  check('Unicode 正则表达式', function () { new RegExp('\\p{L}', 'u'); });
  check('现代 JavaScript 语法', function () { new Function('var a={x:1}; return a?.x ?? 0;'); });
  check('本地存储访问', function () { window.localStorage.getItem('lottery-startup-check'); });
  if (!Array.prototype.at) {
    Object.defineProperty(Array.prototype, 'at', { configurable: true, writable: true, value: function (index) {
      var n = Math.trunc ? Math.trunc(Number(index)) : (Number(index) < 0 ? Math.ceil(Number(index)) : Math.floor(Number(index)));
      var pos = n < 0 ? this.length + n : n;
      return pos < 0 || pos >= this.length ? undefined : this[pos];
    }});
  }
  window.addEventListener('error', function (event) {
    var source = event.target && event.target.src;
    if (source && /\/app\.js(?:\?|$)/.test(source)) state.error = '计算脚本下载失败';
    else if (event.filename && /\/app\.js(?:\?|$)/.test(event.filename)) state.error = String(event.message || '计算脚本启动出错').slice(0, 160);
  }, true);
}());
