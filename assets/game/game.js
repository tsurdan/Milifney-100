/* /game/: twelve history questions against the clock, then two about you, and one doll. */
(function () {
  'use strict';

  // kind of question, wanted difficulty, and the subject it counts towards at the end. A list means: one of these, by chance.
  var ROUTE = [
    { kind: 'world', level: 1, subject: 'world' }, { kind: 'home', level: 1, subject: 'land' }, { kind: 'gaps', subject: 'sense' },
    { kind: 'words', subject: 'culture' }, { kind: 'spirit', level: 2, subject: 'culture' }, { kind: ['claims', 'years'], subject: 'sense' },
    { kind: 'world', level: [2, 3], subject: 'world' }, { kind: 'quotes', subject: 'world' }, { kind: 'home', level: 2, subject: 'land' },
    { kind: 'why', subject: 'sense' }, { kind: 'spirit', level: 3, subject: 'culture' }, { kind: 'home', level: 3, subject: 'land' },
    // about you, not graded: these two choose the character
    { kind: 'mood' }, { kind: 'photos' }
  ];
  var SUBJECTS = [['world', 'עולם'], ['land', 'ארץ ישראל'], ['culture', 'תרבות'], ['sense', 'חוש היסטורי']];
  var TOPICS = { world: ['world'], home: ['yishuv', 'city'], spirit: ['spirit'] };
  var PLACES = ['land', 'city', 'world', 'spirit'], MOODS = ['bold', 'social', 'careful', 'dreamer'];

  // Score: a harder question is worth more. A right answer earns 60% of that, up to 25% more for
  // speed and up to 15% more for a streak. A perfect, instant round is exactly 1,000.
  var WORTH = { 1: 60, 2: 80, 3: 110 }, LIMIT = 20, GRACE = 3, FULL_STREAK = 4;

  // Chance of a [rare, legendary] find after a right answer. Reaching a streak is when it really opens up.
  var LUCK = { 4: [0.13, 0.006], 7: [0.3, 0.03], 10: [0.6, 0.12] }, PLAIN_LUCK = [0.006, 0.0008];

  // ---- rules (also used by scripts/check_game.js) ----

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function one(x) { return Array.isArray(x) ? shuffle(x)[0] : x; }

  /* "Which picture do you like?": one picture per place, all in color or all black and white. */
  function makeGallery(photos, used) {
    var look = Math.random() < 0.5 ? 'color' : 'bw';
    return {
      text: 'איזו תמונה מוצאת חן בעיניך?',
      photos: PLACES.map(function (place) {
        return shuffle(photos.filter(function (p) { return p.place === place && p.look === look; }))
          .sort(function (a, b) { return (used[a.post] ? 1 : 0) - (used[b.post] ? 1 : 0); })[0];
      })
    };
  }

  /* Picks a round: no story twice, and questions this visitor has already seen go to the back. */
  function buildRoute(bank, seen) {
    var used = {};
    seen = seen || {};
    return ROUTE.map(function (stop) {
      var q, kind = one(stop.kind), level = one(stop.level);
      if (kind === 'photos') q = makeGallery(bank.photos, used);
      else {
        var pool = TOPICS[kind] ? bank.facts.filter(function (f) { return TOPICS[kind].indexOf(f.topic) !== -1 && f.level === level; }) : bank[kind];
        q = shuffle(pool).sort(function (a, b) { return (seen[a.text] || 0) - (seen[b.text] || 0); })
          .filter(function (x) { return !used[x.text] && !used[x.post]; })[0];
      }
      used[q.text] = true;
      if (q.post) used[q.post] = true;
      return { kind: kind, subject: stop.subject, q: q };
    });
  }

  function newTally(route) {
    var max = 0, n = 0;
    route.forEach(function (s) { if (s.subject) max += points(s.q.level, 0, ++n); });
    return { raw: 0, max: max, right: 0, asked: 0, streak: 0, subjects: {}, place: '', mood: '' };
  }

  function points(level, seconds, streak) {
    var speed = Math.max(0, Math.min(1, (LIMIT - seconds) / (LIMIT - GRACE)));
    return WORTH[level] * (0.6 + 0.25 * speed + 0.15 * Math.min(streak, FULL_STREAK) / FULL_STREAK);
  }

  function tell(t, stop, choice) {
    if (stop.kind === 'mood') { t.mood = MOODS[choice]; return; }
    t.photo = stop.q.photos[choice];
    t.place = t.photo.place;
  }

  function mark(t, stop, right, seconds) {
    t.asked++;
    t.streak = right ? t.streak + 1 : 0;
    t.subjects[stop.subject] = (t.subjects[stop.subject] || 0) + (right ? 1 : 0);
    if (!right) return;
    t.right++;
    t.raw += points(stop.q.level, seconds, t.streak);
  }

  function total(t) { return Math.round(1000 * t.raw / t.max); }

  function pickCharacter(cast, t) {
    return cast.filter(function (c) { return c.place === t.place && c.mood === t.mood; })[0];
  }

  /* 0 nothing special, 1 rare, 2 legendary. best: the best tier already found this round. */
  function luck(streak, best) {
    var p = LUCK[streak] || PLAIN_LUCK, r = Math.random();
    if (r < p[1]) return best < 2 ? 2 : 0;
    return r < p[0] + p[1] && best < 1 ? 1 : 0;
  }

  /* Ordinary things turn up now and then, never twice in a row. */
  function planFinds() {
    var plan = {}, at = 1 + Math.floor(Math.random() * 3);
    while (at < 12) { plan[at] = true; at += 3 + Math.floor(Math.random() * 3); }
    return plan;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ROUTE: ROUTE, LIMIT: LIMIT, buildRoute: buildRoute, newTally: newTally, tell: tell, mark: mark, total: total, pickCharacter: pickCharacter, luck: luck, planFinds: planFinds };
    return;
  }

  // ---- page ----

  var root = document.getElementById('game');
  if (!root) return;
  var data = JSON.parse(document.getElementById('game-data').textContent);
  var base = root.dataset.base, screen = document.getElementById('g-screen');
  var ui = {}, doll, route, at, tally, plan, owed, log, prize, clock = null, shot = null, logo;
  var items = {};
  data.items.forEach(function (i) { items[i.id] = i; });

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
  function anchor(cls, text, href, blank) {
    var a = el('a', cls, text);
    a.href = href;
    if (blank) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function track(name, extra) { if (typeof gtag === 'function') gtag('event', name, extra || {}); }
  function seen(add) {
    var s = {};
    try {
      s = JSON.parse(localStorage.getItem('game-seen')) || {};
      if (add) { s[add] = (s[add] || 0) + 1; localStorage.setItem('game-seen', JSON.stringify(s)); }
    } catch (e) { /* private mode */ }
    return s;
  }
  function collection(add) {
    var have = {};
    try {
      have = JSON.parse(localStorage.getItem('game-items')) || {};
      if (add) { have[add] = 1; localStorage.setItem('game-items', JSON.stringify(have)); }
    } catch (e) { /* private mode */ }
    return have;
  }
  function photo(p) { return base + 'assets/game/photos/' + p.id + '.webp'; }
  function sourceOf(q) { return q.source || data.links[q.post]; }

  /* One clock for both the question and the pause after it. It stops while the tab is hidden. */
  function run(seconds, onTick, onEnd) {
    var left = seconds * 1000, last = performance.now(), me = { spent: function () { return seconds - left / 1000; } };
    stop();
    clock = me;
    (function tick(now) {
      if (clock !== me) return;
      if (!document.hidden) left -= Math.min(Math.max(now - last, 0), 1000);
      last = now;
      onTick(Math.max(left / 1000 / seconds, 0));
      if (left <= 0) { clock = null; onEnd(); } else requestAnimationFrame(tick);
    })(last);
    return me;
  }
  function stop() { clock = null; }

  function fitNavbar() {
    var nav = document.querySelector('.navbar');
    if (nav) document.documentElement.style.setProperty('--nav', nav.offsetHeight + 'px');
  }

  function intro() {
    stop();
    root.className = 'g';
    var row = el('div', 'g-pick');
    [['a', 'בן עם תלתלים'], ['b', 'בת עם צמות'], ['c', 'בן עם שיער חום'], ['d', 'בת עם שיער קצר']].forEach(function (f) {
      var d = GameDoll(base, f[0]), b = button('g-face', undefined, function () { start(f[0]); });
      b.setAttribute('aria-label', f[1]);
      b.append(d.el);
      row.append(b);
    });
    screen.replaceChildren(el('h1', 'g-title', 'עד כמה אתה חי את ההיסטוריה?'), row, el('p', 'g-hint', 'בחרו דמות'));
  }

  function start(face) {
    doll = GameDoll(base, face);
    route = buildRoute(data.questions, seen());
    tally = newTally(route);
    plan = planFinds();
    owed = 0; at = 0; log = []; shot = null; prize = null;
    root.className = 'g is-play';

    // The frame is built once and only its contents change, so nothing on the screen moves.
    ui.bar = el('i');
    ui.score = el('b', 'g-points', '0');
    ui.fuse = el('i');
    ui.q = el('h2', 'g-q');
    ui.q.tabIndex = -1;
    ui.opts = el('div', 'g-opts');
    ui.source = el('span', 'g-source');
    ui.streak = el('p', 'g-streak');
    ui.tag = el('p', 'g-tag', 'עליך, בלי ניקוד');
    ui.next = button('g-btn g-next', 'הלאה', next);
    screen.replaceChildren(
      el('div', 'g-top', undefined, el('div', 'g-bar', undefined, ui.bar), ui.score),
      el('div', 'g-stage', undefined, doll.el, ui.streak),
      ui.sheet = el('div', 'g-sheet', undefined, ui.tag, el('div', 'g-fuse', undefined, ui.fuse), ui.q, ui.opts, el('div', 'g-foot', undefined, ui.next, ui.source)));
    route[route.length - 1].q.photos.forEach(function (p) { new Image().src = photo(p); });
    data.items.forEach(function (i) { if (!i.tier) new Image().src = base + 'assets/game/layers/item-' + i.id + '.webp'; });
    track('game_start');
    window.scrollTo(0, 0);
    ask();
  }

  function ask() {
    var stop = route[at], q = stop.q, personal = !stop.subject;
    ui.bar.style.transform = 'scaleX(' + at / route.length + ')';
    if (!q.photos) seen(q.text);

    var opts;
    if (q.photos) opts = shuffle(q.photos.map(function (p, i) { return ['', i, p]; }));
    else if (personal) opts = q.options.map(function (o, i) { return [o, i]; });
    else if (stop.kind === 'claims') opts = [['אמת', q.real], ['בדיה', !q.real]];
    else if (stop.kind === 'years') opts = [['1926', q.year === 1926], ['2026', q.year === 2026]];
    else opts = shuffle(q.answers.map(function (a, i) { return [a, i === 0]; }));

    ui.q.replaceChildren();
    if (stop.kind === 'words') ui.q.append('מה זה ״' + q.text + '״?', el('small', '', q.quote));
    else if (stop.kind === 'quotes') ui.q.append(q.text, el('small', '', 'מי אמר?'));
    else if (stop.kind === 'gaps') {
      var gap = el('i', 'g-gap'), parts = q.text.split('___');
      ui.q.append(el('span', '', parts[0], gap, parts[1]), el('small', '', 'השלימו את הכותרת מהעיתון'));
    }
    else ui.q.textContent = q.text;

    var timer = null, done = false;
    ui.opts.classList.toggle('is-two', opts.length === 2);
    ui.opts.replaceChildren.apply(ui.opts, opts.map(function (o) {
      var b = button('g-opt', o[0], function () { if (!done) { done = true; personal ? mine(stop, o[1], this) : answered(o[1], this); } });
      if (o[2]) {
        var im = el('img');
        im.src = photo(o[2]);
        im.alt = o[2].alt;
        b.append(im);
      }
      return b;
    }));
    ui.source.replaceChildren();
    ui.next.classList.remove('is-on');
    ui.next.disabled = true;
    root.classList.toggle('is-you', personal);
    root.classList.toggle('is-gallery', !!q.photos);
    ui.q.focus({ preventScroll: true });
    if (!personal) {
      timer = run(LIMIT, function (left) { ui.fuse.style.transform = 'scaleX(' + left + ')'; }, function () { if (!done) { done = true; answered(false, null); } });
    }

    function answered(right, picked) {
      var secs = timer.spent();
      mark(tally, stop, right, secs);
      log.push({ q: q, right: right });
      [].forEach.call(ui.opts.children, function (b, i) {
        b.disabled = true;
        if (opts[i][1]) { b.classList.add('is-right'); b.setAttribute('aria-label', b.textContent + ', התשובה הנכונה'); }
        else b.classList.add(b === picked ? 'is-wrong' : 'is-off');
      });
      if (gap) { gap.textContent = q.answers[0]; gap.classList.add('is-full'); }
      ui.score.textContent = total(tally);
      ui.streak.textContent = tally.streak > 2 ? 'רצף ' + tally.streak : '';
      if (tally.streak > 2) pop(ui.streak);
      var tier = right ? luck(tally.streak, prize ? prize.tier : 0) : 0, found = tier && choose(tier);
      if (right) pop(ui.score);
      if (found) {
        // A special find stops everything for a moment.
        doll.hop();
        return run(0.9, function () {}, function () { announce(found, function () { take(found); run(1.5, function () {}, next); }); });
      }
      if (plan[at]) owed++;
      if (!right) doll.no(); else if (!ordinary(q.item)) doll.hop();
      var url = sourceOf(q);
      if (url) {
        var a = anchor('g-link', 'לידיעה', url, true);
        a.addEventListener('click', function () { pause(); track('game_source'); });
        ui.source.append(a);
      }
      ui.next.disabled = false;
      ui.next.classList.add('is-on');
      ui.next.style.setProperty('--left', 1);
      run(right ? 2 : 3.2, function (left) { ui.next.style.setProperty('--left', left); }, next);
    }
  }

  function mine(stop, choice, picked) {
    tell(tally, stop, choice);
    [].forEach.call(ui.opts.children, function (b) { b.disabled = true; b.classList.add(b === picked ? 'is-mine' : 'is-off'); });
    run(stop.q.photos ? 1.1 : 0.8, function () {}, next);
  }

  function pause() { stop(); ui.next.style.setProperty('--left', 0); }

  function pop(node) { node.classList.remove('is-pop'); void node.offsetWidth; node.classList.add('is-pop'); }

  // ---- finds ----

  /* Leans towards what this player has never found. A special item may replace an ordinary one. */
  function choose(tier) {
    var have = collection(), pool = data.items.filter(function (i) {
      return i.tier === tier && (doll.free(i.id) || (tier && !doll.items().some(function (w) { return items[w].tier && GameDoll.SLOTS[w] === GameDoll.SLOTS[i.id]; })));
    });
    var fresh = pool.filter(function (i) { return !have[i.id]; });
    return shuffle(fresh.length && Math.random() < 0.7 ? fresh : pool)[0];
  }

  function take(item) {
    if (item.tier) prize = item;
    collection(item.id);
    doll.give(item.id);
    track('game_find', { item: item.id, tier: item.tier });
  }

  function ordinary(hint) {
    if (!owed) return false;
    var item = hint && doll.free(hint) ? items[hint] : choose(0);
    if (!item) return false;
    owed = 0;
    take(item);
    return true;
  }

  function announce(item, done) {
    var picture = el('img'), take = button('g-btn', 'לקחת', close), title = el('h2', '', item.name);
    picture.src = base + 'assets/game/items/' + item.id + '.webp';
    picture.alt = '';
    title.id = 'find-name';
    var box = el('div', 'find', undefined, el('div', 'find-in', undefined, el('p', '', 'פריט ' + GameDoll.TIERS[item.tier]), picture, title, take));
    box.dataset.tier = item.tier;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', title.id);
    document.body.append(box);
    take.focus({ preventScroll: true });
    if (navigator.vibrate) navigator.vibrate(item.tier === 2 ? [60, 60, 60, 60, 160] : 70);
    run(item.tier === 2 ? 7 : 5, function (left) { take.style.setProperty('--left', left); }, close);
    function close() { stop(); box.remove(); done(); }
  }

  function next() {
    stop();
    at++;
    if (at < route.length) ask(); else finish();
  }

  // ---- the end ----

  /* The same poster as picture() below, so a screenshot is as good as the download. */
  function poster(c, name, score) {
    ui.count = el('b', '', '0');
    logo = el('img');
    logo.src = base + 'assets/images/branding/favicon-192.png';
    logo.alt = '';
    var card = el('article', 'card', undefined,
      el('p', 'card-score', undefined, ui.count, el('small', '', 'נקודות')), el('div', 'card-site', undefined, logo, el('span', '', 'חדשות', el('br'), 'מלפני מאה')),
      el('div', 'card-doll', undefined, doll.el),
      el('div', 'card-foot', undefined, el('small', '', 'ב-1926 הייתי'), el('h1', '', name), el('span', '', 'milifney100.com/game')));
    card.dataset.place = c.place;
    ui.count.setAttribute('aria-label', score);
    GameDoll.honour(card, prize);
    return card;
  }

  function countUp(node, to) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { node.textContent = to; return; }
    var from = performance.now();
    (function tick(now) {
      var t = Math.min(Math.max(now - from, 0) / 1000, 1);
      node.textContent = Math.round(to * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    })(from);
  }

  function finish() {
    var c = pickCharacter(data.characters, tally), name = c[doll.gender], score = total(tally), card = poster(c, name, score);
    root.className = 'g is-end';
    screen.replaceChildren(card);
    window.scrollTo(0, 0);
    track('game_complete', { character: c.id, score: score, right: tally.right, photo: tally.photo.id });
    doll.reveal(c.id).then(function () {
      card.classList.add('is-in');
      countUp(ui.count, score);
      var share = button('g-btn', 'שיתוף', function () { send(c, name, score, share); });
      var save = button('g-plain', 'הורדה', function () { download(c); });
      var marks = el('dl', 'g-marks');
      SUBJECTS.forEach(function (s) {
        var n = tally.subjects[s[0]] || 0, dots = el('dd');
        dots.setAttribute('aria-label', n + ' מתוך 3');
        for (var i = 0; i < 3; i++) dots.append(el('i', i < n ? 'is-full' : ''));
        marks.append(el('div', '', undefined, el('dt', '', s[1]), dots));
      });
      screen.append(el('div', 'g-acts', undefined, share, save), marks, button('g-link', 'עוד סיבוב', intro), album(), sources(), follow());
      var h = card.querySelector('h1');
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
      picture(c, name, score).then(function (f) { shot = f; });
    });
  }

  function album() {
    var have = collection(), n = data.items.filter(function (i) { return have[i.id]; }).length, grid = el('div', 'g-tiles');
    data.items.forEach(function (i) {
      var url = have[i.id] && data.links[i.post], tile = url ? anchor('', undefined, url, true) : el('span'), im = el('img');
      im.src = base + 'assets/game/items/' + i.id + '.webp';
      im.alt = have[i.id] ? i.name : 'עוד לא נמצא';
      im.loading = 'lazy';
      tile.title = im.alt;
      tile.dataset.tier = i.tier;
      if (!have[i.id]) tile.className = 'is-missing';
      tile.append(im);
      grid.append(tile);
    });
    return el('section', 'g-album', undefined, el('h2', '', 'האוסף שלך ' + n + '/' + data.items.length), grid, el('p', '', 'רצף של תשובות נכונות מביא את הנדירים.'));
  }

  function sources() {
    var list = el('ul');
    log.forEach(function (l) {
      var url = sourceOf(l.q), text = l.q.quote || l.q.text.replace('___', l.q.answers && l.q.answers[0]);
      if (url) list.append(el('li', l.right ? 'is-right' : 'is-wrong', undefined, anchor('', text, url, true)));
    });
    list.append(el('li', 'is-photo', undefined, anchor('', 'התמונה שאהבת: ' + tally.photo.alt, data.links[tally.photo.post], true)));
    var d = el('details', 'g-sources', undefined, el('summary', '', 'הידיעות מהסיבוב'), list);
    d.open = true;
    return d;
  }

  /* Reuses the navbar's own social links and newsletter window. */
  function follow() {
    var icons = el('div', 'g-icons'), her = doll.gender === 'f';
    [].forEach.call(document.querySelectorAll('.navbar-social-links a'), function (a) {
      var copy = a.cloneNode(true);
      copy.className = '';
      copy.addEventListener('click', function () { track('game_follow', { where: copy.getAttribute('aria-label') }); });
      icons.append(copy);
    });
    var mail = button('g-plain', 'ניוזלטר', function () { track('game_follow', { where: 'newsletter' }); document.getElementById('btn-newsletter').click(); });
    var give = anchor('g-plain', 'תמיכה במיזם', base + 'support/');
    give.addEventListener('click', function () { track('game_follow', { where: 'support' }); });
    return el('section', 'g-follow', undefined, el('h2', '', her ? 'רוצה להישאר מעודכנת בכל מה שקורה ב-1927?' : 'רוצה להישאר מעודכן בכל מה שקורה ב-1927?'), el('p', '', her ? 'מוזמנת לעקוב אחרינו:' : 'מוזמן לעקוב אחרינו:'), icons, el('div', 'g-pair', undefined, mail, give));
  }

  // ---- sharing: a clean picture and a link ----

  /* Every measure here is the CSS one (.card in game.css) times 10.8. */
  function picture(c, name, score) {
    var W = 1080, H = 1350, FLOOR = 1000, cv = el('canvas'), x = cv.getContext('2d');
    var style = getComputedStyle(screen.querySelector('.card')), get = function (v) { return style.getPropertyValue(v).trim(); };
    cv.width = W; cv.height = H;
    function write(s, size, weight, color, px, py, align, fit) {
      do { x.font = weight + ' ' + size + 'px "Frank Ruhl Libre", David, serif'; size -= 4; } while (fit && x.measureText(s).width > fit);
      x.fillStyle = color; x.textAlign = align; x.fillText(s, px, py);
    }
    var fonts = document.fonts ? Promise.all([700, 900].map(function (w) { return document.fonts.load(w + ' 90px "Frank Ruhl Libre"', 'א1'); })).catch(function () {}) : Promise.resolve();
    return Promise.all([fonts, logo.decode().catch(function () {})]).then(function () {
      x.fillStyle = get('--c-wall'); x.fillRect(0, 0, W, H);
      if (prize) {
        x.fillStyle = get('--c-ray');
        for (var k = 0; k < 24; k++) { var a = (k * 15 - 90) * Math.PI / 180; x.beginPath(); x.moveTo(540, 560); x.arc(540, 560, 1300, a, a + Math.PI / 24); x.fill(); }
      }
      x.fillStyle = get('--c-sun'); x.beginPath(); x.arc(540, 560, 430, 0, 7); x.fill();
      x.fillStyle = get('--c-floor'); x.fillRect(0, FLOOR, W, H - FLOOR);
      x.fillStyle = 'rgba(58,38,24,.18)'; x.beginPath(); x.ellipse(561, 1012, 194, 18, 0, 0, 7); x.fill();
      doll.stack().forEach(function (im) { x.drawImage(im, 0, 12, W, W); });
      x.direction = 'rtl';
      write(String(score), 150, 900, get('--c-on'), 60, 168, 'left');
      write('נקודות', 40, 700, get('--c-on'), 64, 220, 'left');
      if (logo.naturalWidth) x.drawImage(logo, 924, 36, 96, 96);
      write('חדשות', 38, 700, get('--c-on'), 906, 78, 'right');
      write('מלפני מאה', 38, 700, get('--c-on'), 906, 118, 'right');
      write('ב-1926 הייתי', 42, 700, get('--c-soft'), W / 2, prize ? 1088 : 1104, 'center');
      write(name, prize ? 108 : 124, 900, get('--c-ink'), W / 2, prize ? 1182 : 1216, 'center', 980);
      if (prize) {
        write('עם ' + prize.name, 54, 900, get('--c-seal'), W / 2, 1250, 'center', 980);
        x.save(); x.translate(158, 352); x.rotate(-0.2);
        x.fillStyle = get('--c-seal'); x.beginPath(); x.arc(0, 0, 100, 0, 7); x.fill();
        x.strokeStyle = get('--c-seal-ink'); x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 86, 0, 7); x.stroke();
        write('פריט', 38, 700, get('--c-seal-ink'), 0, -14, 'center');
        write(GameDoll.TIERS[prize.tier], 60, 900, get('--c-seal-ink'), 0, 42, 'center');
        x.restore();
      }
      write('milifney100.com/game', 34, 700, get('--c-soft'), W / 2, prize ? 1314 : 1296, 'center');
      return new Promise(function (ok) { cv.toBlob(function (b) { ok(b && new File([b], 'milifney100-' + c.id + '.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', 0.93); });
    });
  }

  function download(c) {
    if (!shot) return;
    track('game_share', { character: c.id, method: 'download' });
    var url = URL.createObjectURL(shot), a = anchor('', '', url);
    a.download = shot.name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
  }

  function send(c, name, score, b) {
    var url = root.dataset.site + 'game/' + c.id + '-' + doll.gender + '/?s=' + score + (prize ? '&i=' + prize.id : '');
    var msg = { text: 'ב-1926 הייתי ' + name + '. ' + score + ' נקודות' + (prize ? ', ופריט ' + GameDoll.TIERS[prize.tier] + ': ' + prize.name : '') + '. אפשר יותר? ' + url };
    track('game_share', { character: c.id, score: score });
    function copy() {
      navigator.clipboard.writeText(msg.text).then(function () { b.textContent = 'הקישור הועתק'; }, function () { window.prompt('', msg.text); });
    }
    if (!navigator.share) return copy();
    if (shot && navigator.canShare && navigator.canShare({ files: [shot] })) msg.files = [shot];
    navigator.share(msg).catch(function (e) { if (e.name !== 'AbortError') copy(); });
  }

  document.addEventListener('keydown', function (e) {
    if (!root.classList.contains('is-play') || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    var b = ui.opts.children['1234'.indexOf(e.key)];
    if (e.key.length === 1 && b && !b.disabled) b.click();
  });
  window.addEventListener('resize', fitNavbar);
  fitNavbar();
  intro();
})();
