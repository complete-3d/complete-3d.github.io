/* Complete3D project page: selectors, comparison sliders, results table. No dependencies. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------ */
  /* Data: every image the page shows is listed here.                    */
  /* ------------------------------------------------------------------ */

  var QUAL = {
    /* One orbit video and one poster (first frame) per scene and method:
       <videoDir><scene>_<key>.mp4 and <posterDir><scene>_<key>.jpg.
       All videos of a scene share the camera path, frame count and frame rate. */
    videoDir: 'static/video/qual/',
    posterDir: 'static/img/qual/',
    scenes: [
      { id: '5eb31827b7', label: 'Scene 1' },
      { id: '7b6477cb95', label: 'Scene 2' },
      { id: 'bde1e479ad', label: 'Scene 3' },
      { id: '7831862f02', label: 'Scene 4' },
      { id: 'c4c04e6d6c', label: 'Scene 5' },
      { id: 'd755b3d9d8', label: 'Scene 6' },
      { id: 'fb5a96b1a2', label: 'Scene 7' },
      { id: 'bcd2436daf', label: 'Scene 8' },
      { id: 'c49a8c6cff', label: 'Scene 9' },
      { id: '25f3b7a318', label: 'Scene 10' }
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

  var SCAN = {
    /* Three orbit videos per scene on one shared camera path, plus posters:
       <videoDir><scene>_<mode>.mp4 and <posterDir><scene>_<mode>.jpg,
       with <mode> = scan | complete | colour. */
    videoDir: 'static/video/scan/',
    posterDir: 'static/img/scan/',
    scenes: [
      { id: 'f9f95681fd', label: 'Scene 1' },
      { id: 'e3b3b0d0c7', label: 'Scene 2' },
      { id: 'e3c1da58dd', label: 'Scene 3' }
    ],
    modes: [
      { value: 'scan', label: 'Partial scan' },
      { value: 'complete', label: 'Complete3D', ours: true },
      { value: 'colour', label: 'Highlight completion', ours: true }
    ]
  };

  var NAV = {
    /* One composed video (1440x720) and one poster per scene:
       <videoDir><scene>.mp4 and <posterDir><scene>.jpg. */
    videoDir: 'static/video/nav/',
    posterDir: 'static/img/nav/',
    scenes: [
      { id: 'fb05e13ad1', label: 'Office' },
      { id: 'f248c2bcdc', label: 'Lab' },
      { id: 'f6659a3107', label: 'Conference room' },
      { id: 'e3ecd49e2b', label: 'Office' },
      { id: 'f3d64c30f8', label: 'Apartment' },
      { id: 'ea3b3710a2', label: 'Bedroom' }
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
      img.addEventListener('loadeddata', function () { el.classList.remove(pair[1]); });
    });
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
    var a = $('.cmp-a', el), b = $('.cmp-b', el);   /* a: left (baseline), b: right (ours) */
    var toggle = $('#cmp-toggle'), dotsEl = $('#cmp-dots');
    var state = { scene: 0, left: 'vggt', right: 'ours_est' };
    var wantPlay = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var visible = !('IntersectionObserver' in window);

    function file(dir, key, ext) { return dir + QUAL.scenes[state.scene].id + '_' + key + ext; }

    function play() {
      if (!wantPlay || !visible) { return; }
      [a, b].forEach(function (v) {
        var p = v.play();
        if (p && p.catch) { p.catch(function () {}); }
      });
    }
    function pause() { a.pause(); b.pause(); }

    /* Loads a new source; when `other` is given, starts at the other video's time so both stay aligned. */
    function load(video, key, other) {
      var url = file(QUAL.videoDir, key, '.mp4');
      if (video.getAttribute('src') === url) { return; }
      el.classList.remove(video === a ? 'is-missing-a' : 'is-missing-b');
      video.poster = file(QUAL.posterDir, key, '.jpg');
      video.src = url;
      video.load();
      video.addEventListener('loadedmetadata', function () {
        if (other && other.readyState >= 1 && isFinite(other.currentTime)) {
          try { video.currentTime = other.currentTime; } catch (e) { /* not seekable yet */ }
        }
        play();
      }, { once: true });
    }

    /* Both videos loop on their own; pull the left one back when they drift apart. */
    setInterval(function () {
      if (a.paused || b.paused || a.readyState < 2 || b.readyState < 2) { return; }
      var d = Math.abs(a.currentTime - b.currentTime);
      var nearLoop = b.duration && d > b.duration - 0.25;
      if (d > 0.08 && !nearLoop) { a.currentTime = b.currentTime; }
    }, 250);

    var dots = QUAL.scenes.map(function (scene, i) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'carousel-dot';
      d.setAttribute('aria-label', scene.label);
      d.addEventListener('click', function () { go(i); });
      dotsEl.appendChild(d);
      return d;
    });

    function labels() {
      $('.cmp-tag-a', el).textContent = labelOf(QUAL.left, state.left);
      $('.cmp-tag-b', el).textContent = labelOf(QUAL.right, state.right);
      dots.forEach(function (d, i) { d.setAttribute('aria-current', String(i === state.scene)); });
    }

    function go(i) {
      var n = QUAL.scenes.length;
      state.scene = ((i % n) + n) % n;
      load(b, state.right, null);
      load(a, state.left, null);
      labels();
    }

    pills($('#cmp-left'), QUAL.left, state.left, function (v) { state.left = v; load(a, v, b); labels(); });
    pills($('#cmp-right'), QUAL.right, state.right, function (v) { state.right = v; load(b, v, a); labels(); });
    $('#cmp-prev').addEventListener('click', function () { go(state.scene - 1); });
    $('#cmp-next').addEventListener('click', function () { go(state.scene + 1); });

    toggle.textContent = wantPlay ? 'Pause' : 'Play';
    toggle.addEventListener('click', function () {
      wantPlay = !wantPlay;
      toggle.textContent = wantPlay ? 'Pause' : 'Play';
      if (wantPlay) { play(); } else { pause(); }
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) { play(); } else { pause(); }
      }, { threshold: 0.2 }).observe(el);
    }

    go(0);
  })();

  /* ------------------------------------------------------------------ */
  /* Completion from partial scans                                        */
  /* ------------------------------------------------------------------ */
  (function () {
    var box = $('#scan-box');
    if (!box) { return; }
    var vids = $$('.scan-video', box), front = 0, token = 0;
    var toggle = $('#scan-toggle'), dotsEl = $('#scan-dots');
    var state = { scene: 0, mode: 'complete' };
    var wantPlay = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var visible = !('IntersectionObserver' in window);

    function play() {
      if (!wantPlay || !visible) { return; }
      var p = vids[front].play();
      if (p && p.catch) { p.catch(function () {}); }
    }

    /* The next version loads in the hidden video; the two swap once it is ready.
       With keepTime, the new video starts where the current one is in its turn. */
    function show(keepTime) {
      var id = SCAN.scenes[state.scene].id;
      var url = SCAN.videoDir + id + '_' + state.mode + '.mp4';
      var poster = SCAN.posterDir + id + '_' + state.mode + '.jpg';
      var cur = vids[front], next = vids[1 - front];
      if (cur.getAttribute('src') === url) { return; }
      box.classList.remove('is-missing');
      var mine = ++token;

      if (!cur.getAttribute('src')) {   /* first load: no swap needed */
        cur.poster = poster;
        cur.src = url;
        cur.load();
        play();
        return;
      }

      var swap = function () {
        if (mine !== token) { return; }
        next.classList.remove('is-back');
        cur.classList.add('is-back');
        cur.pause();
        front = 1 - front;
        play();
      };
      next.poster = poster;
      next.src = url;
      next.load();
      next.addEventListener('loadedmetadata', function () {
        if (mine !== token) { return; }
        var t = keepTime && isFinite(cur.currentTime) ? cur.currentTime : 0;
        if (t > 0.05) {
          next.addEventListener('seeked', swap, { once: true });
          try { next.currentTime = t; } catch (e) { swap(); }
        } else {
          next.addEventListener('loadeddata', swap, { once: true });
        }
      }, { once: true });
    }

    vids.forEach(function (v) {
      v.addEventListener('error', function () { if (v.getAttribute('src')) { box.classList.add('is-missing'); } });
    });

    var dots = SCAN.scenes.map(function (scene, i) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'carousel-dot';
      d.setAttribute('aria-label', scene.label);
      d.addEventListener('click', function () { go(i); });
      dotsEl.appendChild(d);
      return d;
    });

    function go(i) {
      var n = SCAN.scenes.length;
      state.scene = ((i % n) + n) % n;
      dots.forEach(function (d, j) { d.setAttribute('aria-current', String(j === state.scene)); });
      show(false);
    }

    pills($('#scan-mode'), SCAN.modes, state.mode, function (v) { state.mode = v; show(true); });
    $('#scan-prev').addEventListener('click', function () { go(state.scene - 1); });
    $('#scan-next').addEventListener('click', function () { go(state.scene + 1); });

    toggle.textContent = wantPlay ? 'Pause' : 'Play';
    toggle.addEventListener('click', function () {
      wantPlay = !wantPlay;
      toggle.textContent = wantPlay ? 'Pause' : 'Play';
      if (wantPlay) { play(); } else { vids[front].pause(); }
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) { play(); } else { vids[front].pause(); }
      }, { threshold: 0.2 }).observe(box);
    }

    go(0);
  })();

  /* ------------------------------------------------------------------ */
  /* Navigation                                                           */
  /* ------------------------------------------------------------------ */
  (function () {
    var box = $('#nav-box'), video = $('#nav-video');
    if (!box || !video) { return; }
    var toggle = $('#nav-toggle'), dotsEl = $('#nav-dots');
    var index = 0;
    var wantPlay = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var visible = !('IntersectionObserver' in window);

    function play() {
      if (!wantPlay || !visible) { return; }
      var p = video.play();
      if (p && p.catch) { p.catch(function () {}); }
    }

    var dots = NAV.scenes.map(function (scene, i) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'carousel-dot';
      d.setAttribute('aria-label', scene.label);
      d.addEventListener('click', function () { go(i); });
      dotsEl.appendChild(d);
      return d;
    });

    function go(i) {
      var n = NAV.scenes.length;
      index = ((i % n) + n) % n;
      var id = NAV.scenes[index].id;
      box.classList.remove('is-missing');
      video.poster = NAV.posterDir + id + '.jpg';
      video.src = NAV.videoDir + id + '.mp4';
      video.load();
      dots.forEach(function (d, j) { d.setAttribute('aria-current', String(j === index)); });
      play();
    }

    video.addEventListener('error', function () { box.classList.add('is-missing'); });
    video.addEventListener('loadeddata', function () { box.classList.remove('is-missing'); });
    $('#nav-prev').addEventListener('click', function () { go(index - 1); });
    $('#nav-next').addEventListener('click', function () { go(index + 1); });

    toggle.textContent = wantPlay ? 'Pause' : 'Play';
    toggle.addEventListener('click', function () {
      wantPlay = !wantPlay;
      toggle.textContent = wantPlay ? 'Pause' : 'Play';
      if (wantPlay) { play(); } else { video.pause(); }
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) { play(); } else { video.pause(); }
      }, { threshold: 0.2 }).observe(box);
    }

    go(0);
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
