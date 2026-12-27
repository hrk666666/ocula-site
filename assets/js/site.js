(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     0. Quark share launcher — 与手机端 quark_launcher.dart 同构
     在夸克系内直接打开网盘链接；非夸克优先唤起夸克网盘 / 夸克客户端，
     都拉不起则回退直接打开 pan.quark.cn 分享链接。
     唤起串来自 pan.quark.cn 分享页 H5 的 JSSDK generateUCLink：
       <scheme>://www.uc.cn/<appkey>?src_ch=ocula&action=open_url&url=<encoded>
       - qkcloudlink / d28241335bda4522a538cc12052f89dd -> com.quark.clouddrive
       - qklink      / b20b84fd735a8dd3f7541129bacc4e9a -> com.quark.browser
     --------------------------------------------------------------------- */
  var ua = navigator.userAgent || '';
  var isQuark = /quark|qbrowse|clouddrive/i.test(ua);
  var isAndroid = /android/i.test(ua);
  var kCloudDriveAppKey = 'd28241335bda4522a538cc12052f89dd';
  var kQuarkAppKey = 'b20b84fd735a8dd3f7541129bacc4e9a';

  function buildQuarkDeepLink(shareUrl, target) {
    var appKey = target === 'clouddrive' ? kCloudDriveAppKey : kQuarkAppKey;
    var scheme = target === 'clouddrive' ? 'qkcloudlink' : 'qklink';
    var pkg = target === 'clouddrive' ? 'com.quark.clouddrive' : 'com.quark.browser';
    var encoded = encodeURIComponent(shareUrl);
    var link = scheme + '://www.uc.cn/' + appKey + '?src_ch=ocula&action=open_url&url=' + encoded;
    if (isAndroid) {
      // Chrome 将自定义 scheme 包装成 intent:// 并指定目标包名，命中率更高
      return 'intent://' + link.slice(scheme.length + 3) +
        '#Intent;scheme=' + scheme + ';package=' + pkg + ';end';
    }
    return link;
  }

  // 尝试唤起一个 scheme；若短时间内页面未隐藏（未成功跳转出去），判定失败
  function tryDeepLink(uri, onFail) {
    var left = false;
    var onVis = function () { if (document.hidden) left = true; };
    var onBlur = function () { left = true; };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', onBlur);
    if (isAndroid) {
      window.location.href = uri;
    } else {
      var frame = document.createElement('iframe');
      frame.style.display = 'none';
      frame.src = uri;
      document.body.appendChild(frame);
      setTimeout(function () { if (frame.parentNode) frame.parentNode.removeChild(frame); }, 1200);
    }
    setTimeout(function () {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('blur', onBlur);
      if (!left && !document.hidden) onFail();
    }, 1100);
  }

  // 兜底：直接打开 pan.quark.cn 分享链接
  function openShareUrl(shareUrl, replace) {
    if (!shareUrl) return;
    if (replace) {
      window.location.replace(shareUrl);
    } else {
      window.open(shareUrl, '_blank', 'noopener');
    }
  }

  function launchQuarkShare(shareUrl, replace) {
    if (!shareUrl) return;
    if (isQuark) {
      // 已在夸克系内，直接打开网盘链接，不再套娃唤起 scheme
      openShareUrl(shareUrl, replace);
      return;
    }
    tryDeepLink(buildQuarkDeepLink(shareUrl, 'clouddrive'), function () {
      tryDeepLink(buildQuarkDeepLink(shareUrl, 'quark'), function () {
        openShareUrl(shareUrl, replace);
      });
    });
  }

  function performDownload(target, replace) {
    launchQuarkShare(target.getAttribute('data-quark-href'), !!replace);
  }

  document.addEventListener('click', function (e) {
    var target = e.target.closest && e.target.closest('[data-quark-href]');
    if (!target) return;
    e.preventDefault();
    performDownload(target, false);
  });

  // 带 #dl-<id> 的定位地址：加载后立即自动触发对应按钮，直达网盘
  function autoOpenFromHash() {
    var m = (location.hash || '').match(/^#dl-([a-z0-9_-]+)$/i);
    if (!m) return;
    var target = document.querySelector('[data-dl-id="' + m[1] + '"]');
    if (!target) return;
    try { target.scrollIntoView({ block: 'center' }); } catch (e) {}
    target.classList.add('is-dl-target');
    performDownload(target, true);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoOpenFromHash);
  } else {
    autoOpenFromHash();
  }

  /* ---------------------------------------------------------------------
     1. Page exit transition（不支持 View Transitions 时的回退）
     --------------------------------------------------------------------- */
  var supportsVT = typeof document.startViewTransition === 'function';
  var stage = document.querySelector('.md-stage-inner');
  if (!supportsVT && stage) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var href = a.getAttribute('href') || '';
      if (!href || /^(https?:|#|mailto:|javascript:)/.test(href) || a.target === '_blank') return;
      if (href.split('#')[0] === location.pathname.split('/').pop()) return;
      e.preventDefault();
      stage.classList.add('is-leaving');
      setTimeout(function () { window.location.href = href; }, 150);
    });
  }

  /* ---------------------------------------------------------------------
     2. Feature accordion (index)
     --------------------------------------------------------------------- */
  var features = Array.prototype.slice.call(document.querySelectorAll('.site-feature'));
  function toggleFeature(row, force) {
    var open = typeof force === 'boolean' ? force : row.getAttribute('aria-expanded') !== 'true';
    features.forEach(function (other) {
      var active = other === row && open;
      other.setAttribute('aria-expanded', active ? 'true' : 'false');
      other.classList.toggle('is-open', active);
      var panel = document.getElementById(other.getAttribute('aria-controls'));
      if (panel) {
        panel.setAttribute('aria-hidden', active ? 'false' : 'true');
        panel.classList.toggle('is-open', active);
      }
    });
  }
  features.forEach(function (row) {
    row.addEventListener('click', function () { toggleFeature(row); });
    row.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFeature(row); }
    });
  });

  /* ---------------------------------------------------------------------
     3. Reveal on scroll + hero parallax
     --------------------------------------------------------------------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.oc-reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -16px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  var hero = document.querySelector('.site-hero');
  var phoneCard = document.querySelector('.oc-device--phone');
  var capsuleCard = document.querySelector('.oc-device--capsule');
  if (hero && phoneCard && capsuleCard && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      phoneCard.style.transform = 'translate3d(' + (nx * -10) + 'px,' + (ny * -8) + 'px,0) rotate(-5deg)';
      capsuleCard.style.transform = 'translate3d(' + (nx * 12) + 'px,' + (ny * 10) + 'px,0) rotate(6deg)';
    });
    hero.addEventListener('pointerleave', function () {
      phoneCard.style.transform = '';
      capsuleCard.style.transform = '';
    });
  }

  /* ---------------------------------------------------------------------
     4. Command palette (⌘K) — 跨页跳转
     --------------------------------------------------------------------- */
  var commands = [
    { label: '概览 · 首页', hint: 'index.html', url: 'index.html', icon: 'i-home' },
    { label: '界面实景 · 手环与手机', hint: 'gallery.html', url: 'gallery.html', icon: 'i-image' },
    { label: '下载 · 手机端与六机型', hint: 'download.html', url: 'download.html', icon: 'i-download' },
    { label: '关于 · 常见问题', hint: 'about.html', url: 'about.html', icon: 'i-help' },
    { label: 'GitHub 仓库', hint: 'github.com', url: 'https://github.com/hrk666666/ocula-band', icon: 'i-github', ext: true },
  ];
  var cmdList = document.getElementById('cmdList');
  var cmdInput = document.getElementById('md-search-input');
  var cmdShown = [];
  var cmdIdx = 0;

  function runCommand(cmd) {
    if (!cmd) return;
    if (cmd.ext) window.open(cmd.url, '_blank', 'noopener');
    else window.location.href = cmd.url;
  }
  function highlightCmd(idx) {
    if (!cmdList) return;
    cmdIdx = Math.max(0, Math.min(idx, cmdShown.length - 1));
    cmdList.querySelectorAll('.cmd-item').forEach(function (el, i) {
      el.classList.toggle('is-active', i === cmdIdx);
    });
  }
  function renderCommands(query) {
    if (!cmdList) return;
    var q = (query || '').trim().toLowerCase();
    cmdShown = commands.filter(function (c) {
      return !q || c.label.toLowerCase().indexOf(q) !== -1 || c.hint.toLowerCase().indexOf(q) !== -1;
    });
    cmdList.innerHTML = '';
    cmdShown.forEach(function (c, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-item' + (i === 0 ? ' is-active' : '');
      btn.innerHTML = '<svg class="md-icon" width="18" height="18"><use href="#' + c.icon + '"/></svg>' +
        '<span class="cmd-label">' + c.label + '</span><span class="cmd-hint">' + c.hint + '</span>';
      btn.addEventListener('click', function () { runCommand(c); });
      btn.addEventListener('pointermove', function () { highlightCmd(i); });
      cmdList.appendChild(btn);
    });
    cmdIdx = 0;
  }

  var searchScrim = document.getElementById('md-search-scrim');
  if (cmdInput) {
    cmdInput.addEventListener('input', function () { renderCommands(cmdInput.value); });
    cmdInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); highlightCmd(cmdIdx + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); highlightCmd(cmdIdx - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); runCommand(cmdShown[cmdIdx]); }
    });
    new MutationObserver(function () {
      if (searchScrim && searchScrim.classList.contains('is-open')) {
        cmdInput.value = '';
        renderCommands('');
        setTimeout(function () { cmdInput.focus(); }, 30);
      }
    }).observe(searchScrim || document.body, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------------------------------------------------------------------
     5. Screenshot lightbox（保留真实屏形）
     --------------------------------------------------------------------- */
  var lightbox = document.getElementById('md-lightbox');
  var lightboxImg = document.getElementById('md-lightbox-img');
  var shapeRadius = { capsule: '999px', square: '40px', round: '50%', phone: '26px' };
  function openShot(fig) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = fig.getAttribute('data-src');
    lightboxImg.alt = fig.querySelector('img') ? (fig.querySelector('img').alt || '') : '';
    var shape = fig.getAttribute('data-shape') || '';
    lightboxImg.style.borderRadius = shapeRadius[shape] || '24px';
    lightbox.classList.add('is-open');
  }
  document.querySelectorAll('.oc-shot, .oc-square-tile').forEach(function (fig) {
    fig.addEventListener('click', function () { openShot(fig); });
    fig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openShot(fig); }
    });
  });

  /* ---------------------------------------------------------------------
     6. Shape filter (gallery / download)
     --------------------------------------------------------------------- */
  document.querySelectorAll('[data-filter-group]').forEach(function (bar) {
    var group = bar.getAttribute('data-filter-group');
    var scope = document.querySelector('[data-filter-scope="' + group + '"]');
    if (!scope) return;
    bar.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        bar.querySelectorAll('[data-filter]').forEach(function (b) {
          b.classList.toggle('is-selected', b === btn);
        });
        scope.querySelectorAll('[data-shape]').forEach(function (el) {
          el.classList.toggle('is-hidden', f !== 'all' && el.getAttribute('data-shape') !== f);
        });
        scope.querySelectorAll('.oc-group').forEach(function (g) {
          var visible = g.querySelectorAll('[data-shape]:not(.is-hidden)').length;
          g.style.display = visible ? '' : 'none';
        });
      });
    });
  });

  /* ---------------------------------------------------------------------
     7. Custom seed color + theme-color sync
     --------------------------------------------------------------------- */
  var seedPicker = document.getElementById('seedPicker');
  var seedHex = document.getElementById('seedHex');
  var seedSwatch = document.getElementById('seedSwatch');
  var customBtn = document.querySelector('[data-set-palette="custom"]');

  function syncThemeColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    var s = getComputedStyle(document.documentElement);
    var c = s.getPropertyValue('--md-surface').trim();
    if (c) meta.setAttribute('content', c);
  }
  function applySeed(hex, persist) {
    if (!hex) return;
    document.documentElement.style.setProperty('--site-seed', hex);
    if (seedPicker) seedPicker.value = hex;
    if (seedHex) seedHex.textContent = hex.toUpperCase();
    if (seedSwatch) seedSwatch.style.background = hex;
    if (customBtn) customBtn.click();
    if (persist) { try { localStorage.setItem('md3e_custom_seed', hex); } catch (e) {} }
    syncThemeColor();
  }
  if (seedPicker) seedPicker.addEventListener('input', function () { applySeed(seedPicker.value, true); });
  if (customBtn) customBtn.addEventListener('click', function () {
    if (seedPicker) applySeed(seedPicker.value, true);
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-set-palette]')) setTimeout(syncThemeColor, 40);
    if (e.target.closest && e.target.closest('[data-set-theme]')) setTimeout(syncThemeColor, 40);
  });
  syncThemeColor();
})();
