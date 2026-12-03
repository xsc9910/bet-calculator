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
    warning.textContent = '计算功能未能加载。请在微信右上角选择“在浏览器打开”，或刷新页面后重试。';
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
