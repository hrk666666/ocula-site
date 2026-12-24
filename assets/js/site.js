(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     0. Quark browser gate
     --------------------------------------------------------------------- */
  var ua = navigator.userAgent || '';
  var isQuark = /quark|qbrowse/i.test(ua);
  var gateBanner = document.getElementById('oc-gate-banner');
  var gateText = document.getElementById('oc-gate-text');
  var gateTag = document.getElementById('oc-gate-tag');
  var gateModal = document.getElementById('oc-gate-modal');

  if (gateBanner && gateText) {
    if (isQuark) {
      gateBanner.classList.add('is-quark');
      gateText.innerHTML = '<b>已识别夸克浏览器</b> · 下载链接已解锁，点击即可前往夸克网盘。';
      if (gateTag) gateTag.textContent = 'QUARK OK';
    } else {
      gateText.innerHTML = '<b>当前不是夸克浏览器</b> · 下载链接仅在夸克浏览器中开放，请用夸克打开本页后再下载。';
      if (gateTag) gateTag.textContent = 'LOCKED';
    }
  }

  function openGate() {
    if (gateModal) gateModal.classList.add('is-open');
  }
  function closeGate() {
    if (gateModal) gateModal.classList.remove('is-open');
  }
  var gateClose = document.getElementById('oc-gate-close');
  var gateCopy = document.getElementById('oc-gate-copy');
  if (gateClose) gateClose.addEventListener('click', closeGate);
  if (gateModal) gateModal.addEventListener('click', function (e) {
    if (e.target === gateModal) closeGate();
  });
  if (gateCopy) gateCopy.addEventListener('click', function () {
    var url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { showToast('网址已复制'); }, function () { showToast('请手动复制网址栏'); });
    } else {
      showToast('请手动复制网址栏');
    }
  });

  function showToast(msg) {
    var el = document.getElementById('md-snackbar');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-open');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('is-open'); }, 2400);
  }

  var dlBtns = document.querySelectorAll('[data-quark-href]');
  dlBtns.forEach(function (btn) {
    var href = btn.getAttribute('data-quark-href');
    if (isQuark) {
      btn.setAttribute('data-href', href);
      btn.addEventListener('click', function () {
        window.open(href, '_blank', 'noopener');
      });
    } else {
      btn.classList.add('is-locked');
      btn.addEventListener('click', openGate);
    }
  });

  /* ---------------------------------------------------------------------
     1. Feature accordion (index)
     --------------------------------------------------------------------- */
  var features = Array.prototype.slice.call(document.querySelectorAll('.site-feature'));
  function toggleFeature(row, force) {
    var open = typeof force === 'boolean' ? force : row.getAttribute('aria-expanded') !== 'true';
    features.forEach(function (other) {
      var isTarget = other === row;
      var active = isTarget && open;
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
     2. Reveal on scroll + hero parallax
     --------------------------------------------------------------------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.oc-reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  var hero = document.querySelector('.oc-hero');
  var phoneCard = document.querySelector('.oc-phone-card');
  var bandCard = document.querySelector('.oc-band-card');
  if (hero && phoneCard && bandCard && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      phoneCard.style.transform = 'translate3d(' + (nx * -14) + 'px,' + (ny * -10) + 'px,0) rotate(-5deg)';
      bandCard.style.transform = 'translate3d(' + (nx * 16) + 'px,' + (ny * 12) + 'px,0) rotate(6deg)';
    });
    hero.addEventListener('pointerleave', function () {
      phoneCard.style.transform = '';
      bandCard.style.transform = '';
    });
  }

  /* ---------------------------------------------------------------------
     3. Command palette (⌘K) — cross-page navigation
     --------------------------------------------------------------------- */
  var commands = [
    { label: '概览 · 首页', hint: 'index.html', url: 'index.html', icon: 'i-home' },
    { label: '手环端 · 真实画面与机型', hint: 'wrist.html', url: 'wrist.html', icon: 'i-watch' },
    { label: '手机端 · 界面实景', hint: 'phone.html', url: 'phone.html', icon: 'i-image' },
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
     4. Screenshot lightbox
     --------------------------------------------------------------------- */
  var lightbox = document.getElementById('md-lightbox');
  var lightboxImg = document.getElementById('md-lightbox-img');
  function openShot(fig) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = fig.getAttribute('data-src');
    lightboxImg.alt = fig.querySelector('img') ? (fig.querySelector('img').alt || '') : '';
    lightbox.classList.add('is-open');
  }
  document.querySelectorAll('.oc-shot').forEach(function (fig) {
    fig.addEventListener('click', function () { openShot(fig); });
    fig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openShot(fig); }
    });
  });

  /* ---------------------------------------------------------------------
     5. Custom seed color + theme-color sync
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
  if (seedPicker) {
    seedPicker.addEventListener('input', function () { applySeed(seedPicker.value, true); });
  }
  if (customBtn) {
    customBtn.addEventListener('click', function () {
      if (seedPicker) applySeed(seedPicker.value, true);
    });
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-set-palette]')) setTimeout(syncThemeColor, 40);
    if (e.target.closest && e.target.closest('[data-set-theme]')) setTimeout(syncThemeColor, 40);
  });
  syncThemeColor();
})();
