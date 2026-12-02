/* Complete3D project page: selectors, comparison slider, video carousels. No dependencies. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------ */
  /* Data: every image the page shows is listed here.                    */
  /* ------------------------------------------------------------------ */

  var QUAL = {
    /* Results from 32 input views. One orbit video and one poster (first frame)
       per scene and method: <videoDir><scene>_<key>.mp4 and <posterDir><scene>_<key>.jpg.
       All videos of a scene share the camera path, frame count and frame rate. */
    videoDir: 'static/video/qual/',
    posterDir: 'static/img/qual/',
    scenes: [
      { id: '5eb31827b7', label: 'Scene 1', set: 'ScanNet++' },
      { id: '7b6477cb95', label: 'Scene 2', set: 'ScanNet++' },
      { id: 'bde1e479ad', label: 'Scene 3', set: 'ScanNet++' },
      { id: '7831862f02', label: 'Scene 4', set: 'ScanNet++' },
      { id: 'c4c04e6d6c', label: 'Scene 5', set: 'ScanNet++' },
      { id: 'd755b3d9d8', label: 'Scene 6', set: 'ScanNet++' },
      { id: 'frl_apartment_3', label: 'Scene 7', set: 'Replica' },
      { id: 'room_0', label: 'Scene 8', set: 'Replica' }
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
       <videoDir><scene>_<mode>.mp4 and <posterDir><scene>_<mode>.jpg.
       scan: the partial scan (left side); complete / colour: the completed
       scene in gray / with the generated part highlighted (right side). */
    videoDir: 'static/video/scan/',
    posterDir: 'static/img/scan/',
    scenes: [
      { id: 'f9f95681fd', label: 'Scene 1' },
      { id: 'e3b3b0d0c7', label: 'Scene 2' },
      { id: 'e3c1da58dd', label: 'Scene 3' }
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

  /* Two synchronized videos under the drag handle of a .cmp element
     (.cmp-a: left, .cmp-b: right), with a play / pause button.
     Returns a setter per side; with keepTime the new video joins the other side's time. */
  function videoCompare(el, toggle) {
    var a = $('.cmp-a', el), b = $('.cmp-b', el);
    var wantPlay = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var visible = !('IntersectionObserver' in window);

    function play() {
      if (!wantPlay || !visible) { return; }
      [a, b].forEach(function (v) {
        var p = v.play();
        if (p && p.catch) { p.catch(function () {}); }
      });
    }
    function pause() { a.pause(); b.pause(); }

    function load(video, other, url, poster, keepTime) {
      if (video.getAttribute('src') === url) { return; }
      el.classList.remove(video === a ? 'is-missing-a' : 'is-missing-b');
      video.poster = poster;
      video.src = url;
      video.load();
      video.addEventListener('loadedmetadata', function () {
        if (keepTime && other.readyState >= 1 && isFinite(other.currentTime)) {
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

    return {
      left: function (url, poster, keepTime) { load(a, b, url, poster, keepTime); },
      right: function (url, poster, keepTime) { load(b, a, url, poster, keepTime); }
    };
  }

  /* One dot per scene; returns a function that marks the current one. */
  function sceneDots(container, scenes, onPick) {
    var dots = scenes.map(function (scene, i) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'carousel-dot';
      d.setAttribute('aria-label', scene.label);
      d.addEventListener('click', function () { onPick(i); });
      container.appendChild(d);
      return d;
    });
    return function (index) {
      dots.forEach(function (d, i) { d.setAttribute('aria-current', String(i === index)); });
    };
  }

  /* ------------------------------------------------------------------ */
  /* Comparison with baselines                                            */
  /* ------------------------------------------------------------------ */
  (function () {
    var el = $('#cmp-main');
    if (!el) { return; }
    var pair = videoCompare(el, $('#cmp-toggle'));
    var state = { scene: 0, left: 'vggt', right: 'ours_est' };

    function url(key) { return QUAL.videoDir + QUAL.scenes[state.scene].id + '_' + key + '.mp4'; }
    function poster(key) { return QUAL.posterDir + QUAL.scenes[state.scene].id + '_' + key + '.jpg'; }

    function labels() {
      $('.cmp-tag-a', el).textContent = labelOf(QUAL.left, state.left);
      $('.cmp-tag-b', el).textContent = labelOf(QUAL.right, state.right);
    }

    function go(i) {
      var n = QUAL.scenes.length;
      state.scene = ((i % n) + n) % n;
      pair.right(url(state.right), poster(state.right), false);
      pair.left(url(state.left), poster(state.left), false);
      mark(state.scene);
      $('#cmp-caption').textContent = QUAL.scenes[state.scene].set + ' · scene ' + (state.scene + 1) + ' of ' + n;
    }
    var mark = sceneDots($('#cmp-dots'), QUAL.scenes, go);

    pills($('#cmp-left'), QUAL.left, state.left, function (v) {
      state.left = v;
      pair.left(url(v), poster(v), true);
      labels();
    });
    pills($('#cmp-right'), QUAL.right, state.right, function (v) {
      state.right = v;
      pair.right(url(v), poster(v), true);
      labels();
    });
    $('#cmp-prev').addEventListener('click', function () { go(state.scene - 1); });
    $('#cmp-next').addEventListener('click', function () { go(state.scene + 1); });

    labels();
    go(0);
  })();

  /* ------------------------------------------------------------------ */
  /* Completion from partial scans                                        */
  /* ------------------------------------------------------------------ */
  (function () {
    var el = $('#scan-main');
    if (!el) { return; }
    var pair = videoCompare(el, $('#scan-toggle'));
    var highlight = $('#scan-highlight');
    var state = { scene: 0, highlight: true };

    function url(mode) { return SCAN.videoDir + SCAN.scenes[state.scene].id + '_' + mode + '.mp4'; }
    function poster(mode) { return SCAN.posterDir + SCAN.scenes[state.scene].id + '_' + mode + '.jpg'; }
    /* Right side: the completed scene, with or without the generated part in colour. */
    function rightMode() { return state.highlight ? 'colour' : 'complete'; }

    function go(i) {
      var n = SCAN.scenes.length;
      state.scene = ((i % n) + n) % n;
      pair.right(url(rightMode()), poster(rightMode()), false);
      pair.left(url('scan'), poster('scan'), false);
      mark(state.scene);
    }
    var mark = sceneDots($('#scan-dots'), SCAN.scenes, go);

    highlight.setAttribute('aria-checked', String(state.highlight));
    highlight.addEventListener('click', function () {
      state.highlight = !state.highlight;
      highlight.setAttribute('aria-checked', String(state.highlight));
      pair.right(url(rightMode()), poster(rightMode()), true);
    });
    $('#scan-prev').addEventListener('click', function () { go(state.scene - 1); });
    $('#scan-next').addEventListener('click', function () { go(state.scene + 1); });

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
