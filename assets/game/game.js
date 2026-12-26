/* /game/: fourteen history questions against the clock, two about you, and one doll
   that turns into a real person of 1926. */
(function () {
  'use strict';

  // The kinds of question, in order. How hard each one is depends on the score so far.
  var ROUTE = ['world', 'home', 'claims', 'spirit', 'words', 'world', 'years', 'home', 'spirit', 'why', 'quotes', 'world', 'home', 'spirit'];
  var GRADED = ROUTE.length;
  ROUTE.push('mood', 'photos'); // about you, not graded
  var TOPICS = { world: ['world'], home: ['yishuv', 'city'], spirit: ['spirit'] };
  var SUBJECTS = [['world', 'עולם'], ['land', 'ארץ ישראל'], ['culture', 'תרבות'], ['sense', 'חוש היסטורי']];
  var PLACES = ['land', 'city', 'world', 'spirit'], MOODS = ['bold', 'social', 'careful', 'dreamer'];
  var TRAITS = {
    bold: 'ביטחון עצמי', social: 'חיבה לאנשים', careful: 'יסודיות', dreamer: 'נטייה לחלום',
    land: 'קשר לארץ', city: 'משיכה לחיי העיר', world: 'עניין בעולם הגדול', spirit: 'אהבה לתרבות'
  };

  // Score: a right answer earns 65% of what the stage is worth, up to 20% more for speed and up to
  // 15% more for a streak. STAGES are the scores at which the questions get harder. A perfect, instant
  // round (4 easy, 5 medium, 5 hard) is exactly 1,000.
  var WORTH = { 1: 50, 2: 75, 3: 100 }, STAGES = [175, 520], LIMIT = 20, GRACE = 4, FULL_STREAK = 4;
  // From these scores the character is one of the middle ones, or one of the rare ones.
  var RANKS = [390, 860];
  // Chance of a legendary character instead, by the score. Rare for everyone, but playing well helps.
  var LEGEND = [[860, 0.12], [390, 0.04], [0, 0.01]];

  // Chance that the next question is about something the doll can wear, as long as it has room for more.
  var ITEMS = 0.85;
  // Chance that it is about a [rare, legendary] one, by the current streak. Only one of those in a round.
  var LUCK = [[9, 0.24, 0.03], [6, 0.13, 0.012], [3, 0.06, 0.005], [0, 0.012, 0.001]];

  // ---- rules (also used by scripts/check_game.js) ----

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function stage(t) { return t.raw < STAGES[0] ? 1 : t.raw < STAGES[1] ? 2 : 3; }

  function points(level, seconds, streak) {
    var speed = Math.max(0, Math.min(1, (LIMIT - seconds) / (LIMIT - GRACE)));
    return WORTH[level] * (0.65 + 0.2 * speed + 0.15 * Math.min(streak, FULL_STREAK) / FULL_STREAK);
  }

  var MAX = (function () {
    var t = { raw: 0 };
    for (var n = 1; n <= GRADED; n++) t.raw += points(stage(t), 0, n);
    return t.raw;
  })();

  function newTally() {
    var t = { raw: 0, right: 0, asked: 0, streak: 0, longest: 0, seconds: 0, fooled: 0, best: 0, used: {}, found: {}, worn: {}, marks: {}, places: {}, mood: '', photo: null };
    PLACES.forEach(function (p) { t.places[p] = [0, 0]; });
    return t;
  }

  function placeOf(kind, q) {
    if (q.topic) return q.topic === 'yishuv' ? 'land' : q.topic;
    return { words: 'spirit', quotes: 'world' }[kind] || 'city';
  }
  function subjectOf(kind, q) {
    if (q.topic) return { world: 'world', spirit: 'culture' }[q.topic] || 'land';
    return { words: 'culture', quotes: 'world' }[kind] || 'sense';
  }

  /* How much this player knows about each place. */
  function fondness(t, place) { return (t.places[place][0] + 1) / (t.places[place][1] + 2); }

  /* "Which picture do you like?": one of two, from the places this player knows best. */
  function makeGallery(photos, t) {
    var look = Math.random() < 0.5 ? 'color' : 'bw';
    var two = PLACES.map(function (p) { return [p, fondness(t, p) + Math.random() * 0.35]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 2);
    return {
      text: 'איזו תמונה מוצאת חן בעיניך?',
      photos: two.map(function (p) {
        return shuffle(photos.filter(function (x) { return x.place === p[0] && x.look === look; }))
          .sort(function (a, b) { return (t.used[a.post] ? 1 : 0) - (t.used[b.post] ? 1 : 0); })[0];
      })
    };
  }

  /* 0 an ordinary question, 1 about a rare item, 2 about a legendary one. */
  function luck(t) {
    if (t.best) return 0;
    var p = LUCK.filter(function (l) { return t.streak >= l[0]; })[0], r = Math.random();
    return r < p[2] ? 2 : r < p[1] + p[2] ? 1 : 0;
  }

  /* Where the doll would put this item, or '' if that place is taken. The left side of the floor waits for
     a special item, and only near the end goes to an ordinary one. */
  function room(t, item, at) {
    if (item.slot !== 'floor') return t.worn[item.slot] ? '' : item.slot;
    return !t.worn.right ? 'right' : at >= GRADED - 3 && !t.best && !t.worn.side ? 'side' : '';
  }

  /* The next question. No story and no item twice, and what this visitor has already seen goes to the back.
     items: id -> {tier, slot}. seen: question -> times asked. have: items already in the collection. */
  function draw(bank, items, t, at, seen, have) {
    var kind = ROUTE[at], level = stage(t), q, tier = 0;
    seen = seen || {}; have = have || {};
    if (kind === 'photos') return { kind: kind, q: makeGallery(bank.photos, t) };
    function fresh(x) { return !t.used[x.text] && !t.used[x.post] && (!x.item || !t.found[x.item] && room(t, items[x.item], at)); }
    function about(x, tier) { return x.item && items[x.item].tier === tier && x.level <= level; }
    function first(pool, extra) {
      return shuffle(pool.filter(fresh)).sort(function (a, b) {
        return (extra ? extra(a) - extra(b) : 0) || Math.abs((a.level || level) - level) - Math.abs((b.level || level) - level) || (seen[a.text] || 0) - (seen[b.text] || 0);
      })[0];
    }
    var lean = Math.random() < 0.7, known = function (x) { return lean && have[x.item] ? 1 : 0; };
    if (at > 1 && at < GRADED && (tier = luck(t))) {
      q = first(bank.facts.filter(function (x) { return about(x, tier); }), known);
      if (!q) tier = 0; else kind = q.topic;
    }
    if (!q) {
      var pool = TOPICS[kind] ? bank.facts.filter(function (x) { return TOPICS[kind].indexOf(x.topic) !== -1; }) : bank[kind];
      // With only a few questions about items to choose from, ask them less, or everyone gets the same ones.
      var things = pool.filter(function (x) { return about(x, 0) && fresh(x); });
      if (at < GRADED && Math.random() < ITEMS * Math.min(1, things.length / 4)) q = first(things, known);
      if (!q) q = first(pool.filter(function (x) { return !x.item || !items[x.item].tier; }));
    }
    t.used[q.text] = true;
    if (q.post) t.used[q.post] = true;
    if (at >= GRADED) return { kind: kind, q: q };
    return { kind: kind, q: q, level: level, tier: tier, slot: q.item && room(t, items[q.item], at), subject: subjectOf(kind, q), place: placeOf(kind, q) };
  }

  function tell(t, stop, choice) {
    if (stop.kind === 'mood') t.mood = MOODS[choice]; else t.photo = stop.q.photos[choice];
  }

  function mark(t, stop, right, seconds) {
    var m = t.marks[stop.subject] = t.marks[stop.subject] || [0, 0];
    m[1]++; t.places[stop.place][1]++;
    t.asked++; t.seconds += seconds;
    t.streak = right ? t.streak + 1 : 0;
    t.longest = Math.max(t.longest, t.streak);
    if (stop.kind === 'claims' && !stop.q.real && !right) t.fooled++;
    if (!right) return;
    m[0]++; t.places[stop.place][0]++;
    t.right++;
    t.raw += points(stop.level, seconds, t.streak);
    if (stop.q.item) { t.found[stop.q.item] = true; t.worn[stop.slot] = stop.q.item; }
    t.best = Math.max(t.best, stop.tier);
  }

  function total(t) { return Math.round(1000 * t.raw / MAX); }

  /* The score decides how rare the character is. Which one: what the player knows, the picture,
     the personal question, and how they played (quick, slow and careful, or easy to fool).
     gender: m, f, or any. */
  function pickCharacter(cast, t, gender) {
    var score = total(t), rank = score < RANKS[0] ? 1 : score < RANKS[1] ? 2 : 3, pace = t.seconds / t.asked;
    if (Math.random() < LEGEND.filter(function (l) { return score >= l[0]; })[0][1]) rank = 4;
    function fit(c) {
      var f = 1.3 * fondness(t, c.place) + (t.photo && t.photo.place === c.place ? 0.45 : 0) + Math.random() * 0.25;
      if (c.mood === t.mood) f += 0.9;
      if (c.mood === 'bold' && pace < 5) f += 0.2;
      if (c.mood === 'careful' && pace > 9) f += 0.2;
      if (c.mood === 'dreamer' && t.fooled) f += 0.3;
      if (c.mood === 'social' && t.longest > 4) f += 0.15;
      return f;
    }
    return cast.filter(function (c) { return c.rank === rank && (gender === 'any' || c.g === gender); }).map(function (c) { return [fit(c), c]; }).sort(function (a, b) { return b[0] - a[0]; })[0][1];
  }

  /* What the player and the character really have in common, or ''. */
  function inCommon(c, t) {
    var top = Math.max.apply(null, PLACES.map(function (p) { return fondness(t, p); }));
    var likes = t.photo && t.photo.place === c.place || t.right && fondness(t, c.place) === top;
    return [c.mood === t.mood && TRAITS[c.mood], likes && TRAITS[c.place]].filter(Boolean).join(' ו');
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ROUTE: ROUTE, GRADED: GRADED, draw: draw, newTally: newTally, tell: tell, mark: mark, total: total, stage: stage, pickCharacter: pickCharacter, inCommon: inCommon };
    return;
  }

  // ---- page ----

  var root = document.getElementById('game');
  if (!root) return;
  var data = JSON.parse(document.getElementById('game-data').textContent);
  var base = root.dataset.base, screen = document.getElementById('g-screen');
  var ui = {}, doll, stop, at, tally, log, prize, player, clock = null, shot = null, logo;
  var items = {};
  data.items.forEach(function (i) { items[i.id] = i; i.slot = GameDoll.SLOTS[i.id]; });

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
    halt();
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
  function halt() { clock = null; }

  function fitNavbar() {
    var nav = document.querySelector('.navbar');
    if (nav) document.documentElement.style.setProperty('--nav', nav.offsetHeight + 'px');
  }

  function intro() {
    halt();
    root.className = 'g';
    var row = el('div', 'g-pick');
    [['m', 'בן', 'ac'], ['f', 'בת', 'bd']].forEach(function (f) {
      var face = shuffle(f[2].split(''))[0], b = button('g-face', undefined, function () { start(face, f[0]); });
      b.append(GameDoll(base, face).el, el('b', '', f[1]));
      row.append(b);
    });
    screen.replaceChildren(el('h1', 'g-title', 'עד כמה אתה חי את ההיסטוריה?'), row, button('g-plain', 'לא משנה לי', function () { start(shuffle(['a', 'b', 'c', 'd'])[0], 'any'); }));
  }

  /* who: m, f, or any. It decides who the player can turn out to be. */
  function start(face, who) {
    player = who;
    doll = GameDoll(base, face);
    tally = newTally();
    at = 0; log = []; shot = null; prize = null;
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
    ui.tag = el('p', 'g-tag');
    ui.found = el('p', 'g-found');
    ui.found.setAttribute('role', 'status');
    ui.next = button('g-btn g-next', 'הלאה', next);
    screen.replaceChildren(
      el('div', 'g-top', undefined, el('div', 'g-bar', undefined, ui.bar), ui.score, ui.found),
      el('div', 'g-stage', undefined, doll.el, ui.streak),
      ui.sheet = el('div', 'g-sheet', undefined, ui.tag, el('div', 'g-fuse', undefined, ui.fuse), ui.q, ui.opts, el('div', 'g-foot', undefined, ui.next, ui.source)));
    track('game_start', { player: player });
    window.scrollTo(0, 0);
    ask();
  }

  function ask() {
    stop = draw(data.questions, items, tally, at, seen(), collection());
    var q = stop.q, personal = !stop.subject;
    ui.bar.style.transform = 'scaleX(' + at / ROUTE.length + ')';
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
    ui.found.textContent = '';
    ui.tag.textContent = personal ? 'שאלת אישיות, בלי ניקוד' : stop.tier ? 'שאלה על פריט ' + GameDoll.TIERS[stop.tier] : '';
    if (stop.tier) ui.sheet.dataset.tier = stop.tier; else delete ui.sheet.dataset.tier;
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
      ui.score.textContent = total(tally);
      ui.streak.textContent = tally.streak > 2 ? 'רצף ' + tally.streak : '';
      if (tally.streak > 2) pop(ui.streak);
      var found = right && items[q.item];
      if (right) pop(ui.score);
      if (found && found.tier) {
        // A special find stops everything for a moment.
        doll.hop();
        return run(0.9, function () {}, function () { announce(found, function () { take(found); run(1.5, function () {}, next); }); });
      }
      if (!right) doll.no();
      else if (found) { take(found); ui.found.textContent = 'מצאת: ' + found.name; pop(ui.found); }
      else doll.hop();
      var url = sourceOf(q);
      if (url) {
        var a = anchor('g-link', 'לידיעה', url, true);
        a.addEventListener('click', function () { pause(); track('game_source'); });
        ui.source.append(a);
      }
      ui.next.disabled = false;
      ui.next.classList.add('is-on');
      ui.next.style.setProperty('--left', 1);
      run(found ? 2.8 : right ? 2 : 3.2, function (left) { ui.next.style.setProperty('--left', left); }, next);
    }
  }

  function mine(stop, choice, picked) {
    tell(tally, stop, choice);
    [].forEach.call(ui.opts.children, function (b) { b.disabled = true; b.classList.add(b === picked ? 'is-mine' : 'is-off'); });
    run(stop.q.photos ? 1.1 : 0.8, function () {}, next);
  }

  function pause() { halt(); ui.next.style.setProperty('--left', 0); }

  function pop(node) { node.classList.remove('is-pop'); void node.offsetWidth; node.classList.add('is-pop'); }

  // ---- finds ----

  function take(item) {
    if (item.tier) prize = item;
    collection(item.id);
    doll.give(item.id, stop.slot);
    track('game_find', { item: item.id, tier: item.tier });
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
    function close() { halt(); box.remove(); done(); }
  }

  function next() {
    halt();
    at++;
    if (at < ROUTE.length) ask(); else finish();
  }

  // ---- the end ----

  /* The same poster as picture() below, so a screenshot is as good as the download. */
  function was(c) { return c.ghost ? 'ב-1926 הייתי הרוח של' : 'ב-1926 הייתי'; }

  function poster(c, score) {
    ui.count = el('b', '', '0');
    logo = el('img');
    logo.src = base + 'assets/images/branding/favicon-192.png';
    logo.alt = '';
    var card = el('article', 'card', undefined,
      el('p', 'card-score', undefined, ui.count, el('small', '', 'נקודות')), el('div', 'card-site', undefined, logo, el('span', '', 'חדשות', el('br'), 'מלפני מאה')),
      el('div', 'card-doll', undefined, doll.el),
      el('div', 'card-foot', undefined, el('small', '', was(c)), el('h1', '', c.name), el('span', '', 'milifney100.com/game')));
    GameDoll.fit(card.querySelector('h1'));
    card.dataset.place = c.place;
    card.dataset.rank = c.rank;
    if (score > 999) card.querySelector('.card-score').dataset.full = '';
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
    var c = pickCharacter(data.characters, tally, player), score = total(tally), card = poster(c, score);
    root.className = 'g is-end';
    screen.replaceChildren(card);
    window.scrollTo(0, 0);
    track('game_complete', { character: c.id, score: score, right: tally.right, photo: tally.photo.id });
    doll.reveal(c).then(function () {
      card.classList.add('is-in');
      countUp(ui.count, score);
      var share = button('g-btn', 'שיתוף', function () { send(c, score, share); });
      var save = button('g-plain', 'הורדה', function () { download(c); });
      var marks = el('dl', 'g-marks');
      SUBJECTS.forEach(function (s) {
        var m = tally.marks[s[0]] || [0, 0], n = m[0], dots = el('dd');
        dots.setAttribute('aria-label', n + ' מתוך ' + m[1]);
        for (var i = 0; i < m[1]; i++) dots.append(el('i', i < n ? 'is-full' : ''));
        marks.append(el('div', '', undefined, el('dt', '', s[1]), dots));
      });
      screen.append(el('div', 'g-acts', undefined, share, save), who(c), marks, button('g-link', 'עוד סיבוב', intro), album(), sources(), follow());
      var h = card.querySelector('h1');
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
      picture(c, score).then(function (f) { shot = f; });
    });
  }

  /* Who this was, why them, and the story about them. */
  function who(c) {
    var common = inCommon(c, tally), box = el('section', 'g-who', undefined, c.rank === 4 && el('strong', '', 'דמות אגדית! נדיר מאוד לקבל אותה.'), el('p', '', c.line)), url = data.links[c.post];
    if (common) box.append(el('p', 'g-common', 'המשותף לכם: ' + common + '.'));
    if (url) {
      var a = anchor('g-link', 'לידיעה על ' + c.name, url, true);
      a.addEventListener('click', function () { track('game_source', { character: c.id }); });
      box.append(a);
    }
    return box;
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
    return el('section', 'g-album', undefined, el('h2', '', 'האוסף שלך ' + n + '/' + data.items.length), grid, el('p', '', 'כל פריט מגיע משאלה עליו. רצף נכון מביא את הנדירים.'));
  }

  function sources() {
    var list = el('ul');
    log.forEach(function (l) {
      var url = sourceOf(l.q), text = l.q.quote || l.q.text;
      if (url) list.append(el('li', l.right ? 'is-right' : 'is-wrong', undefined, anchor('', text, url, true)));
    });
    list.append(el('li', 'is-photo', undefined, anchor('', 'התמונה שאהבת: ' + tally.photo.alt, data.links[tally.photo.post], true)));
    var d = el('details', 'g-sources', undefined, el('summary', '', 'הידיעות מהסיבוב'), list);
    d.open = true;
    return d;
  }

  /* Reuses the navbar's own social links and newsletter window. */
  function follow() {
    var icons = el('div', 'g-icons');
    var words = { m: ['רוצה', 'מעודכן', 'מוזמן'], f: ['רוצה', 'מעודכנת', 'מוזמנת'], any: ['רוצים', 'מעודכנים', 'מוזמנים'] }[player];
    [].forEach.call(document.querySelectorAll('.navbar-social-links a'), function (a) {
      var copy = a.cloneNode(true);
      copy.className = '';
      copy.addEventListener('click', function () { track('game_follow', { where: copy.getAttribute('aria-label') }); });
      icons.append(copy);
    });
    var mail = button('g-plain', 'ניוזלטר', function () { track('game_follow', { where: 'newsletter' }); document.getElementById('btn-newsletter').click(); });
    var give = anchor('g-plain', 'תמיכה במיזם', base + 'support/');
    give.addEventListener('click', function () { track('game_follow', { where: 'support' }); });
    return el('section', 'g-follow', undefined, el('h2', '', words[0] + ' להישאר ' + words[1] + ' בכל מה שקורה ב-1927?'), el('p', '', words[2] + ' לעקוב אחרינו:'), icons, el('div', 'g-pair', undefined, mail, give));
  }

  // ---- sharing: a clean picture and a link ----

  // Where the stars behind a legendary character are, in percents. The same ones are in game.css.
  var STARS = [[8, 27], [5, 60], [18, 19], [50, 5], [42, 6], [66, 9], [82, 19], [94, 30], [95, 62], [4, 42], [96, 46]];

  /* Every measure here is the CSS one (.card in game.css) times 10.8. */
  function picture(c, score) {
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
        for (var k = 0; k < 24; k++) { var a = (k * 15 - 90) * Math.PI / 180; x.beginPath(); x.moveTo(540, 575); x.arc(540, 575, 1300, a, a + Math.PI / 24); x.fill(); }
      }
      x.fillStyle = get('--c-sun'); x.beginPath(); x.arc(540, 575, 400, 0, 7); x.fill();
      if (c.rank === 4 && !prize) {
        x.fillStyle = get('--c-on');
        STARS.forEach(function (s) { x.beginPath(); x.arc(s[0] * 10.8, s[1] * 13.5, 5, 0, 7); x.fill(); });
      }
      if (c.rank > 2) {
        x.strokeStyle = get('--c-brass'); x.lineWidth = 14; x.beginPath(); x.arc(540, 575, 422, 0, 7); x.stroke();
        x.lineWidth = 4; x.beginPath(); x.arc(540, 575, 444, 0, 7); x.stroke();
      }
      x.fillStyle = get('--c-floor'); x.fillRect(0, FLOOR, W, H - FLOOR);
      x.fillStyle = 'rgba(58,38,24,.18)'; x.beginPath(); x.ellipse(558, 1012, GameDoll.SEATED[c.outfit] ? 266 : 171, 17, 0, 0, 7); x.fill();
      doll.stack().forEach(function (im) {
        x.save();
        if (im.mirrored) { x.translate(W, 0); x.scale(-1, 1); }
        x.drawImage(im, 65, 132, 950, 950);
        x.restore();
      });
      x.direction = 'rtl';
      write(String(score), score > 999 ? 128 : 150, 900, get('--c-on'), 60, 168, 'left');
      write('נקודות', 40, 700, get('--c-on'), 64, 220, 'left');
      if (logo.naturalWidth) x.drawImage(logo, 924, 36, 96, 96);
      write('חדשות', 38, 700, get('--c-on'), 906, 78, 'right');
      write('מלפני מאה', 38, 700, get('--c-on'), 906, 118, 'right');
      write(was(c), 42, 700, get('--c-soft'), W / 2, prize ? 1088 : 1104, 'center');
      write(c.name, prize ? 108 : 124, 900, get('--c-ink'), W / 2, prize ? 1182 : 1216, 'center', 980);
      if (prize) write('עם ' + prize.name, 54, 900, get('--c-find'), W / 2, 1250, 'center', 980);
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

  function send(c, score, b) {
    var msg = { text: (c.ghost || player === 'any' ? '' : 'אם הייתי ' + (player === 'f' ? 'חיה' : 'חי') + ' ') + was(c) + ' ' + c.name + ', מה אתם הייתם?\nmilifney100.com/game' };
    track('game_share', { character: c.id, score: score });
    function copy() {
      navigator.clipboard.writeText(msg.text).then(function () { b.textContent = 'הועתק'; }, function () { window.prompt('', msg.text); });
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
