/* Make It Happen · Kids — Lesson 1 "Dino Egg Hunt" controller.
 * One flat list of screens, grouped into 5 sections. Rules:
 *  - a screen advances ONLY when the child (or parent) taps — no timers decide for them
 *  - every screen has a Back button; every reached section/step is clickable (no dead ends)
 *  - Josh (ElevenLabs via say/speak in kids-demo.html) narrates; speech recognition is OFF for the MVP,
 *    so "Your turn!" is a visual cue + a "¡Lo dije!" / "¡Lo hice!" button.
 * Relies on globals from kids-demo.html: $, stage, mascot, bubble, objectsEl, choicesEl, hint, controls,
 * speak, speakSilent, say, hideBubble, setHint, moveTo, centerOf, celebrate, voiceAudio, hunt, EggHunt, DinoGame, KidIcons. */
(function () {
  'use strict';

  var SECTIONS = ['Calentamiento', 'Descubrir', 'Jugar', 'Hablar', 'Resumen'];
  // [screen id, section index]
  var SCREENS = [
    ['hi', 0], ['move', 0], ['quest', 0],
    ['tour', 1], ['quiz', 1],
    ['play', 2],
    ['words', 3], ['sentences', 3], ['found', 3],
    ['summary', 4], ['end', 4]
  ];
  var TOTAL_SECTION_STEPS = SECTIONS.map(function (_, si) { return SCREENS.filter(function (s) { return s[1] === si; }).length; });

  var cur = -1, maxIdx = -1, tok = 0;
  var live = function (t) { return t === tok; };
  var nap = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var ic = function (n, s) { return KidIcons.get(n, s); };
  var ico = function (n, s) { return '<span class="ico" aria-hidden="true">' + ic(n, s || 26) + '</span>'; };

  var NOUNS = [['dino', 'dino', 'dinosaurio'], ['egg', 'egg', 'huevo'], ['rock', 'rock', 'piedra']];
  var VERBS = [['walking', 'Walk', 'walk', 'caminar'], ['eating', 'Eat', 'eat', 'comer'], ['roaring', 'Roar', 'roar', 'rugir']];

  // ---------- helpers ----------
  function sayWait(text) {
    speak(text);
    return new Promise(function (res) {
      var fin = false;
      var done = function () { if (fin) return; fin = true; voiceAudio.onended = voiceAudio.onerror = null; res(); };
      voiceAudio.onended = done; voiceAudio.onerror = done;
      setTimeout(done, Math.min(9000, 1500 + text.length * 90));
    });
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // controls row: Back always on the left, one primary action on the right
  function setControls(primary, extras) {
    controls.innerHTML = '<div class="navrow"><button type="button" class="btn ghost" id="back">← Atrás</button><span class="navrow-r" id="navr"></span></div>';
    $('back').onclick = back;
    var r = $('navr');
    (extras || []).forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost'; b.innerHTML = x.label; b.onclick = x.fn; r.appendChild(b); });
    if (primary) { var p = document.createElement('button'); p.type = 'button'; p.className = 'btn'; p.id = 'go'; p.innerHTML = primary.label; p.onclick = primary.fn; r.appendChild(p); }
  }
  // wait for one tap on the primary button
  function askTap(label) { return new Promise(function (res) { setControls({ label: label, fn: function () { setControls(null); res(); } }); }); }

  function turnBadge(kind, big, keepBubble) {
    if (!keepBubble) hideBubble();
    var old = stage.querySelector('.turn'); if (old) old.remove();
    var el = document.createElement('div'); el.className = 'turn' + (big ? ' big' : '');
    el.innerHTML = ic(kind === 'mic' ? 'mic' : 'dino', big ? 64 : 34) + '<b>Your turn!</b>';
    stage.appendChild(el); return el;
  }
  function clearTurn() { var o = stage.querySelector('.turn'); if (o) o.remove(); }

  // ---------- chrome: chips + step dots ----------
  function drawChrome() {
    var sec = SCREENS[cur][1];
    [].forEach.call(document.querySelectorAll('.move-chip'), function (c) {
      var i = +c.dataset.m, first = SCREENS.findIndex(function (s) { return s[1] === i; });
      var can = first <= maxIdx;
      c.classList.toggle('on', i === sec); c.classList.toggle('can', can);
      c.setAttribute('role', 'button'); c.tabIndex = can ? 0 : -1;
      c.setAttribute('aria-disabled', can ? 'false' : 'true');
      c.setAttribute('aria-current', i === sec ? 'step' : 'false');
      c.onclick = can ? function () { go(first); } : null;
      c.onkeydown = can ? function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(first); } } : null;
    });
    var idxs = []; SCREENS.forEach(function (s, i) { if (s[1] === sec) idxs.push(i); });
    var st = $('steps');
    if (idxs.length < 2) { st.hidden = true; return; }
    st.hidden = false;
    st.innerHTML = idxs.map(function (i, n) {
      var cls = 'step-dot' + (i < cur ? ' done' : '') + (i === cur ? ' now' : '') + (i <= maxIdx ? ' can' : '');
      return '<button type="button" class="' + cls + '" data-i="' + i + '" aria-label="Paso ' + (n + 1) + ' de ' + idxs.length + '"' + (i <= maxIdx ? '' : ' disabled') + '></button>';
    }).join('');
    st.setAttribute('aria-label', 'Paso ' + (idxs.indexOf(cur) + 1) + ' de ' + idxs.length);
    [].forEach.call(st.children, function (b) { b.onclick = function () { go(+b.dataset.i); }; });
  }

  // ---------- navigation ----------
  function cleanup() {
    try { voiceAudio.onended = voiceAudio.onerror = null; voiceAudio.pause(); } catch (e) {}
    try { speechSynthesis.cancel(); } catch (e) {}
    if (hunt) { try { hunt.destroy(); } catch (e) {} hunt = null; }
    DinoGame.reset(); DinoGame.hudHide();
    mascot.classList.remove('tap-me', 'point'); mascot.onclick = null;
    bubble.onclick = null; bubble.classList.remove('tappable');
    clearTurn();
    objectsEl.innerHTML = ''; choicesEl.innerHTML = ''; choicesEl.classList.remove('locked');
    controls.innerHTML = ''; hideBubble(); setHint('');
    $('done').innerHTML = ''; $('summary').hidden = true; $('summary').innerHTML = '';
    stage.hidden = false; stage.classList.remove('shake');
    mascot.style.left = '50%'; DinoGame.setFace(true);
  }
  function go(i) {
    if (i < 0 || i >= SCREENS.length) return;
    tok++; cur = i; maxIdx = Math.max(maxIdx, i);
    $('intro').hidden = true; $('onboarding').hidden = true; $('game').hidden = false;
    cleanup(); drawChrome();
    DinoGame.unlock();
    SCREEN[SCREENS[i][0]](tok);
  }
  function next() { go(cur + 1); }
  function back() { if (cur <= 0) intro(0); else go(cur - 1); }

  function intro(startAt) {
    tok++; cleanup();
    $('game').hidden = true; $('onboarding').hidden = true; $('intro').hidden = false;
    $('intro-start').onclick = function () { start(0); };
    $('intro-back').onclick = function () { $('intro').hidden = true; $('onboarding').hidden = false; };
    window.scrollTo({ top: 0 });
    if (startAt) start(startAt); // ?move=play shortcut
  }
  function start(i) {
    $('intro').hidden = true; $('game').hidden = false;
    if (!DinoGame.active) DinoGame.mount(stage, mascot);
    go(i || 0);
  }

  // ---------- screens ----------
  var SCREEN = {};

  // ① Warm-up 1 — say hi: tap Dino, he roars back
  SCREEN.hi = async function (t) {
    setControls(null);
    setHint('Paso 1 de 3 · Saludad a Dino. Cuando el niño le toque, Dino ruge de vuelta.');
    DinoGame.walkInFrom('left');
    await nap(1500); if (!live(t)) return;
    DinoGame.wave();
    speak("Hello! It's English time! Say hi to Dino!");
    setHint('Toca a Dino para saludarle');
    mascot.classList.add('tap-me');
    mascot.onclick = async function () {
      mascot.onclick = null; mascot.classList.remove('tap-me');
      DinoGame.act('roaring');
      await nap(1900); if (!live(t)) return;
      DinoGame.happy();
      setHint('¡Dino ha rugido! Ya os conocéis.');
      setControls({ label: 'Seguir →', fn: next });
    };
  };

  // ① Warm-up 2 — Walk / Eat / Roar like a dino: Josh says it, Dino does it, "Your turn!", child copies
  SCREEN.move = async function (t) {
    setControls(null);
    setHint('Paso 2 de 3 · Dino lo hace primero. Luego es el turno de tu hijo: que lo copie con el cuerpo.');
    choicesEl.innerHTML = VERBS.map(function (v) {
      return '<button type="button" class="choice" data-v="' + v[0] + '">' + ico(v[2]) + v[1] + '</button>';
    }).join('');
    var btns = [].slice.call(choicesEl.children);
    btns.forEach(function (b) { b.disabled = true; });
    for (var i = 0; i < VERBS.length; i++) {
      var v = VERBS[i], b = btns[i];
      btns.forEach(function (x) { x.classList.remove('cur'); }); b.classList.add('cur');
      clearTurn();
      await Promise.all([sayWait(v[1] + ' like a dino!'), DinoGame.act(v[0])]); if (!live(t)) return;
      await sayWait('Your turn!'); if (!live(t)) return;
      turnBadge('dino');
      setHint('Tu turno: ' + { walking: 'caminad como Dino', eating: 'comed como Dino', roaring: 'rugid como Dino' }[v[0]] + ' · cuando acabéis, tocad “¡Lo hice!”');
      await askTap('¡Lo hice!'); if (!live(t)) return;
      clearTurn(); b.classList.remove('cur'); b.classList.add('done'); DinoGame.chime(0);
    }
    DinoGame.happy();
    btns.forEach(function (x) { x.disabled = false; x.onclick = function () { speak(x.textContent.trim() + ' like a dino!'); DinoGame.act(x.dataset.v); }; });
    setHint('¡Muy bien! Los tres movimientos hechos. Podéis tocar los botones para repetir.');
    setControls({ label: 'Seguir →', fn: next });
  };

  // ① Warm-up 3 — the quest: egg + rock, Dino lost his egg
  SCREEN.quest = async function (t) {
    setControls(null);
    setHint('Paso 3 de 3 · Mirad lo que ha encontrado Dino…');
    objectsEl.innerHTML = [NOUNS[1], NOUNS[2]].map(function (n) {
      return '<div class="obj drop" data-w="' + n[0] + '"><span>' + ic(n[0], 46) + '</span><span class="lbl">' + n[1] + '</span></div>';
    }).join('');
    var eggEl = objectsEl.children[0], rockEl = objectsEl.children[1];
    await DinoGame.center(); await nap(500); if (!live(t)) return;
    DinoGame.wave(); await sayWait('This is Dino.'); if (!live(t)) return;
    await DinoGame.walkTo(centerOf(eggEl)); if (!live(t)) return;
    eggEl.classList.add('hot', 'wobble'); DinoGame.pop();
    await sayWait('Look! An egg!'); if (!live(t)) return;
    eggEl.classList.remove('hot', 'wobble');
    await DinoGame.walkTo(centerOf(rockEl)); if (!live(t)) return;
    rockEl.classList.add('hot', 'wobble'); DinoGame.pop();
    await sayWait('And a rock!'); if (!live(t)) return;
    rockEl.classList.remove('hot', 'wobble');
    await DinoGame.center(); if (!live(t)) return;
    var q = document.createElement('i'); q.className = 'qmark'; q.textContent = '?'; mascot.appendChild(q); setTimeout(function () { q.remove(); }, 2800);
    DinoGame.think();
    await sayWait('Dino lost his egg.'); if (!live(t)) return;
    await sayWait('Can you help him find it?'); if (!live(t)) return;
    setHint('Dino ha perdido su huevo. ¡Vamos a aprender las palabras para ayudarle!');
    setControls({ label: '¡Empezar! →', fn: next });
  };

  // ② Discover 1 — meet the three words
  SCREEN.tour = async function (t) {
    setControls(null);
    setHint('Dino os presenta las tres palabras.');
    objectsEl.innerHTML = NOUNS.map(function (n) {
      return '<div class="obj" data-w="' + n[0] + '" role="button" tabindex="0" aria-label="' + n[1] + '"><span>' + ic(n[0], 46) + '</span><span class="lbl">' + n[1] + '</span></div>';
    }).join('');
    var els = [].slice.call(objectsEl.children);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      await moveTo(el); if (!live(t)) return;
      el.classList.add('hot');
      await sayWait(NOUNS[i][1] + '!'); if (!live(t)) return;
      await nap(300); el.classList.remove('hot'); if (!live(t)) return;
    }
    speakSilent('Tap each one!');
    setHint('Tocad cada dibujo para oír su palabra y repetidla en voz alta.');
    els.forEach(function (el) {
      var tap = function () { moveTo(el); el.classList.add('tapped'); setTimeout(function () { el.classList.remove('tapped'); }, 300); say(el.dataset.w); };
      el.onclick = tap; el.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } };
    });
    setControls({ label: 'Seguir →', fn: next });
  };

  // ② Discover 2 — "Where is the egg?" — tap the right picture
  SCREEN.quiz = async function (t) {
    setControls(null);
    var order = [['dino', 'Where is the dino?'], ['egg', 'Where is the egg?'], ['rock', 'Show me the rock!']];
    var wrong = 0;
    for (var r = 0; r < order.length; r++) {
      var want = order[r][0], q = order[r][1];
      choicesEl.innerHTML = shuffle(NOUNS).map(function (n) {
        return '<button type="button" class="choice big" data-v="' + n[0] + '" aria-label="' + n[1] + '">' + ic(n[0], 54) + '</button>';
      }).join('');
      setHint('Pregunta ' + (r + 1) + ' de 3 · Toca el dibujo correcto. Toca el globo para oír la pregunta otra vez.');
      bubble.classList.add('tappable'); bubble.onclick = (function (qq) { return function () { say(qq); }; })(q);
      speak(q);
      var ok = await new Promise(function (res) {
        [].forEach.call(choicesEl.children, function (b) {
          b.onclick = async function () {
            if (b.dataset.v === want) { choicesEl.classList.add('locked'); b.classList.add('good'); res(true); }
            else { b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 450); DinoGame.shake(); wrong++; speak('Try again!'); setTimeout(function () { if (live(t)) speak(q); }, 1300); }
          };
        });
      });
      if (!live(t)) return;
      celebrate(); DinoGame.chime(0);
      await sayWait('Yes! ' + (want === 'egg' ? 'An egg!' : want === 'rock' ? 'A rock!' : 'A dino!')); if (!live(t)) return;
      choicesEl.classList.remove('locked');
    }
    choicesEl.innerHTML = ''; bubble.onclick = null; bubble.classList.remove('tappable');
    DinoGame.happy();
    setHint('¡Las tres palabras! Ahora, a jugar.');
    setControls({ label: 'Seguir →', fn: next });
  };

  // ③ Play — the egg-hunt game
  SCREEN.play = function (t) {
    setControls(null);
    setHint('Busca 3 huevos y 3 piedras · flechas ← → para caminar, ESPACIO para saltar (en tablet: botones en pantalla)');
    say('Find three eggs and three rocks!');
    hunt = EggHunt.start(stage, { say: say, onWin: function () {
      if (!live(t)) return;
      setHint('¡Lo conseguiste! Encontraste los tres huevos y las tres piedras.');
      setControls({ label: 'Seguir →', fn: next }, [{ label: '↺ Jugar otra vez', fn: function () { go(cur); } }]);
    } });
  };

  // ④ Speak 1 — repeat the words
  SCREEN.words = async function (t) {
    setControls(null);
    objectsEl.innerHTML = NOUNS.map(function (n) {
      return '<div class="obj" data-w="' + n[0] + '"><span>' + ic(n[0], 46) + '</span><span class="lbl">' + n[1] + '</span></div>';
    }).join('');
    var els = [].slice.call(objectsEl.children);
    setHint('Repetid cada palabra en voz alta con Dino.');
    await sayWait('Repeat after me!'); if (!live(t)) return;
    for (var i = 0; i < els.length; i++) {
      await moveTo(els[i]); if (!live(t)) return;
      els[i].classList.add('hot');
      await sayWait(NOUNS[i][1] + '!'); if (!live(t)) return;
      await sayWait('Your turn!'); if (!live(t)) return;
      turnBadge('mic');
      setHint('Tu turno: di “' + NOUNS[i][1] + '” en voz alta · luego toca “¡Lo dije!”');
      await askTap('¡Lo dije!'); if (!live(t)) return;
      clearTurn(); els[i].classList.remove('hot'); els[i].classList.add('said'); DinoGame.chime(0);
    }
    await DinoGame.center(); if (!live(t)) return; DinoGame.happy();
    setHint('¡Muy bien! Las tres palabras dichas.');
    setControls({ label: 'Seguir →', fn: next });
  };

  // ④ Speak 2 — repeat the sentences while Dino does the action
  SCREEN.sentences = async function (t) {
    setControls(null);
    await DinoGame.center(); if (!live(t)) return;
    for (var i = 0; i < VERBS.length; i++) {
      var v = VERBS[i], sentence = 'The dino is ' + v[0] + '.';
      choicesEl.innerHTML = VERBS.map(function (x, k) { return '<span class="choice tag' + (k === i ? ' cur' : '') + (k < i ? ' done' : '') + '">' + ico(x[2]) + x[1] + '</span>'; }).join('');
      setHint('Escuchad la frase y mirad a Dino.');
      await Promise.all([sayWait(sentence), DinoGame.act(v[0])]); if (!live(t)) return;
      await sayWait('Your turn!'); if (!live(t)) return;
      speakSilent(sentence); turnBadge('mic', false, true);
      DinoGame.act(v[0]); // Dino does it again while the child says the sentence
      setHint('Tu turno: di “' + sentence + '” mientras Dino lo hace · luego toca “¡Lo dije!”');
      await askTap('¡Lo dije!'); if (!live(t)) return;
      clearTurn(); DinoGame.chime(0);
    }
    if (!live(t)) return;
    choicesEl.innerHTML = ''; DinoGame.happy(); hideBubble();
    setHint('¡Tres frases completas!');
    setControls({ label: 'Seguir →', fn: next });
  };

  // ④ Speak 3 — What did you find? (answer from memory)
  SCREEN.found = async function (t) {
    setControls(null);
    await DinoGame.center(); if (!live(t)) return;
    var asks = [['What did you find?', 'egg', 'Egg! Yes! You found an egg!'], ['What else did you find?', 'rock', 'Rock! Yes! You found a rock!']];
    for (var i = 0; i < asks.length; i++) {
      setHint('Dino pregunta. Tu hijo responde de memoria, en voz alta.');
      await sayWait(asks[i][0]); if (!live(t)) return;
      turnBadge('mic', true);
      setHint('Tu turno: di en voz alta lo que encontraste · luego toca “¡Lo dije!”');
      await askTap('¡Lo dije!'); if (!live(t)) return;
      clearTurn(); celebrate(); DinoGame.happy();
      await sayWait(asks[i][2]); if (!live(t)) return;
    }
    setHint('¡Lo recordó todo! Vamos a repasar las palabras.');
    setControls({ label: 'Seguir →', fn: next });
  };

  // ⑤ Summary — flashcards of everything learned
  SCREEN.summary = function (t) {
    stage.hidden = true; var panel = $('summary'); panel.hidden = false;
    var cards = NOUNS.map(function (n) { return [n[0], n[1], n[2]]; }).concat(VERBS.map(function (v) { return [v[2], v[2], v[3]]; }));
    panel.innerHTML = '<h2 class="sum-title">Today you learned 6 words!</h2><div class="flash-grid">' + cards.map(function (c) {
      return '<button type="button" class="flash" aria-label="' + c[1] + ' — ' + c[2] + '"><span class="face front">' + ic(c[0], 64) + '<em>Toca para girar</em></span><span class="face back"><b>' + c[1] + '</b><i>' + c[2] + '</i></span></button>';
    }).join('') + '</div>';
    [].forEach.call(panel.querySelectorAll('.flash'), function (f, i) {
      f.onclick = function () { f.classList.toggle('flipped'); if (f.classList.contains('flipped')) say(cards[i][1]); };
    });
    setHint('Tocad cada tarjeta: se gira y Josh dice la palabra. Repetidla en voz alta.');
    say('Look at all the words you learned!');
    setControls({ label: '¡Terminar! →', fn: next });
  };

  // ⑤ Celebration + the physical artifact tease (only after the summary)
  SCREEN.end = async function (t) {
    celebrate(); DinoGame.happy();
    $('done').innerHTML =
      '<div class="done-card end-card"><div class="end-ic">' + ic('egg', 64) + '</div>' +
      '<h2>You found the lost egg!</h2>' +
      '<p class="end-words"><b>dino · egg · rock</b> — <b>walk · eat · roar</b></p>' +
      '<div class="tease">Next time, YOU make your own dino egg! ' + ic('star', 22) + '</div>' +
      '<p class="parent"><b>Para los padres:</b> repetid la aventura mañana. Al final, esconde un dibujo del huevo y pregunta “What did you find?” — que responda solo. No importa si se equivoca.</p></div>';
    setControls(null, [{ label: '↺ Repasar las tarjetas', fn: function () { go(cur - 1); } }, { label: 'Empezar de nuevo', fn: function () { go(0); } }]);
    setHint('');
    celebrate();
    await sayWait('You found the lost egg! Well done, explorer!');
    if (!live(t)) return;
    await sayWait('Next time, you make your own dino egg!');
  };

  window.DinoLesson = { intro: intro, start: start, go: go };
})();
