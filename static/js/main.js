/* Complete3D project page: selectors, comparison sliders, results table. No dependencies. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------ */
  /* Data: every image the page shows is listed here.                    */
  /* ------------------------------------------------------------------ */

  var QUAL = {
    dir: 'static/img/qual/',
    ext: '.webp',
    scenes: [
      { id: '5eb31827b7', label: 'Scene 1' },
      { id: '7b6477cb95', label: 'Scene 2' },
      { id: 'bde1e479ad', label: 'Scene 3' }
    ],
    left: [
      { value: 'input', label: 'Input points' },
      { value: 'vggt', label: 'VGGT-Ω' },
      { value: 'da3', label: 'DA3' },
      { value: 'lingbot', label: 'LingBot-Map' },
      { value: 'murre', label: 'Murre' },
      { value: 'genrecon', label: 'GenRecon' },
      { value: 'gt', label: 'Reference scan' }
    ],
    right: [
      { value: 'ours_est', label: 'Complete3D (Esti.)', ours: true },
      { value: 'ours_pc', label: 'Complete3D (P.C. Prior)', ours: true }
    ]
  };

  var COV = {
    dir: 'static/img/views/',
    ext: '.webp',
    scenes: [
      { id: '38d58a7a31', label: 'Classroom' },
      { id: 'e7af285f7d', label: 'Bathroom' }
    ],
    views: [
      { value: '04', label: '4' },
      { value: '08', label: '8' },
      { value: '16', label: '16' },
      { value: '32', label: '32' }
    ],
    source: [
      { value: 'esti', label: 'Estimated' },
      { value: 'pc', label: 'P.C. Prior' }
    ],
    left: [
      { value: 'input', label: 'Input points' },
      { value: 'gt', label: 'Reference scan' }
    ]
  };

  var SCAN = {
    dir: 'static/img/scan/',
    ext: '.png',
    scenes: [
      { id: 'f9f95681fd', label: 'Scene 1' },
      { id: 'e3b3b0d0c7', label: 'Scene 2' },
      { id: 'e3c1da58dd', label: 'Scene 3' }
    ]
  };

  var NAV = {
    dir: 'static/img/nav/',
    ext: '.png',
    scenes: [
      { id: 'fb05e13ad1', label: 'Office' },
      { id: 'f248c2bcdc', label: 'Lab' },
      { id: 'f6659a3107', label: 'Conference room' }
    ]
  };

  /* 8 input views. Columns: CD, F@10, NC, Compl., D-RMSE, N-Ang. (paper, Table 1a) */
  var RESULTS = {
    better: ['low', 'high', 'high', 'high', 'low', 'low'],
    digits: [4, 3, 3, 3, 3, 2],
    sets: [
      {
        id: 'scannetpp', label: 'ScanNet++',
        rows: [
          ['DA3', 0.1197, 0.679, 0.661, 0.833, 0.332, 29.05],
          ['VGGT-Ω', 0.1192, 0.688, 0.673, 0.835, 0.347, 28.76],
          ['LingBot-Map', 0.1462, 0.572, 0.614, 0.838, 0.385, 31.29],
          ['Murre', 0.1905, 0.615, 0.594, 0.735, 0.536, 35.69],
          ['GenRecon', 0.0916, 0.793, 0.761, 0.978, 0.277, 17.64],
          ['Complete3D (Esti.)', 0.0754, 0.856, 0.777, 0.980, 0.231, 16.62],
          ['Complete3D (P.C. Prior)', 0.0626, 0.886, 0.817, 0.986, 0.171, 12.97]
        ]
      },
      {
        id: 'replica', label: 'Replica',
        rows: [
          ['DA3', 0.0925, 0.850, 0.760, 0.922, 0.289, 20.12],
          ['VGGT-Ω', 0.0999, 0.822, 0.726, 0.917, 0.282, 23.18],
          ['LingBot-Map', 0.1225, 0.737, 0.687, 0.924, 0.349, 26.32],
          ['Murre', 0.2454, 0.606, 0.591, 0.885, 0.739, 34.87],
          ['GenRecon', 0.1065, 0.753, 0.757, 0.971, 0.339, 12.94],
          ['Complete3D (Esti.)', 0.0648, 0.839, 0.813, 0.991, 0.273, 11.68],
          ['Complete3D (P.C. Prior)', 0.0516, 0.875, 0.857, 0.994, 0.148, 8.48]
        ]
      }
    ]
  };

  /* ------------------------------------------------------------------ */
  /* Helpers                                                              */
  /* ------------------------------------------------------------------ */

  /* Builds a row of pill buttons; returns a setter for the active value. */
  function pills(container, options, initial, onChange) {
    if (!container) { return function () {}; }
    var buttons = options.map(function (opt) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill' + (opt.ours ? ' is-ours' : '');
      b.textContent = opt.label;
      b.dataset.value = opt.value || opt.id;
      b.addEventListener('click', function () { set(b.dataset.value, true); });
      container.appendChild(b);
      return b;
    });
    function set(value, notify) {
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.value === value)); });
      if (notify) { onChange(value); }
    }
    set(initial, false);
    return set;
  }

  function labelOf(options, value) {
    for (var i = 0; i < options.length; i++) {
      if ((options[i].value || options[i].id) === value) { return options[i].label; }
    }
    return '';
  }

  /* Before/after slider: a transparent range input drives the clip position. */
  function initCompare(el) {
    var range = $('.cmp-range', el);
    var apply = function () { el.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', apply);
    apply();
    [['.cmp-a', 'is-missing-a'], ['.cmp-b', 'is-missing-b']].forEach(function (pair) {
      var img = $(pair[0], el);
      img.addEventListener('error', function () { el.classList.add(pair[1]); });
      img.addEventListener('load', function () { el.classList.remove(pair[1]); });
    });
  }

  function setCompare(el, leftSrc, rightSrc, leftTag, rightTag) {
    var a = $('.cmp-a', el), b = $('.cmp-b', el);
    if (a.getAttribute('src') !== leftSrc) { a.setAttribute('src', leftSrc); }
    if (b.getAttribute('src') !== rightSrc) { b.setAttribute('src', rightSrc); }
    if (leftTag !== undefined) { $('.cmp-tag-a', el).textContent = leftTag; }
    if (rightTag !== undefined) { $('.cmp-tag-b', el).textContent = rightTag; }
  }

  function preload(urls) {
    var run = function () { urls.forEach(function (u) { var i = new Image(); i.src = u; }); };
    if ('requestIdleCallback' in window) { window.requestIdleCallback(run); } else { setTimeout(run, 400); }
  }

  /* Static figures: show a placeholder if the file is not there yet. */
  $$('.figure img').forEach(function (img) {
    var fig = img.closest('.figure');
    img.addEventListener('error', function () { fig.classList.add('is-missing'); });
    img.addEventListener('load', function () { fig.classList.remove('is-missing'); });
    if (img.complete && img.getAttribute('src') && img.naturalWidth === 0) { fig.classList.add('is-missing'); }
  });

  $$('.cmp').forEach(initCompare);

  /* ------------------------------------------------------------------ */
  /* Comparison with baselines                                            */
  /* ------------------------------------------------------------------ */
  (function () {
    var el = $('#cmp-main');
    if (!el) { return; }
    var state = { scene: QUAL.scenes[0].id, left: 'genrecon', right: 'ours_est' };
    var url = function (scene, key) { return QUAL.dir + scene + '_' + key + QUAL.ext; };
    function render() {
      setCompare(el, url(state.scene, state.left), url(state.scene, state.right),
        labelOf(QUAL.left, state.left), labelOf(QUAL.right, state.right));
    }
    function warm() {
      preload(QUAL.left.concat(QUAL.right).map(function (m) { return url(state.scene, m.value); }));
    }
    pills($('#cmp-scenes'), QUAL.scenes, state.scene, function (v) { state.scene = v; render(); warm(); });
    pills($('#cmp-left'), QUAL.left, state.left, function (v) { state.left = v; render(); });
    pills($('#cmp-right'), QUAL.right, state.right, function (v) { state.right = v; render(); });
    render();
    warm();
  })();

  /* ------------------------------------------------------------------ */
  /* Input coverage                                                       */
  /* ------------------------------------------------------------------ */
  (function () {
    var el = $('#cov-main');
    if (!el) { return; }
    var state = { scene: COV.scenes[0].id, views: '08', source: 'esti', left: 'input' };
    function leftUrl() {
      if (state.left === 'gt') { return COV.dir + state.scene + '_gt' + COV.ext; }
      return COV.dir + state.scene + '_' + state.source + '_' + state.views + '_input' + COV.ext;
    }
    function rightUrl() {
      return COV.dir + state.scene + '_' + state.source + '_' + state.views + '_result' + COV.ext;
    }
    function render() {
      var n = parseInt(state.views, 10);
      setCompare(el, leftUrl(), rightUrl(),
        state.left === 'gt' ? 'Reference scan' : 'Input points, ' + n + ' views',
        'Complete3D, ' + n + ' views');
    }
    pills($('#cov-scenes'), COV.scenes, state.scene, function (v) { state.scene = v; render(); });
    pills($('#cov-views'), COV.views, state.views, function (v) { state.views = v; render(); });
    pills($('#cov-source'), COV.source, state.source, function (v) { state.source = v; render(); });
    pills($('#cov-left'), COV.left, state.left, function (v) { state.left = v; render(); });
    render();
  })();

  /* ------------------------------------------------------------------ */
  /* Completion from partial scans                                        */
  /* ------------------------------------------------------------------ */
  (function () {
    var el = $('#scan-main');
    if (!el) { return; }
    function render(scene) {
      setCompare(el, SCAN.dir + scene + '_input' + SCAN.ext, SCAN.dir + scene + '_merged' + SCAN.ext);
    }
    pills($('#scan-scenes'), SCAN.scenes, SCAN.scenes[0].id, render);
    render(SCAN.scenes[0].id);
  })();

  /* ------------------------------------------------------------------ */
  /* Navigation                                                           */
  /* ------------------------------------------------------------------ */
  (function () {
    var scan = $('#nav-scan'), ours = $('#nav-ours');
    if (!scan || !ours) { return; }
    function render(scene) {
      scan.src = NAV.dir + scene + '_scan' + NAV.ext;
      ours.src = NAV.dir + scene + '_complete3d' + NAV.ext;
    }
    pills($('#nav-scenes'), NAV.scenes, NAV.scenes[0].id, render);
    render(NAV.scenes[0].id);
  })();

  /* ------------------------------------------------------------------ */
  /* Results table: best in bold, second-best underlined, per column      */
  /* ------------------------------------------------------------------ */
  (function () {
    var body = $('#res-table tbody'), tabs = $('#res-tabs');
    if (!body || !tabs) { return; }

    function rank(rows, col) {
      var vals = rows.map(function (r) { return r[col + 1]; });
      var sorted = vals.slice().sort(function (a, b) {
        return RESULTS.better[col] === 'low' ? a - b : b - a;
      });
      return { best: sorted[0], second: sorted[1] };
    }

    function render(set) {
      body.innerHTML = '';
      var ranks = RESULTS.better.map(function (_, c) { return rank(set.rows, c); });
      set.rows.forEach(function (row) {
        var tr = document.createElement('tr');
        if (row[0].indexOf('Complete3D') === 0) { tr.className = 'is-ours'; }
        var name = document.createElement('td');
        name.textContent = row[0];
        tr.appendChild(name);
        for (var c = 0; c < RESULTS.better.length; c++) {
          var td = document.createElement('td');
          var v = row[c + 1];
          var text = v.toFixed(RESULTS.digits[c]);
          if (v === ranks[c].best) {
            var s = document.createElement('strong'); s.textContent = text; td.appendChild(s);
          } else if (v === ranks[c].second) {
            var u = document.createElement('u'); u.textContent = text; td.appendChild(u);
          } else {
            td.textContent = text;
          }
          tr.appendChild(td);
        }
        body.appendChild(tr);
      });
    }

    var buttons = RESULTS.sets.map(function (set, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tab';
      b.setAttribute('role', 'tab');
      b.textContent = set.label;
      b.addEventListener('click', function () { select(i); });
      tabs.appendChild(b);
      return b;
    });
    function select(i) {
      buttons.forEach(function (b, j) { b.setAttribute('aria-selected', String(i === j)); });
      render(RESULTS.sets[i]);
    }
    select(0);
  })();

  /* ------------------------------------------------------------------ */
  /* BibTeX copy and figure zoom                                          */
  /* ------------------------------------------------------------------ */
  (function () {
    var btn = $('#bib-copy'), code = $('#bib-code');
    if (btn && code && navigator.clipboard) {
      btn.addEventListener('click', function () {
        navigator.clipboard.writeText(code.textContent.trim()).then(function () {
          btn.textContent = 'Copied';
          setTimeout(function () { btn.textContent = 'Copy'; }, 1500);
        });
      });
    } else if (btn) {
      btn.hidden = true;
    }

    var dialog = $('#zoom'), big = $('#zoom-img');
    if (!dialog || typeof dialog.showModal !== 'function') { return; }
    $$('.zoomable img').forEach(function (img) {
      img.addEventListener('click', function () {
        big.src = img.currentSrc || img.src;
        big.alt = img.alt;
        dialog.showModal();
      });
    });
    $('#zoom-close').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) { dialog.close(); } });
  })();
})();
