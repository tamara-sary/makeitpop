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
  // viewBox 320x300, facing right, feet on y=282. Every moving part is its own <g class="d-*">.
  var LEG = function (cls, x, fill) {
    return '<g transform="translate(' + x + ' 236)"><g class="d-leg ' + cls + '">' +
      '<path d="M-20 0 C-22 18 -22 30 -22 35 C-35 39 -31 47 -20 47 L24 47 C35 47 35 38 25 34 C23 28 22 14 20 0 Z" fill="' + fill + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<ellipse cx="2" cy="41" rx="5" ry="6" fill="' + CREAM + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<ellipse cx="17" cy="41" rx="5" ry="6" fill="' + CREAM + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      '</g></g>';
  };
  // dorsal plate: rounded spike, rotated to point away from the back
  var SPIKE = function (x, y, r, s) {
    return '<path transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + s + ')" d="M-14 8 C-11 -8 -5 -19 0 -25 C5 -19 11 -8 14 8 Z" fill="' + OLIVE + '" stroke="' + INK + '" stroke-width="' + (4.5 / s).toFixed(2) + '" stroke-linejoin="round"/>';
  };

  var DINO_SVG =
    '<svg class="dino" id="dino" viewBox="0 0 320 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dino, el dinosaurio">' +
    '<defs><pattern id="dd" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="' + INK + '" opacity=".5"/></pattern></defs>' +
    '<ellipse class="d-shadow" cx="165" cy="285" rx="92" ry="9" fill="' + INK + '" opacity=".18"/>' +
    '<g class="d-all">' +
      // tail (with its own plates)
      '<g class="d-tail">' +
        SPIKE(104, 172, -8, .95) + SPIKE(76, 165, -2, .8) + SPIKE(50, 152, 6, .65) +
        '<path d="M128 166 C96 180 60 176 30 150 C22 143 13 147 18 158 C36 198 84 238 132 242 Z" fill="' + MINT + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M44 176 C70 206 104 226 130 232 L132 242 C84 238 36 198 18 158 Z" fill="url(#dd)" opacity=".9"/>' +
      '</g>' +
      // legs sit behind the body so only the feet show
      LEG('far', 148, MINT_D) + LEG('near', 200, MINT) +
      // body + belly
      '<g class="d-body">' +
        SPIKE(146, 112, -30, 1.05) + SPIKE(124, 136, -42, 1.05) + SPIKE(108, 164, -52, 1) +
        '<path d="M112 160 C118 118 206 112 232 150 C254 184 250 234 212 250 L146 250 C104 242 98 200 112 160 Z" fill="' + MINT + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M110 196 C112 224 126 242 150 247 L180 248 C140 232 126 212 130 184 Z" fill="url(#dd)" opacity=".9"/>' +
        '<path d="M196 150 C238 164 246 216 212 246 C176 254 160 216 170 188 C176 168 184 156 196 150 Z" fill="' + CREAM + '" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        // pink egg-shaped belly patch (the "lost egg" motif from the sheet)
        '<ellipse cx="172" cy="190" rx="29" ry="40" fill="' + PINK + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<ellipse cx="160" cy="173" rx="8" ry="12" fill="#fff" opacity=".5"/>' +
      '</g>' +
      // head group (neck pivot). inner <g> scales the head up a touch: big head = cute
      '<g class="d-head"><g transform="translate(-17 -12.5) scale(1.1)">' +
        '<g class="d-leaf"><path d="M158 76 C142 48 160 24 194 30 C198 58 184 78 158 76 Z" fill="' + SUN + '" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
        '<path d="M163 71 C173 57 183 46 190 37" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/></g>' +
        SPIKE(152, 82, -38, .75) +
        // mouth interior (revealed when the jaw drops)
        '<g class="d-mouth"><path d="M204 122 L284 116 L268 144 L214 146 Z" fill="' + PINK + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<ellipse cx="244" cy="136" rx="22" ry="7" fill="#ff4fa6"/></g>' +
        // skull / snout (rounder)
        '<path d="M146 106 C140 62 190 34 236 46 C266 54 290 76 294 98 C296 110 290 117 282 118 C262 128 230 130 204 122 C172 130 150 124 146 106 Z" fill="' + MINT + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<ellipse cx="214" cy="112" rx="11" ry="7" fill="#ffa3d4" opacity=".85"/>' +
        '<ellipse cx="280" cy="92" rx="3" ry="4.2" fill="' + INK + '"/>' +
        '<path d="M222 62 Q236 53 251 60" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
        '<g class="d-eye"><ellipse cx="236" cy="85" rx="15" ry="17" fill="#fff" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<circle class="d-pupil" cx="240" cy="87" r="9.5" fill="' + INK + '"/><circle cx="243.5" cy="82" r="3.6" fill="#fff"/>' +
        '<ellipse class="d-lid" cx="236" cy="85" rx="16" ry="18" fill="' + MINT + '" stroke="' + INK + '" stroke-width="4.5"/></g>' +
        // jaw drawn AFTER the skull so the tooth pokes up over the lip
        '<g class="d-jaw"><path d="M204 121 C230 130 262 128 284 117 C290 136 274 150 250 152 C226 154 208 146 198 132 Z" fill="' + MINT + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M246 127 L253 112 L261 125 Z" fill="#fff" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/></g>' +
      '</g></g>' +
      // arm: a stubby nub reaching forward, two claws
      '<g class="d-arm"><path d="M214 178 C232 172 254 180 260 194 C264 203 255 208 247 205 C238 201 226 197 214 194 Z" fill="' + MINT + '" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
      '<circle cx="257" cy="204" r="3.8" fill="' + CREAM + '" stroke="' + INK + '" stroke-width="2.2"/><circle cx="247" cy="208" r="3.8" fill="' + CREAM + '" stroke="' + INK + '" stroke-width="2.2"/></g>' +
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

  function sceneHTML() {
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

    return layer(.05, 'l-sun', sun) +
      layer(.12, 'l-clouds', clouds + bird(210, 150) + bird(250, 128)) +
      layer(.3, 'l-far', far) +
      layer(.5, 'l-hills', hills) +
      layer(.75, 'l-ground', ground + rocks + bits) +
      layer(1.2, 'l-fg', fg);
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
      var paint = function () { t.textContent = sfx.muted() ? '🔇' : '🔊'; t.setAttribute('aria-pressed', sfx.muted() ? 'true' : 'false'); t.setAttribute('aria-label', sfx.muted() ? 'Activar sonidos' : 'Silenciar sonidos'); };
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
  function actShake() { setPose('shake', 800); sfx.oops(); return wait(850); }

  /* ---- long demonstration (Hablar step: perform the action ~10s, then ask) ---- */
  function demoEat(ms) {
    var food = mascot.querySelector('.fx-food');
    mascot.classList.add('m-eat', 'demo-eat');
    food.style.setProperty('--fs', 1);
    setPose('eat', ms);
    sfx.pop();
    var chomps = 6, t0 = 700, step = (ms - 1400) / chomps;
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
    wave: actWave, happy: actHappy, shake: actShake, demo: demo,
    setFace: function (r) { setFace(r); },
    center: function () { return walkTo(sw() / 2); },
    reset: function () { clearTimers(); setPose('', 0); mascot.classList.remove('m-eat', 'm-roar', 'm-hide'); },
    hud: hud, hudFill: hudFill, hudHide: hudHide,
    pop: function () { sfx.pop(); }, chime: function (d) { sfx.chime(d); }, unlock: function () { sfx.unlock(); },
    _setPose: setPose
  };
})();
