/* Make It Happen · Kids — Dino Egg Hunt (the "Jugar" move).
 * Side-scrolling canvas game: walk forward through the forest, jump onto low platforms,
 * find 3 eggs and 3 rocks. Physics follows PopIsland (gravity, jump, AABB, particle bursts);
 * scenery is the Dino world from kids-dino.js. Usage: EggHunt.start(stage, { say, onWin }).
 */
(function () {
  'use strict';

  var VH = 460;                 // virtual height; every number below is in these units
  var GROUND = 362, LEDGE = 90; // feet line, platform height above it
  var WORLD = 3300, SPEED = 210, GRAVITY = 1500, JUMP_V = -580;
  var DINO_S = 0.205;           // sprite px -> world units
  var FOOT_X = 370, FOOT_Y = 968;
  var INK = '#161616', PAPER = '#fffdf6', CREAM = '#fff6e5', PINK = '#ff7ac6', SUN = '#ffe14d',
      MINT = '#8fe3c1', SKY = '#a9d8ff', ROCK = '#b8b0a3', WOOD = '#c98a4b', LEAF = '#5fcf9a';

  function loadSvg(markup) {
    return new Promise(function (res, rej) {
      var img = new Image();
      img.onload = function () { res(img); };
      img.onerror = rej;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup);
    });
  }

  // dino-side.svg carries five named groups so legs and tail can move.
  function loadDino() {
    var ids = ['tail', 'far-leg', 'torso', 'near-leg', 'front'];
    return fetch('/dino-side.svg').then(function (r) {
      if (!r.ok) throw new Error('dino-side.svg ' + r.status);
      return r.text();
    }).then(function (text) {
      return Promise.all(ids.map(function (id) {
        var doc = new DOMParser().parseFromString(text, 'image/svg+xml');
        ids.forEach(function (other) { if (other !== id) doc.getElementById(other).remove(); });
        doc.documentElement.setAttribute('width', '768');
        doc.documentElement.setAttribute('height', '1024');
        return loadSvg(new XMLSerializer().serializeToString(doc));
      }));
    });
  }

  function loadScene() {
    var layers = window.DinoGame.sceneLayers(), keys = Object.keys(layers);
    return Promise.all(keys.map(function (k) { return loadSvg(layers[k]); })).then(function (imgs) {
      var out = {};
      keys.forEach(function (k, i) { out[k] = imgs[i]; });
      return out;
    });
  }

  // Fixed spots, shuffled words: three items on the ground, three on platforms.
  function buildLevel() {
    var words = ['egg', 'egg', 'egg', 'rock', 'rock', 'rock'];
    for (var i = words.length - 1; i > 0; i--) {
      var j = (Math.random() * (i + 1)) | 0, t = words[i]; words[i] = words[j]; words[j] = t;
    }
    var spots = [[560, 0], [1000, 1], [1480, 0], [1960, 1], [2460, 0], [2980, 1]];
    return spots.map(function (s, n) {
      return { x: s[0], high: !!s[1], y: GROUND - (s[1] ? LEDGE : 0), word: words[n], got: false };
    });
  }

  function start(stage, opts) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var say = opts.say || function () {};
    var root = document.createElement('div');
    root.className = 'egg-hunt';
    root.innerHTML =
      '<canvas role="img" aria-label="Dino camina por el bosque buscando 3 huevos y 3 piedras"></canvas>' +
      '<p class="eh-sr" aria-live="polite"></p>' +
      '<div class="eh-pad eh-walk">' +
        '<button type="button" data-k="left" aria-label="Caminar atrás">◀</button>' +
        '<button type="button" data-k="right" aria-label="Caminar adelante">▶</button>' +
      '</div>' +
      '<div class="eh-pad eh-jumpbox"><button type="button" data-k="jump" aria-label="Saltar">▲</button></div>';
    stage.appendChild(root);
    stage.classList.add('playing');

    var cv = root.querySelector('canvas'), ctx = cv.getContext('2d'), live = root.querySelector('.eh-sr');
    var scene = null, parts = null, dead = false, raf = 0, last = 0;
    var W = 0, H = 0, scale = 1, VW = 800, dpr = 1;
    var items = buildLevel();
    var x = 200, y = GROUND, vy = 0, onGround = true, face = 1, cam = 0, walkT = 0, landT = 0, shake = 0, time = 0;
    var keys = { left: false, right: false }, bits = [], flash = null, won = false, winT = 0;
    var lastWord = -10, lastWalkLine = -10, lastStep = 0;

    function resize() {
      var r = root.getBoundingClientRect();
      if (!r.width) return;
      W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr;
      scale = H / VH; VW = W / scale;
    }

    function jump() {
      if (!onGround || won) return;
      vy = JUMP_V; onGround = false;
      window.DinoGame.boing();
    }

    function burst(bx, by, colors, n) {
      var k = reduce ? Math.ceil(n / 3) : n;
      for (var i = 0; i < k; i++) {
        var a = Math.random() * Math.PI * 2, s = 70 + Math.random() * 230;
        bits.push({ x: bx, y: by, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 170, r: Math.random() * 6,
          vr: (Math.random() - .5) * 12, s: 5 + Math.random() * 9, color: colors[i % colors.length], life: 1 });
      }
    }

    function count(word) { return items.filter(function (it) { return it.got && it.word === word; }).length; }

    function collect(it) {
      it.got = true; lastWord = time;
      say(it.word + '!');
      window.DinoGame.chime(0);
      flash = { text: it.word + '!', t: 0 };
      burst(it.x, it.y - 26, [SUN, PINK, PAPER, MINT], 24);
      if (!reduce) shake = 7;
      live.textContent = it.word + '! ' + count('egg') + ' of 3 eggs, ' + count('rock') + ' of 3 rocks.';
      if (items.every(function (i) { return i.got; })) {
        won = true; winT = 0; keys.left = keys.right = false;
        root.classList.add('won');
      }
    }

    function update(dt) {
      time += dt;
      var dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (dir && !won) {
        face = dir;
        x = Math.max(90, Math.min(WORLD - 90, x + dir * SPEED * dt));
        walkT += dt;
        // "The dino is walking": not on every step, and never on top of egg!/rock!
        if (time - lastWalkLine > 9 && time - lastWord > 2.5 && walkT > .5) { lastWalkLine = time; say('The dino is walking'); }
        if (onGround && time - lastStep > .28) { lastStep = time; window.DinoGame.step(); }
      } else walkT = 0;

      var prev = y;
      vy += GRAVITY * dt; y += vy * dt;
      var floor = GROUND;
      // one-way platforms: land only when falling onto the top
      items.forEach(function (it) {
        if (it.high && Math.abs(x - it.x) < 105 && prev <= it.y + 1 && vy >= 0) floor = Math.min(floor, it.y);
      });
      if (y >= floor) {
        if (!onGround && vy > 200) { landT = .18; window.DinoGame.thud(); burst(x, floor, [PAPER, CREAM], 7); }
        y = floor; vy = 0; onGround = true;
      } else onGround = false;
      landT = Math.max(0, landT - dt);

      items.forEach(function (it) {
        if (it.got || Math.abs(x + face * 20 - it.x) > 60) return;
        // platform items need the feet up at platform height, so the jump is required
        if (it.high ? y <= it.y + 8 : y > it.y - 90) collect(it);
      });

      var target = Math.max(0, Math.min(WORLD - VW, x - VW * (face > 0 ? .34 : .58)));
      cam += (target - cam) * Math.min(1, dt * (reduce ? 20 : 4));

      bits.forEach(function (b) { b.vy += GRAVITY * .7 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.life -= dt * 1.1; });
      bits = bits.filter(function (b) { return b.life > 0; });
      if (flash) { flash.t += dt; if (flash.t > 1.3) flash = null; }
      if (won) {
        var before = winT; winT += dt;
        if (before < 1.2 && winT >= 1.2) { say('You found the lost egg!'); if (opts.onWin) opts.onWin(); }
        if (!reduce && Math.random() < dt * 7) burst(cam + Math.random() * VW, 90 + Math.random() * 120, [SUN, PINK, MINT, SKY], 14);
      }
    }

    // ---------- drawing ----------
    function ink(w) { ctx.lineWidth = w || 3.5; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
    function box(bx, by, w, h, r, fill, shadow) {
      var path = function (o) {
        ctx.beginPath(); ctx.moveTo(bx + o + r, by + o);
        ctx.arcTo(bx + o + w, by + o, bx + o + w, by + o + h, r); ctx.arcTo(bx + o + w, by + o + h, bx + o, by + o + h, r);
        ctx.arcTo(bx + o, by + o + h, bx + o, by + o, r); ctx.arcTo(bx + o, by + o, bx + o + w, by + o, r); ctx.closePath();
      };
      if (shadow) { path(shadow); ctx.fillStyle = INK; ctx.fill(); }
      path(0); ctx.fillStyle = fill; ctx.fill(); ink();
    }

    // Repeat an 800-wide layer. Mirroring every other tile keeps hills and paths seamless.
    function tile(img, factor, mirror, drift) {
      var off = cam * factor - (drift || 0);
      var first = Math.floor(off / 800);
      for (var i = first; i * 800 - off < VW; i++) {
        var left = i * 800 - off;
        ctx.save();
        if (mirror && (i & 1)) { ctx.translate(left + 800, 0); ctx.scale(-1, 1); } else ctx.translate(left, 0);
        ctx.drawImage(img, -1, 0, 802, VH);
        ctx.restore();
      }
    }

    function drawItem(it) {
      var bob = reduce ? 0 : Math.sin(time * 3 + it.x) * 3;
      var pulse = reduce ? 1 : 1 + Math.sin(time * 4 + it.x) * .08;
      ctx.save(); ctx.translate(it.x - cam, it.y);
      // halo: tells a findable egg/rock apart from the scenery
      ctx.beginPath(); ctx.arc(0, -28, 38 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,225,77,.55)'; ctx.fill();
      ctx.setLineDash([7, 8]); ink(3); ctx.setLineDash([]);
      ctx.translate(0, bob - 3);
      ctx.beginPath();
      if (it.word === 'egg') {
        ctx.moveTo(0, -54); ctx.bezierCurveTo(16, -54, 24, -30, 24, -20); ctx.bezierCurveTo(24, -6, 14, 0, 0, 0);
        ctx.bezierCurveTo(-14, 0, -24, -6, -24, -20); ctx.bezierCurveTo(-24, -30, -16, -54, 0, -54);
        ctx.fillStyle = CREAM; ctx.fill(); ink(4);
        ctx.fillStyle = PINK;
        [[-9, -30, 5], [10, -18, 6], [4, -40, 3.5]].forEach(function (d) { ctx.beginPath(); ctx.arc(d[0], d[1], d[2], 0, 7); ctx.fill(); });
      } else {
        ctx.moveTo(-30, 0); ctx.lineTo(-24, -26); ctx.lineTo(-7, -40); ctx.lineTo(17, -35); ctx.lineTo(31, -15); ctx.lineTo(27, 0); ctx.closePath();
        ctx.fillStyle = ROCK; ctx.fill(); ink(4);
        ctx.beginPath(); ctx.moveTo(-7, -40); ctx.lineTo(-2, -22); ctx.lineTo(-13, -13); ink(3);
        ctx.beginPath(); ctx.moveTo(10, -27); ctx.lineTo(18, -23); ctx.strokeStyle = PAPER; ctx.lineWidth = 3.5; ctx.stroke();
      }
      ctx.restore();
    }

    function drawPlatform(it) {
      var px = it.x - cam;
      if (px < -140 || px > VW + 140) return;
      [-62, 46].forEach(function (lx) { box(px + lx, it.y + 8, 16, LEDGE - 8, 4, WOOD); });
      box(px - 90, it.y, 180, 24, 10, WOOD, 5);
      box(px - 90, it.y - 2, 180, 11, 5, LEAF);
    }

    function drawDino() {
      var walking = (keys.left || keys.right) && !won && onGround;
      var s = walking && !reduce ? Math.sin(time * 12) : 0;
      var lift = walking && !reduce ? Math.abs(s) * 5 : 0;
      var sq = 1;
      if (!reduce) {
        if (!onGround) sq = vy < 0 ? 1.09 : 1.03;
        else if (landT > 0) sq = 1 - landT * .9;
        else if (won) { lift = Math.abs(Math.sin(time * 6)) * 30; }
        else sq = 1 + Math.sin(time * (walking ? 24 : 3)) * (walking ? .02 : .012);
      }
      ctx.save();
      ctx.translate(x - cam, y);
      ctx.beginPath(); ctx.ellipse(0, 1, 56, 7, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(22,22,22,.18)'; ctx.fill();
      ctx.translate(0, -lift);
      ctx.scale(face * DINO_S / Math.sqrt(sq), DINO_S * sq);
      ctx.translate(-FOOT_X, -FOOT_Y);
      var turn = function (img, px, py, a) {
        ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.translate(-px, -py); ctx.drawImage(img, 0, 0, 768, 1024); ctx.restore();
      };
      var air = onGround ? 0 : .3;
      turn(parts[0], 250, 780, reduce ? 0 : Math.sin(time * (walking ? 12 : 2.5)) * .05);
      turn(parts[1], 480, 830, -s * .3 - air);
      turn(parts[2], 0, 0, 0);
      turn(parts[3], 310, 800, s * .3 + air);
      turn(parts[4], 0, 0, 0);
      ctx.restore();
    }

    function drawHud() {
      var w = 306, hx = VW - w - 12;
      box(hx, 10, w, 74, 26, PAPER, 4);
      ['egg', 'rock'].forEach(function (word, g) {
        var n = count(word);
        for (var i = 0; i < 3; i++) {
          var cx = hx + 30 + i * 34 + g * 146, cy = 34;
          ctx.beginPath();
          if (word === 'egg') ctx.ellipse(cx, cy, 12, 16, 0, 0, Math.PI * 2);
          else { ctx.moveTo(cx - 15, cy + 12); ctx.lineTo(cx - 11, cy - 6); ctx.lineTo(cx, cy - 13); ctx.lineTo(cx + 12, cy - 7); ctx.lineTo(cx + 15, cy + 12); ctx.closePath(); }
          if (i < n) { ctx.fillStyle = word === 'egg' ? PINK : ROCK; ctx.fill(); ink(3); }
          else { ctx.setLineDash([4, 5]); ink(2.5); ctx.setLineDash([]); }
        }
        ctx.fillStyle = INK; ctx.font = '700 17px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.fillText(word + 's ' + n + '/3', hx + 64 + g * 146, 73);
      });
    }

    function sticker(text, cx, cy, size, fill, pop) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.04); ctx.scale(pop, pop);
      ctx.font = '700 ' + size + 'px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var w = ctx.measureText(text).width + size;
      var fit = Math.min(1, (VW - 30) / w); ctx.scale(fit, fit);
      box(-w / 2, -size * .8, w, size * 1.6, size * .35, fill, 6);
      ctx.fillStyle = INK; ctx.fillText(text, 0, size * .05);
      ctx.restore();
    }

    // Arrow toward the nearest thing still hidden off screen, so nobody gets lost.
    function drawPointer() {
      var next = null;
      items.forEach(function (it) { if (!it.got && (!next || Math.abs(it.x - x) < Math.abs(next.x - x))) next = it; });
      if (!next) return;
      var sx = next.x - cam;
      if (sx > -10 && sx < VW + 10) return;
      var d = sx < 0 ? -1 : 1, ax = d < 0 ? 34 : VW - 34, nudge = reduce ? 0 : Math.sin(time * 6) * 5;
      ctx.save(); ctx.translate(ax + nudge * d, 190); ctx.scale(d, 1);
      ctx.beginPath(); ctx.moveTo(-20, -11); ctx.lineTo(0, -11); ctx.lineTo(0, -24); ctx.lineTo(24, 0); ctx.lineTo(0, 24); ctx.lineTo(0, 11); ctx.lineTo(-20, 11); ctx.closePath();
      ctx.fillStyle = SUN; ctx.fill(); ink(4);
      ctx.restore();
    }

    function draw() {
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      ctx.save();
      if (shake > .3) { ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake *= .86; }
      var sky = ctx.createLinearGradient(0, 0, 0, VH);
      sky.addColorStop(0, SKY); sky.addColorStop(.42, '#d3eeff'); sky.addColorStop(.7, '#fff3cf');
      ctx.fillStyle = sky; ctx.fillRect(-10, -10, VW + 20, VH + 20);
      ctx.drawImage(scene.sun, VW * .68 - 560, 0, 800, VH);
      tile(scene.clouds, .12, false, reduce ? 0 : time * 6);
      tile(scene.far, .2, true);
      tile(scene.hills, .45, true);
      tile(scene.ground, 1, true);
      items.forEach(function (it) { if (it.high) drawPlatform(it); });
      items.forEach(function (it) { if (!it.got && it.x - cam > -60 && it.x - cam < VW + 60) drawItem(it); });
      drawDino();
      bits.forEach(function (b) {
        ctx.save(); ctx.globalAlpha = Math.max(0, b.life); ctx.translate(b.x - cam, b.y); ctx.rotate(b.r);
        ctx.beginPath(); ctx.moveTo(0, -b.s / 2); ctx.lineTo(b.s / 2, b.s / 2); ctx.lineTo(-b.s / 2, b.s / 3); ctx.closePath();
        ctx.fillStyle = b.color; ctx.fill(); ink(1.5); ctx.restore();
      });
      tile(scene.fg, 1.25, true);
      // on narrow screens the counter shrinks to fit beside the sound button
      var fit = Math.min(1, (VW - 70) / 320);
      ctx.save(); ctx.translate(VW * (1 - fit), 0); ctx.scale(fit, fit); drawHud(); ctx.restore();
      if (!won) drawPointer();
      if (flash && !won) sticker(flash.text, VW / 2, 150, 62, PINK, reduce ? 1 : Math.min(1, flash.t * 6) + Math.max(0, .25 - flash.t) * 1.2);
      if (won && winT > .9) sticker('You found the lost egg!', VW / 2, 150, 38, SUN, reduce ? 1 : Math.min(1, (winT - .9) * 4));
      else if (won && flash) sticker(flash.text, VW / 2, 150, 62, PINK, 1);
      ctx.restore();
    }

    function loop(now) {
      if (dead) return;
      var dt = Math.min(.033, (now - last) / 1000 || 0); last = now;
      update(dt); draw();
      raf = requestAnimationFrame(loop);
    }

    // ---------- input ----------
    var KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ' ': 'jump', ArrowUp: 'jump' };
    function press(k, down) {
      if (k === 'jump') { if (down) jump(); }
      else keys[k] = down && !won;
    }
    function onKey(e) {
      var k = KEYMAP[e.key];
      if (!k || won) return;
      e.preventDefault();
      if (!(e.repeat && k === 'jump')) press(k, e.type === 'keydown');
    }
    function release() { keys.left = keys.right = false; }
    addEventListener('keydown', onKey); addEventListener('keyup', onKey); addEventListener('blur', release);
    [].forEach.call(root.querySelectorAll('button'), function (b) {
      var k = b.dataset.k;
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.setPointerCapture(e.pointerId); press(k, true); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { b.addEventListener(t, function () { press(k, false); }); });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
    var ro = new ResizeObserver(resize); ro.observe(root);

    Promise.all([loadScene(), loadDino()]).then(function (r) {
      if (dead) return;
      scene = r[0]; parts = r[1];
      resize(); last = performance.now(); raf = requestAnimationFrame(loop);
    }).catch(function (err) {
      console.error('Egg hunt failed to load', err);
      live.className = 'eh-error';
      live.textContent = 'El juego no se pudo cargar. Recarga la página.';
    });

    return {
      destroy: function () {
        dead = true; cancelAnimationFrame(raf); ro.disconnect();
        removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); removeEventListener('blur', release);
        root.remove(); stage.classList.remove('playing');
      }
    };
  }

  window.EggHunt = { start: start };
})();
