(function () {
  'use strict';

  var root = document.documentElement;

  // 1. Light / Dark theme toggle
  var themeBtn = document.getElementById('md-theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (next === 'dark') root.setAttribute('data-theme', 'dark');
      else root.removeAttribute('data-theme');
      try { localStorage.setItem('md-theme', next); } catch (e) {}
    });
  }

  // 2. Spacious (68rem) <-> Ultra-Wide (80rem) prose toggle
  var widthBtn = document.getElementById('md-width-toggle');
  var widthLabel = document.getElementById('md-width-label');
  function syncWidthLabel() {
    if (widthLabel) {
      widthLabel.textContent = root.classList.contains('md-ultrawide') ? '标准' : '超宽';
    }
  }
  syncWidthLabel();
  if (widthBtn) {
    widthBtn.addEventListener('click', function () {
      var isWide = root.classList.toggle('md-ultrawide');
      syncWidthLabel();
      try { localStorage.setItem('md-wide', isWide ? '1' : '0'); } catch (e) {}
    });
  }

  // 3. Homepage category filter pills
  var filterWrap = document.getElementById('md-topic-filters');
  if (filterWrap) {
    var rows = Array.prototype.slice.call(document.querySelectorAll('#md-home-post-list .md-post-row'));
    filterWrap.addEventListener('click', function (e) {
      var btn = e.target.closest('.md-fpill');
      if (!btn) return;
      var topic = btn.getAttribute('data-filter');
      Array.prototype.forEach.call(filterWrap.querySelectorAll('.md-fpill'), function (b) {
        b.classList.toggle('is-active', b === btn);
      });
      rows.forEach(function (r) {
        r.style.display = (topic === 'all' || r.getAttribute('data-topic') === topic) ? '' : 'none';
      });
    });
  }

  // 4. Lightweight code copy buttons (works for both Markdown .highlight and HTML <pre>)
  document.querySelectorAll('article.post .content .highlight, article.post .content pre').forEach(function (block) {
    if (block.tagName === 'PRE' && block.closest('.highlight')) return;
    if (block.querySelector('.md-copy-btn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'md-copy-btn';
    btn.textContent = '复制';
    btn.addEventListener('click', function () {
      var codeNode = block.querySelector('td.code pre') || block.querySelector('code') || block;
      var txt = codeNode.innerText || codeNode.textContent || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () {
          btn.textContent = '已复制';
          setTimeout(function () { btn.textContent = '复制'; }, 1400);
        });
      }
    });
    block.appendChild(btn);
  });

  // 5. Post Reading Progress + Left Collapsible Scrollspy TOC + Split-Screen Capsule
  var article = document.querySelector('body.is-post-page article.post');
  var progressBar = document.getElementById('md-progress-bar');
  var tocRail = document.getElementById('md-toc-rail');
  var ghostRail = document.getElementById('md-ghost-rail');
  var fabWrap = document.getElementById('md-fab-wrap');

  if (article && tocRail && ghostRail && fabWrap) {
    var headings = Array.prototype.slice.call(
      article.querySelectorAll('.content h2[id], .content h3[id]')
    );

    var tocLinks = [], fabLinks = [], ticks = [];
    if (headings.length > 0) {
      tocRail.innerHTML =
        '<div class="md-toc-hd">' +
          '<span>目录 · <span id="md-toc-pct">0%</span></span>' +
          '<span class="md-toc-mini-btns">' +
            '<button type="button" class="md-toc-mini-btn" id="md-top-btn" title="回到顶部">&uarr;</button>' +
            '<button type="button" class="md-toc-mini-btn" id="md-collapse-toc" title="收起目录">&larrb; 收起</button>' +
          '</span>' +
        '</div>' +
        '<ul class="md-toc-list" id="md-toc-ul"></ul>';

      ghostRail.innerHTML =
        '<button type="button" class="md-ghost-btn" id="md-expand-toc" title="展开目录">&#9776; 目录</button>' +
        '<div class="md-ghost-ticks" id="md-ghost-ticks"></div>';

      fabWrap.innerHTML =
        '<div class="md-fab-popover" id="md-fab-popover">' +
          '<div class="md-toc-hd"><span>本页目录</span><button type="button" class="md-toc-mini-btn" id="md-fab-top">&uarr; 顶部</button></div>' +
          '<ul class="md-toc-list" id="md-fab-ul"></ul>' +
        '</div>' +
        '<button type="button" class="md-fab-pill" id="md-fab-btn"><span class="md-fab-dot"></span><span>目录 · <span id="md-fab-pct">0%</span></span></button>';

      var ul = document.getElementById('md-toc-ul');
      var fabUl = document.getElementById('md-fab-ul');
      var ticksEl = document.getElementById('md-ghost-ticks');

      headings.forEach(function (h) {
        var depth = h.tagName === 'H3' ? 3 : 2;
        var label = (h.textContent || '').trim();
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.className = 'md-toc-link depth-' + depth;
        a.href = '#' + h.id;
        a.textContent = label;
        li.appendChild(a);
        ul.appendChild(li);
        tocLinks.push(a);

        var li2 = li.cloneNode(true);
        li2.querySelector('a').addEventListener('click', function () {
          fabWrap.classList.remove('is-open');
        });
        fabUl.appendChild(li2);
        fabLinks.push(li2.querySelector('a'));

        var t = document.createElement('div');
        t.className = 'md-ghost-tick depth-' + depth;
        ticksEl.appendChild(t);
        ticks.push(t);
      });

      document.getElementById('md-top-btn').addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      document.getElementById('md-fab-top').addEventListener('click', function () {
        fabWrap.classList.remove('is-open');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      document.getElementById('md-collapse-toc').addEventListener('click', function () {
        root.classList.add('md-toc-collapsed');
        try { localStorage.setItem('md-toc-collapsed', '1'); } catch (e) {}
      });
      document.getElementById('md-expand-toc').addEventListener('click', function () {
        root.classList.remove('md-toc-collapsed');
        root.classList.remove('md-ultrawide');
        syncWidthLabel();
        try {
          localStorage.setItem('md-toc-collapsed', '0');
          localStorage.setItem('md-wide', '0');
        } catch (e) {}
      });
      document.getElementById('md-fab-btn').addEventListener('click', function () {
        fabWrap.classList.toggle('is-open');
      });
    } else {
      tocRail.style.display = 'none';
      ghostRail.style.display = 'none';
      fabWrap.style.display = 'none';
    }

    var lastY = window.scrollY;
    function updateScroll() {
      var y = window.scrollY;
      document.body.classList.toggle('is-scrolled', y > 130);
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var pct = Math.min(100, Math.max(0, Math.round((y / maxScroll) * 100)));
      if (progressBar) progressBar.style.width = pct + '%';
      var p1 = document.getElementById('md-toc-pct');
      var p2 = document.getElementById('md-fab-pct');
      if (p1) p1.textContent = pct + '%';
      if (p2) p2.textContent = pct + '%';

      if (fabWrap && !fabWrap.classList.contains('is-open')) {
        fabWrap.classList.toggle('is-hidden-scroll', y > lastY && y > 240);
      }
      lastY = y;

      if (headings.length) {
        var active = 0;
        for (var i = 0; i < headings.length; i++) {
          if (headings[i].getBoundingClientRect().top <= 130) active = i;
        }
        tocLinks.forEach(function (a, k) { a.classList.toggle('is-active', k === active); });
        fabLinks.forEach(function (a, k) { a.classList.toggle('is-active', k === active); });
        ticks.forEach(function (t, k) { t.classList.toggle('is-active', k === active); });
      }
    }
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();
  }

  // 6. Instant Cmd+K / Ctrl+K Lazy Search Modal
  var modal = document.getElementById('md-search-modal');
  var openBtn = document.getElementById('md-search-open');
  var closeBg = document.getElementById('md-search-close');
  var escBtn = document.getElementById('md-search-esc');
  var input = document.getElementById('md-search-input');
  var resultsBox = document.getElementById('md-search-results');
  var searchIndex = null;
  var loadingIndex = false;

  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function renderResults(q) {
    if (!resultsBox) return;
    if (!searchIndex) {
      resultsBox.innerHTML = '<div class="md-sres-empty">正在加载索引...</div>';
      return;
    }
    var terms = (q || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
    var list = searchIndex;
    if (terms.length) {
      list = searchIndex.filter(function (it) {
        var hay = (it.title + ' ' + it.tags.join(' ') + ' ' + it.series + ' ' + it.snippet).toLowerCase();
        return terms.every(function (t) { return hay.indexOf(t) !== -1; });
      });
    } else {
      list = searchIndex.slice(0, 12);
    }
    if (!list.length) {
      resultsBox.innerHTML = '<div class="md-sres-empty">未找到匹配文章</div>';
      return;
    }
    resultsBox.innerHTML = list.slice(0, 20).map(function (it) {
      var meta = [it.series, it.tags.slice(0, 3).map(function (t) { return '#' + t; }).join(' ')].filter(Boolean).join(' · ');
      return (
        '<a class="md-sres-item" href="' + escHtml(it.url) + '">' +
          '<div class="md-sres-top"><span>' + escHtml(it.title) + '</span><span class="md-sres-date">' + escHtml(it.date) + '</span></div>' +
          '<div class="md-sres-snip">' + escHtml(meta ? '[' + meta + '] ' : '') + escHtml(it.snippet.slice(0, 115)) + '...</div>' +
        '</a>'
      );
    }).join('');
  }

  function openSearch() {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    if (input) {
      input.focus();
      input.select();
    }
    if (!searchIndex && !loadingIndex) {
      loadingIndex = true;
      fetch('/search-index.json')
        .then(function (r) { return r.json(); })
        .then(function (data) {
          searchIndex = data;
          renderResults(input ? input.value : '');
        })
        .catch(function () {
          if (resultsBox) resultsBox.innerHTML = '<div class="md-sres-empty">索引加载失败</div>';
        });
    } else {
      renderResults(input ? input.value : '');
    }
  }

  function closeSearch() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  if (openBtn) openBtn.addEventListener('click', openSearch);
  if (closeBg) closeBg.addEventListener('click', closeSearch);
  if (escBtn) escBtn.addEventListener('click', closeSearch);
  if (input) input.addEventListener('input', function () { renderResults(input.value); });

  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal && modal.classList.contains('is-open')) closeSearch();
      else openSearch();
    } else if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
      closeSearch();
    }
  });
})();
