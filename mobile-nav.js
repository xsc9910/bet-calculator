/* ES5 so the phone can show a useful message even in older embedded browsers. */
(function () {
  var nav = document.querySelector('.tabs');
  if (!nav) return;
  var tabs = nav.querySelectorAll('[data-tab]');
  var mainReady = typeof window.switchTab === 'function' && tabs.length && typeof tabs[0].onclick === 'function';

  if (!mainReady) {
    var warning = document.createElement('div');
    warning.setAttribute('role', 'alert');
    warning.className = 'mobile-load-warning';
    var diagnostic = window.lotteryStartupDiagnostics || { issues: [], error: '' };
    if (diagnostic.issues.length) {
      warning.textContent = '计算功能未能加载：当前浏览器不支持或不允许“' + diagnostic.issues.join('、') + '”。请查看 iOS 版本并更新系统；如涉及本地存储，请关闭无痕模式并允许网站保存数据。';
    } else if (diagnostic.error) {
      warning.textContent = '计算功能未能加载：' + diagnostic.error + '。请截图此提示，以便排查。';
    } else {
      warning.textContent = '计算功能未能加载，暂时不要录入。请刷新页面；如仍显示此提示，请截图发给我排查。';
    }
    nav.parentNode.insertBefore(warning, nav);
  }

  nav.addEventListener('click', function (event) {
    var target = event.target;
    while (target && target !== nav && !target.getAttribute('data-tab')) target = target.parentNode;
    if (!target || target === nav) return;
    var name = target.getAttribute('data-tab');
    var panel = document.getElementById(name);
    if (!panel) return;
    var panels = document.querySelectorAll('.panel');
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i] === target) tabs[i].classList.add('active');
      else tabs[i].classList.remove('active');
    }
    for (var j = 0; j < panels.length; j++) {
      if (panels[j] === panel) panels[j].classList.add('active');
      else panels[j].classList.remove('active');
    }
    if (window.matchMedia && window.matchMedia('(max-width: 760px)').matches) {
      var top = panel.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || 0) - nav.offsetHeight - 8;
      window.scrollTo(0, Math.max(0, top));
    }
  }, false);
}());
