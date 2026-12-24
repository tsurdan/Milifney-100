/* /game/: ten short questions, one doll. */
(function () {
  'use strict';

  var ROUTE = ['world', 'yishuv', 'place', 'claim', 'word', 'culture', 'mood', 'year', 'any', 'mood'];
  var PLACES = ['land', 'city', 'world', 'spirit'], MOODS = ['bold', 'social', 'careful', 'dreamer'];
  var TOPIC = { world: 'world', yishuv: 'land', city: 'city', spirit: 'spirit' };

  // ---- rules (also used by scripts/check_game.js) ----

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Picks a round. Questions this visitor has already seen go to the back of the pile. */
  function buildRoute(bank, seen) {
    var used = {}, decks = {};
    seen = seen || {};
    function deck(kind, list) {
      decks[kind] = shuffle(list).sort(function (a, b) { return (seen[a.text] || 0) - (seen[b.text] || 0); });
    }
    function facts(topics) { return bank.facts.filter(function (q) { return topics.indexOf(q.topic) !== -1; }); }
    deck('world', facts(['world']));
    deck('yishuv', facts(['yishuv']));
    deck('culture', facts(['city', 'spirit']));
    deck('any', bank.facts);
    deck('claim', bank.claims);
    deck('year', bank.years);
    deck('word', bank.words);
    deck('place', bank.place);
    deck('mood', bank.mood);
    return ROUTE.map(function (kind) {
      var q = decks[kind].filter(function (x) { return !used[x.text]; })[0];
      used[q.text] = true;
      return { kind: kind, q: q };
    });
  }

  function newTally() { return { right: 0, asked: 0, place: {}, mood: {}, lastMood: 0 }; }

  function add(map, key, n) { map[key] = (map[key] || 0) + n; }

  /* Knowing a subject pulls the character towards it; what you say about yourself pulls harder. */
  function score(t, stop, choice) {
    if (stop.kind === 'place') return add(t.place, PLACES[choice], 2.5);
    if (stop.kind === 'mood') { t.lastMood = choice; return add(t.mood, MOODS[choice], 1); }
    t.asked++;
    if (!choice) return;
    t.right++;
    if (stop.q.topic) add(t.place, TOPIC[stop.q.topic], 1);
  }

  function top(map, keys, tie) {
    var best = Math.max.apply(null, keys.map(function (k) { return map[k] || 0; }));
    var all = keys.filter(function (k) { return (map[k] || 0) === best; });
    return all.indexOf(tie) !== -1 ? tie : all[0];
  }

  function pickCharacter(cast, t) {
    var place = top(t.place, shuffle(PLACES)), mood = top(t.mood, MOODS, MOODS[t.lastMood]);
    return cast.filter(function (c) { return c.place === place && c.mood === mood; })[0];
  }

  /* Things turn up now and then, never twice in a row. */
  function planFinds() {
    var plan = {}, at = 1 + Math.floor(Math.random() * 2);
    while (at < ROUTE.length) { plan[at] = true; at += 2 + Math.floor(Math.random() * 3); }
    return plan;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { buildRoute: buildRoute, newTally: newTally, score: score, pickCharacter: pickCharacter, planFinds: planFinds, ROUTE: ROUTE };
    return;
  }

  // ---- page ----

  var root = document.getElementById('game');
  if (!root) return;
  var data = JSON.parse(document.getElementById('game-data').textContent);
  var base = root.dataset.base, screen = document.getElementById('g-screen'), bar = document.getElementById('g-bar');
  var doll, route, at, tally, plan, owed;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    for (var i = 3; i < arguments.length; i++) if (arguments[i]) n.append(arguments[i]);
    return n;
  }
  function button(cls, text, fn) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function track(name, extra) { if (typeof gtag === 'function') gtag('event', name, extra || {}); }
  function seen(add) {
    var s = {};
    try {
      s = JSON.parse(localStorage.getItem('game-seen')) || {};
      if (add) { s[add] = 1; localStorage.setItem('game-seen', JSON.stringify(s)); }
    } catch (e) { /* private mode */ }
    return s;
  }

  function intro() {
    bar.hidden = true;
    var row = el('div', 'g-pick');
    [['a', 'בן עם תלתלים'], ['b', 'בת עם צמות'], ['c', 'בן עם שיער חום'], ['d', 'בת עם שיער קצר']].forEach(function (f) {
      var d = GameDoll(base, f[0]), b = button('g-face', undefined, function () { start(d); });
      b.setAttribute('aria-label', f[1]);
      b.append(d.el);
      row.append(b);
    });
    screen.replaceChildren(el('h1', 'g-title', 'עד כמה אתה חי את ההיסטוריה?'), row, el('p', 'g-hint', 'בחרו דמות'));
  }

  function start(d) {
    doll = GameDoll(base, d.face);
    route = buildRoute(data.questions, seen());
    tally = newTally();
    plan = planFinds();
    owed = 0;
    at = 0;
    bar.hidden = false;
    screen.replaceChildren(el('div', 'g-stage', undefined, doll.el), el('div', 'g-sheet'));
    Object.keys(GameDoll.SLOTS).forEach(function (i) { new Image().src = base + 'assets/game/layers/item-' + i + '.webp'; });
    track('game_start');
    window.scrollTo(0, 0);
    ask();
  }

  function ask() {
    var stop = route[at], q = stop.q, sheet = screen.querySelector('.g-sheet');
    bar.firstElementChild.style.transform = 'scaleX(' + at / route.length + ')';
    seen(q.text);

    var opts;
    if (stop.kind === 'claim') opts = [['אמת', q.real], ['בדיה', !q.real]];
    else if (stop.kind === 'year') opts = [['1926', q.year === 1926], ['2026', q.year === 2026]];
    else if (q.options) opts = q.options.map(function (o, i) { return [o, i]; });
    else opts = shuffle(q.answers.map(function (a, i) { return [a, i === 0]; }));

    var h = el('h2', 'g-q');
    if (stop.kind === 'word') h.append('מה זה ״' + q.text + '״?', el('small', '', q.quote));
    else h.textContent = q.text;
    h.tabIndex = -1;

    var foot = el('div', 'g-foot');
    var list = el('div', 'g-opts');
    opts.forEach(function (o) {
      list.append(button('g-opt', o[0], function () { answer(stop, o[1], this, list, opts, foot); }));
    });
    sheet.replaceChildren(h, list, foot);
    h.focus({ preventScroll: true });
  }

  function answer(stop, value, picked, list, opts, foot) {
    var personal = !!stop.q.options, right = personal || value;
    score(tally, stop, value);
    [].forEach.call(list.children, function (b, i) {
      b.disabled = true;
      if (!personal && opts[i][1]) { b.classList.add('is-right'); b.setAttribute('aria-label', b.textContent + ', נכון'); }
      else if (b === picked) b.classList.add(personal ? 'is-mine' : 'is-wrong');
      else b.classList.add('is-off');
    });

    if (plan[at]) owed++;
    var item = owed && right ? find(stop.q.item) : null;
    if (item) { owed = 0; doll.give(item); } else if (!right) doll.no(); else if (!personal) doll.hop();

    if (personal) return setTimeout(next, item ? 1500 : 750);
    var url = stop.q.source || data.links[stop.q.post];
    if (url) {
      var a = el('a', 'g-link', 'לידיעה');
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
      foot.append(a);
    }
    var go = button('g-btn', 'הלאה', next);
    foot.append(go);
    go.focus({ preventScroll: true });
  }

  function find(hint) {
    if (hint && doll.free(hint)) return hint;
    return shuffle(Object.keys(GameDoll.SLOTS).filter(doll.free))[0];
  }

  function next() {
    at++;
    if (at < route.length) ask(); else finish();
  }

  function finish() {
    var c = pickCharacter(data.characters, tally), name = c[doll.gender];
    bar.firstElementChild.style.transform = 'scaleX(1)';
    screen.querySelector('.g-sheet').remove();
    root.classList.add('is-end');
    track('game_complete', { character: c.id, score: tally.right });
    doll.reveal(c.id).then(function () {
      bar.hidden = true;
      var h = el('h1', 'g-name', name);
      h.tabIndex = -1;
      screen.append(h, el('p', 'g-score', points()),
        button('g-btn', 'שיתוף', function () { share(c, name, this); }),
        button('g-link', 'עוד סיבוב', function () { root.classList.remove('is-end'); intro(); }));
      h.focus({ preventScroll: true });
      picture(name).then(function (f) { shot = f; });
    });
  }

  function points() { return tally.right + ' מתוך ' + tally.asked; }

  // ---- sharing: a clean picture and a link ----

  var shot = null;

  function picture(name) {
    var W = 1080, H = 1350, cv = el('canvas'), c = cv.getContext('2d');
    cv.width = W; cv.height = H;
    var font = '"Frank Ruhl Libre", David, serif';
    var fonts = document.fonts ? document.fonts.load('900 90px "Frank Ruhl Libre"', 'א').catch(function () {}) : Promise.resolve();
    return fonts.then(function () {
      c.fillStyle = '#ece1cb'; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(58,38,24,.16)';
      c.beginPath(); c.ellipse(560, 1012, 270, 24, 0, 0, 7); c.fill();
      doll.stack().forEach(function (im) { c.drawImage(im, 0, 20, W, W); });
      c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#2a1e17';
      c.font = '900 104px ' + font; c.fillText(name, W / 2, 1140);
      c.font = '700 58px ' + font; c.fillStyle = '#8b1a1a'; c.fillText(points(), W / 2, 1218);
      c.font = '700 34px ' + font; c.fillStyle = '#6b594a'; c.fillText('חדשות מלפני מאה', W / 2, 1298);
      return new Promise(function (ok) { cv.toBlob(function (b) { ok(b && new File([b], 'milifney100.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', 0.92); });
    });
  }

  function share(c, name, b) {
    var url = root.dataset.site + 'game/' + c.id + '-' + doll.gender + '/';
    var msg = { text: 'ב-1926 הייתי ' + name + ' (' + points() + '). ומי אתם? ' + url };
    track('game_share', { character: c.id });
    function copy() {
      navigator.clipboard.writeText(msg.text).then(function () { b.textContent = 'הקישור הועתק'; }, function () { window.prompt('', msg.text); });
    }
    if (!navigator.share) return copy();
    if (shot && navigator.canShare && navigator.canShare({ files: [shot] })) msg.files = [shot];
    navigator.share(msg).catch(function (e) { if (e.name !== 'AbortError') copy(); });
  }

  intro();
})();
