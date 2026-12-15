/* Make It Happen · Kids — Dino game layer
 * Vector Dino rig (jaw, legs, tail, arm) + nature scene + action choreography + tiny WebAudio SFX.
 * Pure presentation: it never touches the voice/TTS code. kids-demo.html calls DinoGame.* only.
 * Palette comes from the Made in English character sheet (ink / mint / cream / sun / pink / olive).
 */
(function () {
  'use strict';

  // Palette measured from the Made in English Dino sprite sheet (sheet-dino-poses).
  var INK = '#0f0f0d', MINT = '#9fedc5', MINT_D = '#7fd6aa', CREAM = '#fef4db', SUN = '#f0d050',
      PINK = '#f090a0', OLIVE = '#506040', SKY = '#a9d8ff';

  var reduceMotion = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /* ------------------------------------------------------------------ Dino rig */
  // viewBox 320x300, facing right, feet on y=282. Art is dino-side.svg (768x1024 space),
  // cut into moving parts: every one is its own <g class="d-*">.
  var SKIN = '#8fe3c1', BELLY = '#fff6e5', BLUSH = '#ff7ac6', YOLK = '#ffe14d', PLATE = '#56633c', LINE = '#161616';
  var path = function (d, fill, w) {
    return '<path d="' + d + '" fill="' + fill + '"' + (w === 0 ? ' stroke="none"' : ' stroke-width="' + (w || 6) + '"') + '/>';
  };
  var dot = function (x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" stroke-width="5"/>'; };
  var plate = function (d) { return path(d, PLATE); };
  // every part shares the same placement and outline style
  var part = function (cls, inner) {
    return '<g class="' + cls + '"><g class="d-art" transform="translate(160 282) scale(.32) translate(-384 -968)" stroke="' + LINE + '" stroke-linejoin="round" stroke-linecap="round">' + inner + '</g></g>';
  };

  var DINO_SVG =
    '<svg class="dino" id="dino" viewBox="0 0 320 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dino, el dinosaurio">' +
    '<ellipse class="d-shadow" cx="160" cy="283" rx="92" ry="8" fill="' + LINE + '" opacity=".18"/>' +
    '<g class="d-all">' +
      part('d-tail',
        path('M250,690 C180,725 125,705 86,655 C66,630 38,642 42,678 C52,788 140,866 285,862 Z', SKIN) +
        dot(120, 752, 19, BLUSH)) +
      part('d-leg far', path('M425,820 C432,860 434,890 432,915 C430,948 452,960 488,960 L548,960 C584,960 586,914 550,906 C530,901 520,894 520,878 L532,820 Z', SKIN)) +
      part('d-body',
        plate('M270,538 L188,522 Q172,521 181,535 L218,602 Z') + plate('M220,606 L141,616 Q126,620 136,632 L188,696 Z') +
        // torso; its top edge bulges up under the head so no gap opens when the head tilts
        path('M270,452 C330,370 470,390 522,498 C520,528 545,550 560,585 C600,670 600,770 545,835 C500,885 430,900 360,895 C270,890 200,850 180,780 C155,700 180,600 245,530 C275,500 285,478 270,452 Z', SKIN, 0) +
        '<path d="M522,498 C520,528 545,550 560,585 C600,670 600,770 545,835 C500,885 430,900 360,895 C270,890 200,850 180,780 C155,700 180,600 245,530 C275,500 285,478 270,452" fill="none" stroke-width="6"/>' +
        path('M522,498 C520,528 545,550 560,585 C600,670 600,770 545,835 C515,868 478,884 438,891 C372,872 340,815 346,735 C354,625 430,525 522,498 Z', BELLY) +
        '<path d="M370,742 Q470,772 581,736 M376,806 Q465,838 562,810" fill="none" stroke-width="4"/>' +
        dot(262, 636, 31, BLUSH) + dot(302, 702, 17, YOLK)) +
      part('d-leg near',
        path('M255,757 C305,730 378,755 378,820 C378,850 364,868 366,890 C368,908 384,908 400,914 C440,927 436,968 396,968 L288,968 C256,968 250,945 260,926 C270,904 264,888 248,870 C215,828 218,778 255,757 Z', SKIN) +
        '<path d="M394,968 Q390,954 399,944 M362,968 Q358,954 367,944" fill="none" stroke-width="5"/>') +
      '<g class="d-head">' +
        part('d-skull',
          plate('M352,148 L369,87 Q375,74 386,84 L434,136 Z') + plate('M270,212 L262,134 Q262,119 276,125 L342,160 Z') + plate('M244,330 L184,271 Q174,259 190,255 L262,240 Z') +
          path('M440,120 C535,120 595,168 615,232 C680,238 730,284 730,355 C730,364 728,372 724,378 C660,436 592,440 545,401 C520,425 515,465 522,498 C500,512 300,512 270,452 C240,412 224,362 228,300 C236,192 330,120 440,120 Z', SKIN, 0) +
          '<path d="M270,452 C240,412 224,362 228,300 C236,192 330,120 440,120 C535,120 595,168 615,232 C680,238 730,284 730,355 C730,364 728,372 724,378" fill="none" stroke-width="6"/>') +
        // inside of the mouth, hidden behind the jaw until it drops
        part('d-mouth', path('M548,405 C592,438 660,436 718,386 C708,438 660,462 600,462 C560,462 540,440 548,405 Z', BLUSH, 4)) +
        part('d-jaw',
          path('M545,401 C592,440 660,436 724,378 C728,430 675,472 595,475 C565,476 538,484 522,498 C515,465 520,425 545,401 Z', SKIN, 0) +
          '<path d="M724,378 C728,430 675,472 595,475 C565,476 538,484 522,498" fill="none" stroke-width="6"/>' +
          '<path d="M545,401 C592,440 660,436 712,390 M545,401 Q553,388 570,388" fill="none" stroke-width="6"/>' +
          '<path d="M522,498 Q500,508 476,504" fill="none" stroke-width="5"/>') +
        part('d-face',
          '<ellipse cx="492" cy="355" rx="39" ry="24" fill="' + BLUSH + '" stroke-width="4"/>' +
          '<circle cx="678" cy="300" r="6.5" fill="' + LINE + '" stroke="none"/><circle cx="705" cy="312" r="5.5" fill="' + LINE + '" stroke="none"/>' +
          dot(298, 262, 22, YOLK) +
          '<g class="d-eye"><ellipse cx="522" cy="248" rx="50" ry="62" fill="#fff" stroke-width="6"/>' +
          '<ellipse cx="534" cy="256" rx="31" ry="39" fill="' + LINE + '" stroke="none"/>' +
          '<circle cx="546" cy="239" r="12" fill="#fff" stroke="none"/><circle cx="524" cy="275" r="5" fill="#fff" stroke="none"/>' +
          '<ellipse class="d-lid" cx="522" cy="248" rx="51" ry="63" fill="' + SKIN + '" stroke-width="6"/></g>') +
      '</g>' +
      part('d-arm',
        path('M466,584 C505,576 538,604 582,604 C620,606 622,648 592,656 C550,670 494,668 464,642 C440,620 444,590 466,584 Z', SKIN) +
        '<path d="M611,622 L594,625 M608,642 L592,640" fill="none" stroke-width="4"/>') +
    '</g></svg>';

  var FX_HTML =
    '<svg class="fx-food" viewBox="0 0 60 60" aria-hidden="true"><g stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round">' +
      '<circle cx="30" cy="34" r="20" fill="' + PINK + '"/><path d="M30 14 C30 8 34 5 40 5 C40 11 36 15 30 14 Z" fill="' + MINT + '"/>' +
      '<path d="M20 28 C21 24 24 22 27 22" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></svg>' +
    '<svg class="fx-bush" viewBox="0 0 160 90" aria-hidden="true"><g stroke="' + INK + '" stroke-width="4.5">' +
      '<circle cx="36" cy="58" r="30" fill="#4fb57e"/><circle cx="80" cy="42" r="38" fill="#5fcf9a"/><circle cx="124" cy="58" r="30" fill="#4fb57e"/>' +
      '<rect x="6" y="64" width="148" height="26" fill="#4fb57e" stroke="none"/></g>' +
      '<g fill="' + PINK + '" stroke="' + INK + '" stroke-width="2.5"><circle cx="60" cy="34" r="6"/><circle cx="104" cy="28" r="6"/><circle cx="84" cy="54" r="5"/></g></svg>' +
    '<svg class="fx-roar" viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round">' +
      '<path class="rw rw1" d="M30 36 C48 44 48 76 30 84"/><path class="rw rw2" d="M52 24 C80 38 80 82 52 96"/><path class="rw rw3" d="M76 12 C112 32 112 88 76 108"/></svg>';

  /* --------------------------------------------------------------- nature scene */
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function sceneParts() {
    var rnd = mulberry(11);
    var layer = function (depth, cls, inner) {
      return '<svg class="sl ' + cls + '" data-depth="' + depth + '" viewBox="0 0 800 460" preserveAspectRatio="xMidYMax slice" style="--d:' + depth + '" aria-hidden="true">' + inner + '</svg>';
    };
    var S = 'stroke="' + INK + '" stroke-linejoin="round" stroke-linecap="round"';
    var defs = '<defs><pattern id="md" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="' + INK + '" opacity=".28"/></pattern></defs>';

    // sun with a face
    var rays = '';
    for (var i = 0; i < 10; i++) { rays += '<line x1="0" y1="-50" x2="0" y2="-64" transform="rotate(' + (i * 36) + ')" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>'; }
    var sun = '<g transform="translate(560 96)"><g class="sun-rays">' + rays + '</g>' +
      '<circle r="38" fill="' + SUN + '" stroke="' + INK + '" stroke-width="4.5"/>' +
      '<circle cx="-12" cy="-5" r="3.4" fill="' + INK + '"/><circle cx="12" cy="-5" r="3.4" fill="' + INK + '"/>' +
      '<path d="M-12 8 Q0 21 12 8" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<circle cx="-22" cy="6" r="5" fill="' + PINK + '" opacity=".6"/><circle cx="22" cy="6" r="5" fill="' + PINK + '" opacity=".6"/></g>';

    var cloud = function (x, y, s) {
      var c = [[0, 0, 24], [26, -12, 30], [58, -2, 25], [30, 8, 22]];
      var a = '', b = '';
      c.forEach(function (k) {
        a += '<circle cx="' + k[0] + '" cy="' + k[1] + '" r="' + k[2] + '"/>';
      });
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g fill="#fff" stroke="' + INK + '" stroke-width="9" stroke-linejoin="round">' + a + '<rect x="-14" y="2" width="92" height="28" rx="14"/></g>' +
        '<g fill="#fff">' + a + '<rect x="-12" y="4" width="88" height="24" rx="12"/></g></g>';
    };
    var clouds = '<g class="cloud c1">' + cloud(70, 90, 1.1) + '</g><g class="cloud c2">' + cloud(380, 56, .8) + '</g><g class="cloud c3">' + cloud(520, 150, .7) + '</g>';

    var bird = function (x, y) { return '<g class="bird" transform="translate(' + x + ' ' + y + ')"><path d="M0 0 Q8 -9 16 0 Q24 -9 32 0" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/></g>'; };

    // far mountains (periwinkle, snow caps, halftone shade on the right slope)
    var mtn = function (cx, top, hw, base, fill) {
      var l = cx - hw, r = cx + hw, h = (base - top);
      var cap = 'M' + cx + ' ' + top + ' L' + (cx - hw * .26) + ' ' + (top + h * .26) + ' L' + (cx - hw * .1) + ' ' + (top + h * .2) +
        ' L' + cx + ' ' + (top + h * .31) + ' L' + (cx + hw * .12) + ' ' + (top + h * .2) + ' L' + (cx + hw * .27) + ' ' + (top + h * .27) + ' Z';
      return '<path d="M' + l + ' ' + base + ' L' + cx + ' ' + top + ' L' + r + ' ' + base + ' Z" fill="' + fill + '" ' + S + ' stroke-width="4"/>' +
        '<path d="M' + cx + ' ' + top + ' L' + r + ' ' + base + ' L' + (cx + hw * .25) + ' ' + base + ' Z" fill="url(#md)"/>' +
        '<path d="' + cap + '" fill="#fff" ' + S + ' stroke-width="3.5"/>';
    };
    var far = defs + '<g transform="translate(0 -34)">' + mtn(150, 130, 190, 345, '#b9c6f7') + mtn(560, 150, 170, 345, '#c6b9f2') + mtn(375, 92, 150, 345, '#a9b6f0') + '</g>';

    // rolling hills + pines + round trees
    var pine = function (x, y, s) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-4" y="-6" width="8" height="16" fill="#c98a4b" ' + S + ' stroke-width="3.5"/>' +
        '<path d="M0 -62 L-20 -26 L-9 -26 L-26 4 L26 4 L9 -26 L20 -26 Z" fill="#3f9e6c" ' + S + ' stroke-width="3.5"/></g>';
    };
    var tree = function (x, y, s) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-5" y="-18" width="10" height="28" rx="3" fill="#c98a4b" ' + S + ' stroke-width="3.5"/>' +
        '<g fill="#5fcf9a" ' + S + ' stroke-width="3.5"><circle cx="-15" cy="-34" r="20"/><circle cx="15" cy="-34" r="20"/><circle cx="0" cy="-54" r="24"/></g>' +
        '<circle cx="8" cy="-34" r="3" fill="' + PINK + '"/><circle cx="-12" cy="-46" r="3" fill="' + PINK + '"/></g>';
    };
    var hills = '<g transform="translate(0 -30)"><path d="M-40 350 C60 282 170 262 290 312 C370 246 490 238 590 300 C660 262 750 268 850 320 L850 380 L-40 380 Z" fill="' + MINT + '" ' + S + ' stroke-width="4.5"/>' +
      '<path d="M-40 350 C60 282 170 262 290 312 L290 330 C170 300 60 310 -40 360Z" fill="url(#md)"/>' +
      pine(60, 300, .9) + pine(98, 306, .7) + pine(468, 272, .8) + pine(506, 280, .6) + pine(716, 290, .85) + pine(752, 298, .65) + tree(300, 322, .8) + '</g>';

    // mid ground + ground band
     var ground = '<path d="M-40 312 C120 298 300 310 420 305 C560 300 700 312 850 306 L850 480 L-40 480 Z" fill="#b6ecae" ' + S + ' stroke-width="4.5"/>' +
       '<path d="M-40 334 C140 316 320 326 440 320 C580 314 700 328 850 322 L850 344 C700 352 580 338 440 344 C320 350 140 338 -40 358 Z" fill="#ffe9b5" ' + S + ' stroke-width="3.5"/>';
    var bits = '';
    var flowerCols = [PINK, SUN, '#fff', SKY];
    for (var f = 0; f < 22; f++) {
      var fx = 10 + rnd() * 780, fy = 366 + rnd() * 78, fc = flowerCols[(rnd() * 4) | 0];
      bits += '<g transform="translate(' + fx.toFixed(0) + ' ' + fy.toFixed(0) + ')"><path d="M0 0 L0 12" stroke="#3f9e6c" stroke-width="3" stroke-linecap="round"/>' +
        '<circle r="6" fill="' + fc + '" ' + S + ' stroke-width="2.4"/><circle r="2.2" fill="' + (fc === SUN ? PINK : SUN) + '"/></g>';
    }
    for (var g = 0; g < 18; g++) {
      var gx = 6 + rnd() * 790, gy = 362 + rnd() * 84;
      bits += '<path d="M' + gx.toFixed(0) + ' ' + gy.toFixed(0) + ' l-4 -10 M' + gx.toFixed(0) + ' ' + gy.toFixed(0) + ' l1 -12 M' + gx.toFixed(0) + ' ' + gy.toFixed(0) + ' l6 -9" stroke="#3f9e6c" stroke-width="3" stroke-linecap="round" fill="none"/>';
    }
    var rock = function (x, y, s, fill) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-34 0 C-38 -20 -20 -40 2 -38 C26 -36 40 -18 34 0 Z" fill="' + fill + '" ' + S + ' stroke-width="4.5"/>' +
        '<path d="M4 -38 C26 -36 40 -18 34 0 L12 0 C20 -14 16 -28 4 -38Z" fill="url(#md)"/>' +
        '<path d="M-20 -22 C-14 -30 -6 -32 0 -32" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".8"/></g>';
    };
    var rocks = rock(236, 322, .55, '#d9d4ea') + rock(262, 326, .36, '#c9c3e0') + rock(596, 324, .6, '#d9d4ea') + rock(626, 328, .38, '#c9c3e0');

    // foreground corner rocks + grass (above UI is NOT needed: UI sits on top of the scene)
    var fg = rock(34, 462, 1.9, '#d9d4ea') + rock(96, 470, 1.1, '#c9c3e0') + rock(770, 466, 1.7, '#d9d4ea') + rock(716, 472, .9, '#c9c3e0');

    return { layer: layer, defs: defs, sun: sun, clouds: clouds + bird(210, 150) + bird(250, 128), far: far, hills: hills, ground: ground + rocks + bits, fg: fg };
  }

  function sceneHTML() {
    var p = sceneParts(), layer = p.layer;
    return layer(.05, 'l-sun', p.sun) +
      layer(.12, 'l-clouds', p.clouds) +
      layer(.3, 'l-far', p.far) +
      layer(.5, 'l-hills', p.hills) +
      layer(.75, 'l-ground', p.ground) +
      layer(1.2, 'l-fg', p.fg);
  }

  // The same scenery as standalone SVG documents, so canvas games can scroll it.
  function sceneLayers() {
    var p = sceneParts(), out = {};
    ['sun', 'clouds', 'far', 'hills', 'ground', 'fg'].forEach(function (k) {
      out[k] = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="460" viewBox="0 0 800 460">' + p.defs + p[k] + '</svg>';
    });
    return out;
  }

  /* ------------------------------------------------------------------- audio */
  function makeSfx() {
    var ctx = null, muted = false, master = null;
    try { muted = localStorage.getItem('kids-muted') === '1'; } catch (e) {}
    function ac() {
      if (!ctx) {
        var A = window.AudioContext || window.webkitAudioContext;
        if (!A) return null;
        try { ctx = new A(); master = ctx.createGain(); master.gain.value = .5; master.connect(ctx.destination); } catch (e) { return null; }
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function noise(dur) {
      var c = ac(); var b = c.createBuffer(1, Math.max(1, c.sampleRate * dur | 0), c.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var s = c.createBufferSource(); s.buffer = b; return s;
    }
    function env(g, t0, a, peak, d) { g.gain.cancelScheduledValues(t0); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d); }
    function tone(type, f0, f1, dur, peak, delay) {
      var c = ac(); if (!c || muted) return; var t = c.currentTime + (delay || 0);
      var o = c.createOscillator(), g = c.createGain(); o.type = type;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      env(g, t, .01, peak, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
    }
    function burst(freq, q, dur, peak, delay, type) {
      var c = ac(); if (!c || muted) return; var t = c.currentTime + (delay || 0);
      var n = noise(dur + .05), f = c.createBiquadFilter(), g = c.createGain();
      f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q;
      env(g, t, .005, peak, dur); n.connect(f); f.connect(g); g.connect(master); n.start(t); n.stop(t + dur + .05);
    }
    return {
      muted: function () { return muted; },
      setMuted: function (m) { muted = !!m; try { localStorage.setItem('kids-muted', m ? '1' : '0'); } catch (e) {} },
      unlock: function () { ac(); },
      pop: function () { tone('sine', 520, 880, .12, .25); },
      chomp: function (d) { burst(900, 1.4, .09, .35, d); tone('square', 180, 90, .08, .12, d); },
      step: function (d) { tone('sine', 140, 70, .09, .3, d); },
      roar: function () {
        var c = ac(); if (!c || muted) return; var t = c.currentTime;
        var o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain();
        o.type = 'sawtooth'; o2.type = 'square';
        o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(150, t + .35); o.frequency.exponentialRampToValueAtTime(60, t + 1.25);
        o2.frequency.setValueAtTime(35, t); o2.frequency.linearRampToValueAtTime(75, t + .35); o2.frequency.exponentialRampToValueAtTime(30, t + 1.25);
        lfo.frequency.value = 22; lg.gain.value = 14; lfo.connect(lg); lg.connect(o.frequency);
        lp.type = 'lowpass'; lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(1100, t + .3); lp.frequency.exponentialRampToValueAtTime(260, t + 1.25);
        env(g, t, .06, .55, 1.25); o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(master);
        o.start(t); o2.start(t); lfo.start(t); o.stop(t + 1.4); o2.stop(t + 1.4); lfo.stop(t + 1.4);
        burst(500, .6, 1.0, .18, .05, 'lowpass');
      },
      boing: function () { tone('sine', 220, 760, .22, .3); },
      thud: function (d) { tone('sine', 120, 48, .16, .45, d); burst(200, .7, .1, .2, d, 'lowpass'); },
      rustle: function () { burst(3200, .8, .35, .16, 0, 'highpass'); burst(2400, .8, .3, .12, .18, 'highpass'); },
      chime: function (d) { tone('triangle', 660, 660, .3, .22, d); tone('triangle', 990, 990, .4, .18, (d || 0) + .09); },
      oops: function () { tone('triangle', 300, 200, .25, .2); }
    };
  }

  /* --------------------------------------------------------------- controller */
  var DG = { active: false };
  var stage, mascot, wrap, flip, dinoEl, sceneEl, hudEl, sfx = makeSfx(), poseTimer = null, curPose = '', faceR = true;
  var timers = [];

  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function wait(ms) { return new Promise(function (r) { later(r, ms); }); }

  function mount(stageEl, mascotEl, opts) {
    stage = stageEl; mascot = mascotEl; opts = opts || {};
    sceneEl = stage.querySelector('.scene');
    sceneEl.innerHTML = sceneHTML();
    sceneEl.hidden = false;
    stage.classList.add('has-scene');
    mascot.className = 'mascot dino-mascot';
    mascot.innerHTML = '<div class="dino-wrap" data-face="r"><div class="dino-flip">' + DINO_SVG + FX_HTML + '</div><div class="fx-text" aria-hidden="true"></div></div>';
    wrap = mascot.querySelector('.dino-wrap'); flip = mascot.querySelector('.dino-flip'); dinoEl = mascot.querySelector('#dino');
    faceR = true; curPose = '';
    stage.style.setProperty('--px', 0);
    // sound toggle
    var t = stage.querySelector('.sfx-toggle');
    if (t) {
      t.hidden = false;
      var paint = function () { t.innerHTML = window.KidIcons ? KidIcons.get(sfx.muted() ? 'soundOff' : 'soundOn', 24) : ''; t.setAttribute('aria-pressed', sfx.muted() ? 'true' : 'false'); t.setAttribute('aria-label', sfx.muted() ? 'Activar sonidos' : 'Silenciar sonidos'); };
      t.onclick = function () { sfx.setMuted(!sfx.muted()); paint(); if (!sfx.muted()) sfx.pop(); };
      paint();
    }
    DG.active = true;
  }

  function unmount() {
    clearTimers(); DG.active = false;
    if (sceneEl) { sceneEl.innerHTML = ''; sceneEl.hidden = true; }
    if (stage) { stage.classList.remove('has-scene'); }
    var t = stage && stage.querySelector('.sfx-toggle'); if (t) t.hidden = true;
  }

  function setFace(right) {
    faceR = right; wrap.setAttribute('data-face', right ? 'r' : 'l');
  }

  function sw() { return stage.clientWidth; }
  function curX() {
    var l = mascot.style.left;
    if (!l) return sw() / 2;
    if (l.slice(-1) === '%') return sw() * parseFloat(l) / 100;
    return parseFloat(l);
  }
  function clampX(x) { var half = wrap.offsetWidth * .5 + 6; return Math.max(half, Math.min(sw() - half, x)); }

  function setPose(name, ms) {
    clearTimeout(poseTimer);
    dinoEl.classList.remove('p-walk', 'p-eat', 'p-roar', 'p-jump', 'p-hide', 'p-wave', 'p-shake', 'p-happy', 'p-think');
    wrap.classList.remove('w-jump', 'w-hide');
    void dinoEl.getBoundingClientRect(); // restart animations
    curPose = name;
    if (name) dinoEl.classList.add('p-' + name);
    if (name === 'jump') wrap.classList.add('w-jump');
    if (name === 'hide') wrap.classList.add('w-hide');
    if (ms) poseTimer = setTimeout(function () { if (curPose === name) setPose('', 0); }, ms);
  }

  function parallax(x) {
    var p = (x / sw() - .5) * 2; // -1..1
    stage.style.setProperty('--px', p.toFixed(3));
  }

  function puff(n, kind) {
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i'); s.className = 'puff ' + (kind || '');
      s.style.setProperty('--dx', ((Math.random() - .5) * 90).toFixed(0) + 'px');
      s.style.setProperty('--dy', (-20 - Math.random() * 40).toFixed(0) + 'px');
      s.style.left = (30 + Math.random() * 40) + '%';
      wrap.appendChild(s); setTimeout(function (e) { e.remove(); }.bind(null, s), 800);
    }
  }

  function say(txt, ms) {
    var el = wrap.querySelector('.fx-text'); el.textContent = txt; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    later(function () { el.classList.remove('on'); }, ms || 1100);
  }

  /* ---- public actions: every one returns a Promise that resolves when it is finished ---- */
  function walkTo(x, opts) {
    x = clampX(x); opts = opts || {};
    var from = curX(), dist = Math.abs(x - from);
    if (dist < 4) return Promise.resolve();
    setFace(x > from);
    var ms = reduceMotion() ? 0 : Math.max(450, Math.min(1300, dist * 5.2));
    mascot.style.transitionDuration = ms + 'ms';
    mascot.style.left = x + 'px';
    parallax(x);
    if (!reduceMotion()) {
      setPose('walk');
      var steps = Math.max(2, Math.round(ms / 230));
      for (var i = 0; i < steps; i++) sfx.step(i * .23);
    }
    return new Promise(function (res) { later(function () { if (curPose === 'walk') setPose('', 0); res(); }, ms + 30); });
  }

  function walkInFrom(side) {
    mascot.style.transitionDuration = '0ms';
    mascot.style.left = (side === 'left' ? -wrap.offsetWidth : sw() + wrap.offsetWidth) + 'px';
    setFace(side === 'left');
    void mascot.offsetWidth;
    return walkTo(sw() / 2);
  }

  function actEat() {
    var food = mascot.querySelector('.fx-food');
    mascot.classList.add('m-eat'); food.style.setProperty('--fs', 1);
    setPose('eat', 2800); sfx.pop();
    var sizes = [.78, .5, .22];
    sizes.forEach(function (s, i) {
      later(function () { sfx.chomp(0); food.style.setProperty('--fs', s); puff(4, 'crumb'); }, 1000 + i * 560);
    });
    return wait(2850).then(function () { mascot.classList.remove('m-eat'); });
  }

  function actWalk() {
    var w = sw(), x = curX(), dir = x > w * .62 ? -1 : (x < w * .38 ? 1 : (Math.random() < .5 ? -1 : 1));
    return walkTo(x + dir * Math.min(120, w * .3)).then(function () { return wait(150); });
  }

  function actRoar() {
    mascot.classList.add('m-roar'); setPose('roar', 1750);
    later(function () { sfx.roar(); say('RAWR!', 1200); stage.classList.add('shake'); }, 380);
    later(function () { stage.classList.remove('shake'); }, 1100);
    return wait(1800).then(function () { mascot.classList.remove('m-roar'); });
  }

  function actJump() {
    setPose('jump', 1250); sfx.boing();
    later(function () { sfx.thud(0); puff(7, 'dust'); }, 800);
    return wait(1300);
  }

  function actHide() {
    mascot.classList.add('m-hide'); setPose('hide', 2000); sfx.rustle();
    later(function () { sfx.rustle(); }, 1300);
    return wait(2050).then(function () { mascot.classList.remove('m-hide'); });
  }

  function actWave() { setPose('wave', 1900); sfx.chime(0); return wait(1950); }
  function actHappy() { setPose('happy', 1300); sfx.chime(0); later(function () { sfx.chime(.1); }, 600); puff(5, 'dust'); return wait(1350); }
  function actThink() { setPose('think', 2700); sfx.pop(); return wait(2750); }
  function actShake() { setPose('shake', 800); sfx.oops(); return wait(850); }

  /* ---- long demonstration (Hablar step: perform the action ~10s, then ask) ---- */
  function demoEat(ms) {
    var food = mascot.querySelector('.fx-food');
    mascot.classList.add('m-eat', 'demo-eat');
    food.style.setProperty('--fs', 1);
    setPose('eat', ms);
    sfx.pop();
    var chomps = Math.max(3, Math.round(ms / 1300)), t0 = 600, step = (ms - 1200) / chomps;
    for (var i = 0; i < chomps; i++) {
      (function (i) {
        later(function () {
          sfx.chomp(0);
          food.style.setProperty('--fs', Math.max(0.1, 1 - (i + 1) / chomps * 0.88));
          puff(4, 'crumb');
        }, t0 + i * step);
      })(i);
    }
    return wait(ms).then(function () { mascot.classList.remove('m-eat', 'demo-eat'); food.style.setProperty('--fs', 1); });
  }

  function demo(verb, seconds) {
    seconds = seconds || 10;
    var ms = seconds * 1000;
    if (verb === 'eating') return demoEat(ms);
    var dur = { walking: 2100, roaring: 2600, jumping: 1600, hiding: 2600 }[verb] || 2000;
    var start = Date.now();
    function loop() {
      if (Date.now() - start >= ms - 400) { setPose('', 0); return Promise.resolve(); }
      return act(verb).then(function () { return wait(350); }).then(loop);
    }
    return loop();
  }

  function act(verb) {
    clearTimeout(poseTimer); clearTimers();
    mascot.classList.remove('m-eat', 'm-roar', 'm-hide'); stage.classList.remove('shake');
    var tx = wrap.querySelector('.fx-text'); if (tx) tx.classList.remove('on');
    var f = { eating: actEat, walking: actWalk, roaring: actRoar, jumping: actJump, hiding: actHide }[verb];
    if (!f) return actHappy();
    return f();
  }

  function hud(total) {
    hudEl = stage.querySelector('.hud');
    if (!hudEl) return;
    var egg = '<svg viewBox="0 0 30 38" aria-hidden="true"><path d="M15 3 C24 3 28 18 28 24 C28 31 22 35 15 35 C8 35 2 31 2 24 C2 18 6 3 15 3 Z" class="eg"/><circle cx="11" cy="20" r="2.6" class="sp"/><circle cx="19" cy="26" r="2.2" class="sp"/></svg>';
    var h = ''; for (var i = 0; i < total; i++) h += '<span class="egg" data-i="' + i + '">' + egg + '</span>';
    hudEl.innerHTML = h; hudEl.hidden = false; hudEl.setAttribute('aria-label', 'Huevos encontrados: 0 de ' + total);
  }
  function hudFill(n, total) {
    if (!hudEl) return;
    [].forEach.call(hudEl.children, function (e, i) { e.classList.toggle('got', i < n); if (i === n - 1) { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } });
    hudEl.setAttribute('aria-label', 'Huevos encontrados: ' + n + ' de ' + total);
  }
  function hudHide() { if (hudEl) hudEl.hidden = true; }

  window.DinoGame = {
    get active() { return DG.active; },
    mount: mount, unmount: unmount, act: act, walkTo: walkTo, walkInFrom: walkInFrom,
    wave: actWave, happy: actHappy, think: actThink, shake: actShake, demo: demo,
    setFace: function (r) { setFace(r); },
    center: function () { return walkTo(sw() / 2); },
    reset: function () { clearTimers(); setPose('', 0); mascot.classList.remove('m-eat', 'm-roar', 'm-hide'); },
    hud: hud, hudFill: hudFill, hudHide: hudHide,
    sceneLayers: sceneLayers, muted: function () { return sfx.muted(); },
    step: function () { sfx.step(0); }, boing: function () { sfx.boing(); }, thud: function () { sfx.thud(0); },
    pop: function () { sfx.pop(); }, chime: function (d) { sfx.chime(d); }, unlock: function () { sfx.unlock(); },
    _setPose: setPose
  };
})();
