/* Ocula 官网交互：特性展开 / 设备筛选 / 快捷跳转 / 灯箱 / 自定义种子色 */
(function () {
  'use strict';

  var html = document.documentElement;

  /* ---------------------------------------------------------------------
     1. Feature accordion rows
     --------------------------------------------------------------------- */
  var features = document.querySelectorAll('.site-feature');

  function toggleFeature(row, force) {
    var panel = document.getElementById(row.getAttribute('aria-controls'));
    if (!panel) return;
    var next = typeof force === 'boolean' ? force : !row.classList.contains('is-open');
    features.forEach(function (other) {
      if (other !== row && other.classList.contains('is-open')) {
        other.classList.remove('is-open');
        other.setAttribute('aria-expanded', 'false');
        var op = document.getElementById(other.getAttribute('aria-controls'));
        if (op) {
          op.classList.remove('is-open');
          op.setAttribute('aria-hidden', 'true');
        }
      }
    });
    row.classList.toggle('is-open', next);
    row.setAttribute('aria-expanded', next ? 'true' : 'false');
    panel.classList.toggle('is-open', next);
    panel.setAttribute('aria-hidden', next ? 'false' : 'true');
  }

  features.forEach(function (row) {
    row.addEventListener('click', function () { toggleFeature(row); });
    row.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFeature(row);
      }
    });
  });

  /* ---------------------------------------------------------------------
     2. Device filter (connected button group)
     --------------------------------------------------------------------- */
  var filterNav = document.getElementById('deviceFilter');
  var devRows = Array.prototype.slice.call(document.querySelectorAll('.site-dev-row'));
  var emptyNote = document.getElementById('emptyNote');

  function applyFilter(shape) {
    var visible = 0;
    devRows.forEach(function (row) {
      var match = shape === 'all' || row.getAttribute('data-shape') === shape;
      row.classList.toggle('is-hidden', !match);
      row.classList.remove('is-first', 'is-last');
      if (match) {
        if (visible === 0) row.classList.add('is-first');
        visible++;
      }
    });
    var shown = devRows.filter(function (r) { return !r.classList.contains('is-hidden'); });
    if (shown.length) shown[shown.length - 1].classList.add('is-last');
    if (emptyNote) emptyNote.classList.toggle('is-visible', shown.length === 0);
    if (filterNav) {
      filterNav.querySelectorAll('.md-connected-btn').forEach(function (btn) {
        btn.classList.toggle('is-selected', btn.getAttribute('data-filter') === shape);
      });
    }
  }

  if (filterNav) {
    filterNav.addEventListener('click', function (e) {
      var btn = e.target.closest('.md-connected-btn');
      if (!btn) return;
      applyFilter(btn.getAttribute('data-filter'));
    });
  }

  /* sidebar device links: reset filter before jumping to a hidden row */
  document.querySelectorAll('a[href^="#dev-"]').forEach(function (a) {
    a.addEventListener('click', function () {
      applyFilter('all');
    });
  });

  /* ---------------------------------------------------------------------
     3. Quick jump command palette (⌘K / Ctrl+K)
     --------------------------------------------------------------------- */
  var commands = [
    { t: '概览', s: '页面顶部', i: 'i-home', href: '#top' },
    { t: '核心特性', s: '6 项能力', i: 'i-spark', href: '#features' },
    { t: '手环端界面', s: '六套页面，逐一编写', i: 'i-watch', href: '#wrist' },
    { t: '手机端界面', s: '真实运行画面', i: 'i-image', href: '#gallery' },
    { t: '下载 · 手机端 APK', s: '夸克网盘 · 3 架构', i: 'i-phone', href: 'https://pan.quark.cn/s/41f3c5f37d35', ext: true },
    { t: '下载 · 手环端 rpk', s: '按机型选择', i: 'i-download', href: '#devices' },
    { t: '小米手环 9', s: 'band · 192×490 · 夸克网盘', i: 'i-capsule', href: 'https://pan.quark.cn/s/8b0677058d8e', ext: true },
    { t: '小米手环 10 / 11', s: 'o66 · 212×520 · 夸克网盘', i: 'i-capsule', href: 'https://pan.quark.cn/s/61ca07aaab91', ext: true },
    { t: '小米手环 8 Pro / 9 Pro', s: 'n67 · 336×480 · 夸克网盘', i: 'i-square', href: 'https://pan.quark.cn/s/98e8f8981dfe', ext: true },
    { t: '小米手环 10 Pro', s: 'p67 · 336×480 · 夸克网盘', i: 'i-square', href: 'https://pan.quark.cn/s/63ebf89e8b8c', ext: true },
    { t: 'Redmi Watch 5 / 6', s: 'rw · 432×514 · 夸克网盘', i: 'i-square', href: 'https://pan.quark.cn/s/7592e0bda24b', ext: true },
    { t: '小米手表 S3 / S4 / S5', s: 'o62 · 480×480 · 夸克网盘', i: 'i-round', href: 'https://pan.quark.cn/s/8ec9a38d563f', ext: true },
    { t: '常见问题', s: '7 条解答', i: 'i-help', href: '#faq' },
    { t: 'GitHub 仓库', s: '源码 · GPL-3.0', i: 'i-github', href: 'https://github.com/hrk666666/ocula-band', ext: true }
  ];

  var scrim = document.getElementById('md-search-scrim');
  var cmdInput = document.getElementById('md-search-input');
  var cmdList = document.getElementById('cmdList');
  var cmdIndex = 0;
  var cmdShown = [];

  function closeCmd() {
    if (scrim) scrim.classList.remove('is-open');
  }

  function runCommand(cmd) {
    if (!cmd) return;
    closeCmd();
    if (cmd.ext) {
      window.open(cmd.href, '_blank', 'noopener');
    } else if (cmd.href.indexOf('#dev-') === 0) {
      applyFilter('all');
      var target = document.querySelector(cmd.href);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      var el = document.querySelector(cmd.href);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function highlightCmd(idx) {
    if (!cmdShown.length) return;
    cmdIndex = (idx + cmdShown.length) % cmdShown.length;
    cmdList.querySelectorAll('.cmd-item').forEach(function (el, i) {
      el.classList.toggle('is-active', i === cmdIndex);
      if (i === cmdIndex) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function renderCommands(query) {
    if (!cmdList) return;
    var q = (query || '').trim().toLowerCase();
    cmdShown = commands.filter(function (c) {
      return !q || c.t.toLowerCase().indexOf(q) !== -1 || c.s.toLowerCase().indexOf(q) !== -1;
    });
    cmdIndex = 0;
    cmdList.innerHTML = '';
    if (!cmdShown.length) {
      var empty = document.createElement('div');
      empty.className = 'cmd-empty';
      empty.textContent = '没有匹配的条目，试试「手环」「下载」或「FAQ」';
      cmdList.appendChild(empty);
      return;
    }
    cmdShown.forEach(function (c, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-item' + (i === 0 ? ' is-active' : '');
      btn.setAttribute('role', 'option');
      btn.innerHTML =
        '<svg class="md-icon" width="18" height="18" aria-hidden="true"><use href="#' + c.i + '"/></svg>' +
        '<span></span><small></small>';
      btn.querySelector('span').textContent = c.t;
      btn.querySelector('small').textContent = c.s;
      btn.addEventListener('click', function () { runCommand(c); });
      btn.addEventListener('pointermove', function () { highlightCmd(i); });
      cmdList.appendChild(btn);
    });
  }

  if (cmdInput) {
    cmdInput.addEventListener('input', function () { renderCommands(cmdInput.value); });
    cmdInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); highlightCmd(cmdIndex + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); highlightCmd(cmdIndex - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); runCommand(cmdShown[cmdIndex]); }
    });
  }

  if (scrim) {
    /* md3e.js toggles is-open when search triggers are clicked; reset state on open */
    new MutationObserver(function () {
      if (scrim.classList.contains('is-open')) {
        if (cmdInput) cmdInput.value = '';
        renderCommands('');
      }
    }).observe(scrim, { attributes: true, attributeFilter: ['class'] });
    renderCommands('');
  }

  /* ---------------------------------------------------------------------
     4. Screenshot lightbox (md3e.js handles closing + Esc)
     --------------------------------------------------------------------- */
  var lightbox = document.getElementById('md-lightbox');
  var lightboxImg = document.getElementById('md-lightbox-img');
  var shots = document.querySelectorAll('.site-shot');

  function openShot(fig) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = fig.getAttribute('data-src');
    lightboxImg.alt = fig.querySelector('img') ? (fig.querySelector('img').alt || '') : '';
    lightbox.classList.add('is-open');
  }

  shots.forEach(function (fig) {
    fig.addEventListener('click', function () { openShot(fig); });
    fig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openShot(fig);
      }
    });
  });

  /* ---------------------------------------------------------------------
     5. Active rail / dock section
     --------------------------------------------------------------------- */
  var sections = ['top', 'features', 'wrist', 'gallery', 'devices', 'faq']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function updateActiveNav() {
    var y = (window.scrollY || document.documentElement.scrollTop) + window.innerHeight * 0.3;
    var current = 'top';
    sections.forEach(function (sec) {
      if (sec.offsetTop <= y) current = sec.id;
    });
    document.querySelectorAll('[data-rail]').forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-rail') === current);
    });
    document.querySelectorAll('[data-dock]').forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-dock') === current);
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  window.addEventListener('resize', updateActiveNav);
  updateActiveNav();

  /* ---------------------------------------------------------------------
     6. Custom seed color picker
     --------------------------------------------------------------------- */
  var seedPicker = document.getElementById('seedPicker');
  var seedHex = document.getElementById('seedHex');
  var seedSwatch = document.getElementById('seedSwatch');
  var customBtn = document.querySelector('[data-set-palette="custom"]');

  function applySeed(hex, persist) {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    html.style.setProperty('--site-seed', hex);
    if (seedHex) seedHex.textContent = hex.toUpperCase();
    if (seedPicker) seedPicker.value = hex;
    if (seedSwatch) seedSwatch.style.background = hex;
    if (persist) {
      try { localStorage.setItem('md3e_custom_seed', hex); } catch (e) {}
    }
  }

  var savedSeed = '#5D3FD3';
  try { savedSeed = localStorage.getItem('md3e_custom_seed') || '#5D3FD3'; } catch (e) {}
  applySeed(savedSeed, false);

  if (seedPicker) {
    seedPicker.addEventListener('input', function () {
      applySeed(seedPicker.value, true);
      if (customBtn && html.getAttribute('data-palette') !== 'custom') {
        customBtn.click();
      }
    });
  }
  if (customBtn) {
    customBtn.addEventListener('click', function () {
      applySeed(seedPicker ? seedPicker.value : savedSeed, false);
    });
  }

  /* ---------------------------------------------------------------------
     7. Keep browser UI color in sync with theme mode
     --------------------------------------------------------------------- */
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  function syncThemeColor() {
    if (!metaTheme) return;
    var dark = html.getAttribute('data-theme') === 'dark';
    var surface = getComputedStyle(html).getPropertyValue('--md-surface').trim();
    if (surface) metaTheme.setAttribute('content', surface);
  }
  new MutationObserver(syncThemeColor).observe(html, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-palette']
  });
  syncThemeColor();
})();
