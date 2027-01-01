/* /game/: thirteen history questions against the clock, then two about you, and one doll
   that turns into a real person of 1926. */
(function () {
  'use strict';

  // The kinds of question, in order: first everything that is graded, then, after a pause, the ones about the player.
  // The round opens with kinds that can be worked out, and not with "1926 or 2026?".
  // The place also decides the level (STEPS), so a kind is put where it has enough good questions of that level.
  var ROUTE = ['home', 'open', 'claims', 'world', 'mix', 'home', 'years', 'world', 'home', 'claims', 'world', 'home', 'why', 'you', 'you2'];
  var PERSONAL = { you: 1, you2: 1 };
  // The two about the player: two questions, or one of them and the picture (always last). Drawn for every round.
  var ABOUT = [['mood', 'drive'], ['drive', 'mood'], ['mood', 'photos'], ['drive', 'photos']];
  var GRADED = ROUTE.filter(function (k) { return !PERSONAL[k]; }).length;
  // The topics of the facts in each kind. 'why' has these on top of its own questions.
  var TOPICS = { world: ['world'], home: ['yishuv', 'city'], spirit: ['spirit'], open: ['spirit', 'world'], why: ['spirit'] };
  var SUBJECTS = [['land', 'ארץ ישראל'], ['culture', 'תרבות ורוח'], ['world', 'העולם'], ['sense', 'חוש היסטורי']];
  var PLACES = ['land', 'city', 'world', 'spirit'], MOODS = ['bold', 'social', 'careful', 'dreamer'], DRIVES = ['lead', 'build', 'create', 'know'];

  // A round gets harder as it goes: the first questions are easy, from STEPS they are medium, and then hard.
  // Two misses in a row bring one easier question, and a right answer brings the player back up: a hand when it is
  // needed, and not an easy round. An easier question is also worth less (WORTH), so the help has its price.
  var STEPS = [2, 6];
  // Score: a right answer earns 80% of what the stage is worth, up to 12% more for speed and up to
  // 8% more for a streak. Harder stages are worth more, so an easy round can't score like a hard one:
  // even all of its answers, at once, are less than half of the points.
  // A perfect, instant round (2 easy, 4 medium, 7 hard) is exactly 1,000.
  var WORTH = { 1: 40, 2: 75, 3: 110 }, LIMIT = 25, GRACE = 5, FULL_STREAK = 4;
  // The score alone decides how great the character is: under the first number the first group, from the second the third.
  var RANKS = [350, 700];
  // On top of that, by surprise, a legendary one. It can happen to anyone, and the chance grows with the score all the way.
  function legendary(score) { return 0.01 + 0.24 * Math.pow(score / 1000, 3); }

  // Chance that the next question is about something the doll can wear, as long as it has room for more.
  var ITEMS = 0.85;
  // How often a question of somebody's first round comes from the best ones ("top" in the questions file).
  // Most people play once, so that round has to be the best of the year.
  var BEST = 0.85;
  // How often a question that can be about anything prefers a local story.
  var LOCAL = 0.65;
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

  function stage(t) {
    var level = t.asked < STEPS[0] ? 1 : t.asked < STEPS[1] ? 2 : 3;
    return Math.max(1, level - t.ease);
  }

  /* A short, stable name for a question, for the statistics (FNV-1a). */
  function keyOf(text) {
    var h = 0x811c9dc5;
    for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
    return ('0000000' + h.toString(16)).slice(-8);
  }

  /* What the admins removed ("off": true) stays in the files, but not in the game. Without the quotes, YAML reads
     the key off as the value false. */
  function active(list) { return list.filter(function (x) { return !x.off && !x['false']; }); }

  function points(level, seconds, streak) {
    var speed = Math.max(0, Math.min(1, (LIMIT - seconds) / (LIMIT - GRACE)));
    return WORTH[level] * (0.8 + 0.12 * speed + 0.08 * Math.min(streak, FULL_STREAK) / FULL_STREAK);
  }

  var MAX = (function () {
    var sum = 0;
    for (var n = 1; n <= GRADED; n++) sum += points(stage({ asked: n - 1, ease: 0 }), 0, n);
    return sum;
  })();

  function newTally() {
    var t = { raw: 0, right: 0, asked: 0, streak: 0, longest: 0, misses: 0, ease: 0, seconds: 0, fooled: 0, best: 0, used: {}, found: {}, worn: {}, met: {}, marks: {}, places: {}, mood: '', drive: '', photo: null, about: ABOUT[Math.floor(Math.random() * ABOUT.length)] };
    PLACES.forEach(function (p) { t.places[p] = [0, 0]; });
    return t;
  }

  function placeOf(kind, q) {
    if (q.topic) return q.topic === 'yishuv' ? 'land' : q.topic;
    return 'spirit'; // the old words
  }
  function subjectOf(kind, q) {
    if (kind === 'claims' || kind === 'years') return 'sense';
    return !q.topic ? 'culture' : { world: 'world', spirit: 'culture' }[q.topic] || 'land';
  }

  /* How much this player knows about each place. With few questions about it, their general level counts. */
  function fondness(t, place) {
    var level = (t.right + 1) / (t.asked + 2);
    return (t.places[place][0] + 2 * level) / (t.places[place][1] + 2);
  }

  /* Shuffled, with what this visitor has seen the least first. */
  function least(list, seen, key) {
    return shuffle(list).sort(function (a, b) { return (seen[a[key]] || 0) - (seen[b[key]] || 0); });
  }

  /* "Which picture do you like?": one of two, from the places this player knows best. */
  function makeGallery(photos, t, seen) {
    var look = Math.random() < 0.5 ? 'color' : 'bw';
    var two = PLACES.map(function (p) { return [p, fondness(t, p) + Math.random() * 0.35]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 2);
    return {
      text: 'איזו תמונה מוצאת חן בעיניכם?',
      photos: two.map(function (p) {
        return least(photos.filter(function (x) { return x.place === p[0] && x.look === look; }), seen, 'id')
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
  function room(t, item) {
    if (item.slot !== 'floor') return t.worn[item.slot] ? '' : item.slot;
    return !t.worn.right ? 'right' : t.asked >= GRADED - 3 && !t.best && !t.worn.side ? 'side' : '';
  }

  /* The next question. No story and no item twice in a round. Between rounds, a question comes back only after
     this visitor has seen all the others of its kind: that matters even more than the exact level.
     items: id -> {tier, slot}. seen: question -> times asked. have: items already in the collection.
     newcomer: has not finished a round yet (see BEST). */
  function draw(bank, items, t, at, seen, have, newcomer) {
    var kind = PERSONAL[ROUTE[at]] ? t.about[at - GRADED] : ROUTE[at], level = stage(t), q, tier = 0;
    seen = seen || {}; have = have || {};
    if (kind === 'photos') return { kind: kind, q: makeGallery(bank.photos, t, seen) };
    if (PERSONAL[ROUTE[at]]) return { kind: kind, q: least(bank[kind], seen, 'text')[0] };

    function times(x) { return seen[x.text] || 0; }
    function fresh(x) { return !t.used[x.text] && !t.used[x.post] && (!x.item || !t.found[x.item] && room(t, items[x.item])); }
    function about(x, tier) { return x.item && items[x.item].tier === tier && x.level === level; }
    function far(x) { return Math.abs(x.level - level); }
    function first(list, extra) {
      return shuffle(list).sort(function (a, b) { return times(a) - times(b) || extra(a) - extra(b) || far(a) - far(b); })[0];
    }
    /* The ones asked the fewest times. */
    function unseen(list) {
      var min = Math.min.apply(null, list.map(times));
      return list.filter(function (x) { return times(x) === min; });
    }
    var newItems = Math.random() < 0.7, known = function (x) { return newItems && have[x.item] ? 1 : 0; };
    // A question about a special item may come back early, as a second chance, until its item is found.
    if (t.asked > 1 && (tier = luck(t))) {
      q = first(bank.facts.filter(function (x) { return x.item && items[x.item].tier === tier && x.level <= level && fresh(x) && !(times(x) && have[x.item]); }), known);
      if (!q) tier = 0; else kind = q.topic;
    }
    if (!q) {
      if (kind === 'mix') kind = Math.random() < bank.words.length / (bank.words.length + bank.quotes.length) ? 'words' : 'quotes';
      var pool = (bank[kind] || []).concat(TOPICS[kind] ? bank.facts.filter(function (x) { return TOPICS[kind].indexOf(x.topic) !== -1; }) : []);
      pool = unseen(pool.filter(function (x) { return fresh(x) && (!x.item || !items[x.item].tier); }));
      var best = newcomer && Math.random() < BEST ? pool.filter(function (x) { return x.top && x.level === level; }) : [];
      if (best.length < 3) best = []; // or everyone gets the same ones
      if (best.length) pool = best;
      // With only a few questions about items to choose from, ask them less, or everyone gets the same ones.
      var things = pool.filter(function (x) { return about(x, 0); });
      if (Math.random() < ITEMS * Math.min(1, things.length / 5)) q = first(things, known);
      // The game leans to local stories, also in the kinds that mix everything together.
      var local = Math.random() < LOCAL, abroad = function (x) { return local && !best.length && x.topic === 'world' ? 1 : 0; };
      if (!q) q = shuffle(pool).sort(function (a, b) { return far(a) - far(b) || abroad(a) - abroad(b); })[0];
    }
    t.used[q.text] = true;
    if (q.post) t.used[q.post] = true;
    return { kind: kind, q: q, level: level, tier: tier, slot: q.item && room(t, items[q.item]), subject: subjectOf(kind, q), place: placeOf(kind, q) };
  }

  function tell(t, stop, choice) {
    if (stop.kind === 'mood') t.mood = MOODS[choice];
    else if (stop.kind === 'drive') t.drive = DRIVES[choice];
    else t.photo = stop.q.photos[choice];
  }

  function mark(t, stop, right, seconds) {
    var m = t.marks[stop.subject] = t.marks[stop.subject] || [0, 0];
    m[1]++; t.places[stop.place][1]++;
    t.asked++; t.seconds += seconds;
    t.streak = right ? t.streak + 1 : 0;
    t.longest = Math.max(t.longest, t.streak);
    if (stop.kind === 'claims' && !stop.q.real && !right) t.fooled++;
    // misses: in a row. ease: how many levels easier the next question is.
    t.misses = right ? 0 : t.misses + 1;
    if (right) t.ease = Math.max(0, t.ease - 1);
    else if (t.misses === 2) { t.ease = Math.min(2, t.ease + 1); t.misses = 0; }
    if (!right) return;
    m[0]++; t.places[stop.place][0]++;
    t.right++;
    t.raw += points(stop.level, seconds, t.streak);
    if (stop.q.item) { t.found[stop.q.item] = true; t.worn[stop.slot] = stop.q.item; }
    (stop.q.about || []).forEach(function (id) { t.met[id] = true; });
    t.best = Math.max(t.best, stop.tier);
  }

  function total(t) { return Math.round(1000 * t.raw / MAX); }

  /* The score decides the group exactly (RANKS), except for the surprise of a legendary one. Which one of the group:
     first of all the two personal questions, then what the player knows and the picture, right answers about that very person, and how they played.
     gender: of the doll the player chose, and always of the character too.
     had: character -> times this visitor was that person. Nobody comes back before all the others of the group had a turn. */
  // (enough chance, so that one popular answer does not make everybody the same person)
  function pickCharacter(cast, t, gender, had) {
    var score = total(t), rank = score < RANKS[0] ? 1 : score < RANKS[1] ? 2 : 3, pace = t.seconds / t.asked;
    var places = PLACES.slice().sort(function (a, b) { return fondness(t, b) - fondness(t, a); });
    var style = pace < 5 ? 'bold' : pace > 10 ? 'careful' : t.fooled > 1 ? 'dreamer' : t.longest > 4 ? 'social' : '';
    function fit(c) {
      return (c.mood === t.mood ? 1 : 0) + (c.drive === t.drive ? 1 : 0) + 0.2 * (3 - places.indexOf(c.place)) +
        (t.photo && t.photo.place === c.place ? 0.4 : 0) + (t.met[c.id] ? 0.5 : 0) +
        (c.mood === style ? 0.2 : 0) + Math.random() * 1.1 - 100 * (had && had[c.id] || 0);
    }
    var mine = cast.filter(function (c) { return c.g === gender; });
    function group(rank) { return mine.filter(function (c) { return c.rank === rank; }); }
    var open = group(rank);
    if (Math.random() < legendary(score)) {
      // Whoever has already met all of the legendary gets somebody of their own group instead of the same one again.
      var rare = group(4).filter(function (c) { return !had || !had[c.id]; });
      if (rare.length) open = rare;
    }
    return open.map(function (c) { return [fit(c), c]; }).sort(function (a, b) { return b[0] - a[0]; })[0][1];
  }

  /* What this round has to compare: the same measures as resultsOf() in newsletter-worker/src/game.js. */
  function summary(t) {
    var s = { streak: t.longest, finds: Object.keys(t.found).length };
    SUBJECTS.forEach(function (x) { if (t.marks[x[0]]) s[x[0]] = t.marks[x[0]]; });
    return s;
  }

  // Below this many rounds to compare with, a share of "the players" means nothing yet.
  var ENOUGH = 50;
  /* How much each comparison is worth saying, in percents added to its share: being better than 76% of all the players
     beats being better than 80% of them in one subject, but not 90%. Speed and items say less about the player
     (one can be fast and wrong, and items are partly luck), so they win only when they are far ahead. */
  var PRAISE = { score: 10, subject: 4, streak: 0, speed: -8, finds: -8 };

  /* The one best thing to say about a round (by the share, and what it is worth: see PRAISE). There always is one, and it is true.
     others: how everybody did (from the Worker), or null. gender: of the doll, for the Hebrew. */
  function compliment(t, others, gender) {
    var f = gender === 'f', you = f ? 'את' : 'אתה', better = f ? 'טובה' : 'טוב', found = [], s = summary(t);
    /* How many of the others did worse, in percents. lower: smaller is better (time). */
    function beat(name, mine, lower) {
      var h = others && others[name], all = 0, worse = 0;
      Object.keys(h || {}).forEach(function (k) { all += h[k]; if (lower ? +k > mine : +k < mine) worse += h[k]; });
      return all < ENOUGH ? 0 : Math.min(99, Math.floor(100 * worse / all));
    }
    function say(share, text, worth) { if (share >= 50) found.push({ value: share + worth, text: text.replace('%', share + '%') }); }
    // After a great round only the whole of it matters: one subject, or speed, would make it smaller.
    var all = beat('score', Math.floor(total(t) / 10)), great = total(t) >= RANKS[1] || all >= 85;
    var count = t.right === t.asked ? t.asked + ' מתוך ' + t.asked + '. סיבוב מושלם!' : t.right + ' תשובות נכונות מתוך ' + t.asked + '!';
    if (great) return all >= 50 ? you + ' ' + better + ' מ-' + all + '% מהשחקנים!' : count;
    SUBJECTS.forEach(function (x) {
      var m = s[x[0]];
      if (m && m[1] > 1) say(beat(x[0], Math.round(100 * m[0] / m[1])), you + ' ' + better + ' מ-% מהשחקנים בקטגוריית ' + x[1] + '!', PRAISE.subject);
    });
    say(all, you + ' ' + better + ' מ-% מהשחקנים!', PRAISE.score);
    say(beat('speed', Math.round(10 * t.seconds / t.asked), true), 'ענית מהר יותר מ-% מהשחקנים!', PRAISE.speed);
    if (s.streak > 1) say(beat('streak', s.streak), 'רצף של ' + s.streak + ' תשובות נכונות: ארוך יותר משל % מהשחקנים!', PRAISE.streak);
    if (s.finds > 1) say(beat('finds', s.finds), 'מצאת ' + s.finds + ' חפצים בסיבוב אחד, יותר מ-% מהשחקנים!', PRAISE.finds);
    found.sort(function (a, b) { return b.value - a.value; });
    // Nothing to compare yet, or nothing that stands out: what was good in the round itself.
    if (t.right >= t.asked - 2) found.push({ text: count });
    var best = SUBJECTS.map(function (x) { return [x[1], s[x[0]]]; }).filter(function (x) { return x[1]; })
      .sort(function (a, b) { return b[1][0] / b[1][1] - a[1][0] / a[1][1] || b[1][1] - a[1][1]; })[0];
    if (best && best[1][0] === best[1][1] && best[1][1] > 1) found.push({ text: best[0] + ': ' + best[1][0] + ' מתוך ' + best[1][1] + '. מושלם!' });
    if (s.streak > 2) found.push({ text: 'רצף של ' + s.streak + ' תשובות נכונות!' });
    if (best && best[1][0] && best[1][0] < best[1][1]) found.push({ text: 'הכי ' + (f ? 'חזקה' : 'חזק') + ' בקטגוריית ' + best[0] + ': ' + best[1][0] + ' מתוך ' + best[1][1] + '.' });
    if (s.finds) found.push({ text: s.finds > 1 ? 'מצאת ' + s.finds + ' חפצים מ-1926.' : 'מצאת חפץ מ-1926.' });
    found.push({ text: 'גילית ' + t.asked + ' סיפורים אמיתיים מ-1926.' });
    return found[0].text;
  }

  var RULES = { compliment: compliment, legendary: legendary, summary: summary, ROUTE: ROUTE, GRADED: GRADED, RANKS: RANKS, LIMIT: LIMIT, draw: draw, newTally: newTally, tell: tell, mark: mark, total: total, stage: stage, pickCharacter: pickCharacter, keyOf: keyOf, active: active };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = RULES;
    return;
  }
  window.GameRules = RULES; // for the admin panel

  // ---- page ----

  var root = document.getElementById('game');
  if (!root) return;
  var data = JSON.parse(document.getElementById('game-data').textContent);
  Object.keys(data.questions).forEach(function (k) { data.questions[k] = active(data.questions[k]); });
  data.characters = active(data.characters);
  var base = root.dataset.base, screen = document.getElementById('g-screen');
  var ui = {}, doll, stop, at, tally, log, prize, newcomer, clock = null, shot = null, making = null, logo, waiting = false, busy = false, stories = null, visit = null, plans = {}, fate = null;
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
  /* What this visitor did in earlier rounds: name -> times. add: count one more. */
  function memory(name, add) {
    var m = {};
    try {
      m = JSON.parse(localStorage.getItem(name)) || {};
      if (add) { m[add] = (m[add] || 0) + 1; localStorage.setItem(name, JSON.stringify(m)); }
    } catch (e) { /* private mode */ }
    return m;
  }
  function seen(add) { return memory('game-seen', add); }
  function collection(add) { return memory('game-items', add); }
  function within(ms, promise) { return Promise.race([promise, new Promise(function (done) { setTimeout(done, ms); })]); }

  /* A picture that is loaded before it is shown, so that it appears together with its text: { im, ready }. */
  var pictures = {};
  function loaded(src) {
    var p = pictures[src];
    if (p && !(p.im.complete && !p.im.naturalWidth)) return p;
    p = pictures[src] = { im: el('img') };
    p.im.alt = '';
    p.im.src = src;
    p.ready = p.im.decode ? p.im.decode().catch(function () {}) : Promise.resolve();
    return p;
  }
  /* The texts of the stories, for the box behind "more details". */
  function allStories() {
    if (!stories) stories = fetch(root.dataset.stories).then(function (res) { return res.ok ? res.json() : Promise.reject(); }).catch(function () { stories = null; return {}; });
    return stories;
  }
  /* Is this picture only a cutting from the paper, and not a photograph? Then it is ugly, and says what the text
     already says. Print is light and colourless, without the smooth grey areas that every photograph has. */
  function isCutting(im) {
    var k = 160 / Math.max(im.naturalWidth, im.naturalHeight), w = Math.max(3, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
    var cv = el('canvas'), x = cv.getContext('2d'), grey = [], light = 0, dark = 0, color = 0, smooth = 0;
    cv.width = w; cv.height = h;
    x.imageSmoothingQuality = 'high';
    x.drawImage(im, 0, 0, w, h);
    var p = x.getImageData(0, 0, w, h).data;
    for (var i = 0; i < p.length; i += 4) {
      var g = (p[i] + p[i + 1] + p[i + 2]) / 3, n = grey.push(g) - 1;
      if (g > 175) light++; else if (g < 60) dark++;
      color += Math.max(p[i], p[i + 1], p[i + 2]) - Math.min(p[i], p[i + 1], p[i + 2]);
      if (n % w > 1 && grey[n - 1] < 165 && Math.abs(g - grey[n - 1]) < 14 && Math.abs(grey[n - 1] - grey[n - 2]) < 14) smooth++;
    }
    var all = grey.length;
    return light / all > 0.66 && dark / all < 0.16 && color / all < 14 && smooth / all < 0.075;
  }
  /* The story behind a question, with its picture already loaded: { d, t, x, i }, or null. */
  function storyOf(q) {
    return allStories().then(function (all) {
      var s = !q.source && all[q.post];
      if (!s || !s.i) return s || null;
      return loaded(s.i).ready.then(function () {
        try { if (!s.p && isCutting(loaded(s.i).im)) s.i = ''; } catch (e) { /* not loaded: shown as it is */ }
        return s;
      });
    });
  }
  function photo(p) { return base + 'assets/game/photos/' + p.id + '.webp'; }
  function sourceOf(q) { return q.source || data.links[q.post]; }

  /* Anonymous statistics for the admin panel: how the round went, with no name, address or identifier of the
     player. One record per round, sent once: when it ends, or when the player leaves in the middle. */
  function report(extra) {
    if (!visit || location.hostname !== new URL(root.dataset.site).hostname) return;
    Object.keys(extra || {}).forEach(function (k) { visit[k] = extra[k]; });
    try {
      // A plain string body: no CORS preflight, and it survives leaving the page.
      // For a finished round the answer is how everybody did (see compliment).
      return fetch(root.dataset.log, { method: 'POST', keepalive: true, body: JSON.stringify(visit) })
        .then(function (res) { return res.status === 200 ? res.json() : null; }).catch(function () { return null; });
    } catch (e) { /* never in the way of the game */ }
  }
  function newVisit() {
    var from = '';
    try { from = document.referrer && new URL(document.referrer).hostname; } catch (e) { /* no referrer */ }
    return {
      id: crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) { return (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16); }),
      nth: memory('game-rounds', 'n').n || 1, gender: doll.gender, mobile: matchMedia('(max-width: 640px)').matches, from: from, answers: []
    };
  }

  /* The clock of the question. It stops while the tab is hidden. */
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

  /* The height that the card is measured by. Phones change the height of the screen in the middle of scrolling, when
     the address bar comes and goes, and the card must not change with it: only when the phone is turned. */
  var wide = 0;
  function measure() {
    fitNavbar();
    if (wide === window.innerWidth) return;
    wide = window.innerWidth;
    document.documentElement.style.setProperty('--tall', window.innerHeight + 'px');
  }

  /* '' the opening, 'is-play', 'is-end'. The questions, and on a phone also the opening, are exactly the screen and do not scroll. */
  function scene(name) {
    root.className = 'g ' + (name || 'is-intro');
    document.documentElement.classList.toggle('g-lock', name === 'is-play');
    document.documentElement.classList.toggle('g-still', !name); // only on a phone: see game.css
    wide = 0;
    measure();
    window.scrollTo(0, 0);
  }

  function intro() {
    halt();
    scene('');
    var row = el('div', 'g-pick is-loading'), dolls = [];
    [['a', 'דמות עם תלתלים שחורים'], ['b', 'דמות עם צמות כתומות'], ['c', 'דמות עם שיער חום'], ['d', 'דמות עם שיער שחור חלק']].forEach(function (f) {
      var b = button('g-face', undefined, function () { start(f[0]); });
      b.setAttribute('aria-label', f[1]);
      var d = GameDoll(base, f[0]);
      dolls.push(d.ready);
      b.append(d.el);
      row.append(b);
    });
    screen.replaceChildren(
      el('h1', 'g-title', 'עד כמה אתם חיים את ההיסטוריה?'),
      el('p', 'g-how', GRADED + ' שאלות היסטוריות, ותגלו מי הייתם ב-1926'),
      el('h2', 'g-choose', 'בחרו דמות'), row);
    within(6000, Promise.all(dolls)).then(function () { row.classList.remove('is-loading'); });
  }

  function start(face) {
    doll = GameDoll(base, face);
    tally = newTally();
    newcomer = !Object.keys(memory('game-cast')).length;
    at = 0; log = []; shot = null; prize = null; waiting = false; busy = false; making = null; plans = {}; fate = null;
    visit = newVisit();
    scene('is-play');
    loaded(base + 'assets/images/branding/favicon-192.png'); // of the card at the end

    // The frame is built once and only its contents change, so nothing on the screen moves.
    ui.at = el('p', 'g-count');
    ui.steps = el('div', 'g-steps');
    ui.steps.setAttribute('role', 'progressbar');
    ui.steps.setAttribute('aria-label', 'ההתקדמות בשאלון');
    ui.steps.setAttribute('aria-valuemin', 0);
    ui.steps.setAttribute('aria-valuemax', ROUTE.length);
    ROUTE.forEach(function (k, n) { ui.steps.append(el('i', n === GRADED ? 'is-first' : '')); });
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
      el('div', 'g-top', undefined, ui.at, ui.score, ui.steps, ui.found),
      el('div', 'g-stage', undefined, doll.el, ui.streak),
      ui.sheet = el('div', 'g-sheet', undefined, ui.tag, el('div', 'g-fuse', undefined, ui.fuse), ui.q, ui.opts, el('div', 'g-foot', undefined, ui.next, ui.source)));
    track('game_start', { player: doll.gender });
    show();
  }

  /* Question number n, chosen as soon as everything it depends on is known (the answer to the one before it),
     so that its pictures load while the player reads. */
  function plan(n) {
    var p = plans[n];
    if (p) return p;
    p = plans[n] = { stop: draw(data.questions, items, tally, n, seen(), collection(), newcomer) };
    var photos = p.stop.q.photos;
    p.loaded = !photos;
    p.ready = Promise.all((photos || []).map(function (x) { return loaded(photo(x)).ready; })).then(function () { p.loaded = true; });
    return p;
  }

  /* The next question comes up whole: with its pictures, or not yet. */
  function show() {
    var p = plan(at);
    if (p.loaded) return ask(p.stop);
    busy = true;
    ui.next.disabled = true;
    within(5000, p.ready).then(function () { busy = false; ask(p.stop); });
  }

  function ask(planned) {
    stop = planned;
    var q = stop.q, personal = !stop.subject;
    progress(at);
    ui.at.textContent = personal ? 'עליכם ' + (at + 1 - GRADED) + ' מתוך ' + (ROUTE.length - GRADED) : 'שאלה ' + (at + 1) + ' מתוך ' + GRADED;
    if (q.photos) q.photos.forEach(function (p) { seen(p.id); }); else seen(q.text);

    var opts;
    // [text, is it right (or which one, in a personal question), picture, its place in the file]
    if (q.photos) opts = shuffle(q.photos.map(function (p, i) { return ['', i, p]; }));
    else if (personal) opts = shuffle(q.options.map(function (o, i) { return [o, i]; }));
    else if (stop.kind === 'claims') opts = [['אמת', q.real, null, 0], ['בדיה', !q.real, null, 1]];
    else if (stop.kind === 'years') opts = [['1926', q.year === 1926, null, 0], ['2026', q.year === 2026, null, 1]];
    else opts = shuffle(q.answers.map(function (a, i) { return [a, i === 0, null, i]; }));

    ui.q.replaceChildren();
    if (stop.kind === 'claims') ui.q.append(q.text, el('small', '', 'זה באמת פורסם?'));
    else if (stop.kind === 'years') ui.q.append(q.text, el('small', '', 'באיזו שנה?'));
    else if (stop.kind === 'words') ui.q.append('מה זה ״' + q.text + '״?', el('small', '', q.quote));
    else if (stop.kind === 'quotes') ui.q.append(q.text, el('small', '', 'מי אמר?'));
    else ui.q.textContent = q.text;

    var timer = null, done = false;
    ui.opts.classList.toggle('is-two', opts.length === 2);
    ui.opts.replaceChildren.apply(ui.opts, opts.map(function (o) {
      var b = button('g-opt', o[0], function () { if (personal) mine(o[1], this); else if (!done) { done = true; answered(o[1], this, o[3]); } });
      if (o[2]) {
        var im = loaded(photo(o[2])).im;
        im.alt = o[2].alt;
        b.append(im);
      }
      return b;
    }));
    ui.source.replaceChildren();
    ui.next.classList.remove('is-on');
    ui.next.textContent = at < ROUTE.length - 1 ? 'הלאה' : 'מי הייתי?';
    ui.next.disabled = true;
    ui.found.textContent = '';
    ui.tag.textContent = personal ? 'שאלת אישיות, בלי ניקוד' : stop.tier ? 'שאלה על פריט ' + GameDoll.TIERS[stop.tier] : '';
    if (stop.tier) ui.sheet.dataset.tier = stop.tier; else delete ui.sheet.dataset.tier;
    root.classList.remove('is-pause');
    root.classList.toggle('is-you', personal);
    root.classList.toggle('is-gallery', !!q.photos);
    squeeze(ui.q);
    if (!q.photos) [].forEach.call(ui.opts.children, squeeze);
    ui.q.focus({ preventScroll: true });
    if (!personal) {
      // While the player thinks: the story behind the question, and what the doll may get.
      storyOf(q);
      if (q.item) GameDoll.expectItem(base, q.item);
      if (stop.tier) loaded(itemPicture(q.item));
      timer = run(LIMIT, function (left) { ui.fuse.style.transform = 'scaleX(' + left + ')'; }, function () { if (!done) { done = true; answered(false, null, -1); } });
    }

    function answered(right, picked, choice) {
      var secs = timer.spent();
      halt();
      mark(tally, stop, right, secs);
      log.push({ q: q, right: right });
      visit.answers.push([keyOf(q.text), stop.level, right ? 1 : 0, Math.round(secs * 10) / 10, choice]);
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
        return run(0.9, function () {}, function () { announce(found, function () { take(found); proceed(); }); });
      }
      if (!right) doll.no();
      else if (found) { take(found); ui.found.textContent = 'מצאת: ' + found.name; pop(ui.found); }
      else doll.hop();
      proceed();
    }

    /* The next question comes only when the player asks for it. */
    function proceed() {
      if (at + 1 < GRADED) plan(at + 1);
      else if (at + 1 === GRADED) for (var n = GRADED; n < ROUTE.length; n++) plan(n); // nothing about them changes any more
      else if (at + 1 === ROUTE.length) {
        fate = pickCharacter(data.characters, tally, doll.gender, memory('game-cast'));
        GameDoll.expect(base, fate);
      }
      if (!personal) cutting(q, stop.kind === 'claims' && !q.real);
      ui.next.disabled = false;
      ui.next.classList.add('is-on');
      ui.next.focus({ preventScroll: true });
    }

    /* A personal answer can be changed until moving on. */
    function mine(choice, picked) {
      tell(tally, stop, choice);
      [].forEach.call(ui.opts.children, function (b) {
        b.className = 'g-opt ' + (b === picked ? 'is-mine' : 'is-off');
        b.setAttribute('aria-pressed', b === picked);
      });
      proceed();
    }
  }

  /* A long text on a small screen, or on a phone with enlarged letters, shrinks until it is inside its box. */
  function squeeze(box) {
    var words = document.createRange(), size, n = 0;
    box.style.fontSize = '';
    words.selectNodeContents(box);
    size = parseFloat(getComputedStyle(box).fontSize);
    function out() {
      var a = words.getBoundingClientRect(), b = box.getBoundingClientRect();
      return a.top < b.top - 0.5 || a.bottom > b.bottom + 0.5 || a.left < b.left - 0.5 || a.right > b.right + 0.5;
    }
    while (out() && n++ < 9) box.style.fontSize = (size *= 0.95) + 'px';
  }

  function progress(now) {
    [].forEach.call(ui.steps.children, function (i, n) { i.className = (n === GRADED ? 'is-first ' : '') + (n < now ? 'is-done' : n === now ? 'is-now' : ''); });
    ui.steps.setAttribute('aria-valuenow', Math.min(now + 1, ROUTE.length));
  }

  /* Between the questions about 1926 and the ones about the player. */
  function pause() {
    waiting = true;
    progress(at);
    delete ui.sheet.dataset.tier;
    root.classList.add('is-you', 'is-pause');
    ui.at.textContent = 'סיימתם את השאלות על 1926';
    ui.tag.textContent = '';
    ui.found.textContent = '';
    ui.streak.textContent = '';
    ui.q.replaceChildren('ועכשיו ' + (ROUTE.length - GRADED) + ' שאלות עליכם, כדי לגלות מי הייתם ב-1926');
    squeeze(ui.q);
    ui.opts.classList.remove('is-two');
    ui.opts.replaceChildren();
    ui.source.replaceChildren();
    ui.next.textContent = 'קדימה';
    // A double tap on "next" must not skip this.
    ui.next.disabled = true;
    setTimeout(function () { ui.next.disabled = false; }, 450);
    doll.hop();
    ui.next.focus({ preventScroll: true });
  }

  // ---- the story behind a question, without leaving the game ----

  /* After an answer: the real headline, like a cutting from the paper, next to "next". It opens the story. */
  function cutting(q, invented) {
    if (invented) return ui.source.replaceChildren(el('span', 'g-clip is-ours', 'את זה המצאנו'));
    if (!sourceOf(q)) return;
    within(1500, storyOf(q)).then(function (s) {
      if (stop.q !== q || ui.next.disabled) return; // moved on in the meantime
      var title = s ? s.t.replace(/[\s:]+$/, '') : q.source ? 'כותרת אמיתית מ-2026' : 'הידיעה המלאה';
      var b = button('g-clip', undefined, function () { tellMore(q, b); });
      b.append(el('span', '', title));
      b.setAttribute('aria-label', 'לידיעה: ' + title);
      ui.source.replaceChildren(b);
    });
  }

  /* A box over the game. inside: what may scroll. foot: what is always in sight. */
  function modal(title, inside, foot) {
    var box = el('dialog', 'story'), shut = button('g-btn', 'חזרה', function () { box.close(); });
    title.id = 'story-title';
    box.setAttribute('aria-labelledby', title.id);
    box.append(el.apply(null, ['div', 'story-in', undefined].concat(inside)), el.apply(null, ['div', 'story-foot', undefined, shut].concat(foot)));
    // A click on the dark part around the box closes it.
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    box.addEventListener('close', function () { box.remove(); if (root.classList.contains('is-play')) ui.next.focus({ preventScroll: true }); });
    document.body.append(box);
    box.showModal();
    return box;
  }

  /* Opens whole, with the text and the picture: both were loaded while the question was on. */
  function tellMore(q, b) {
    b.disabled = true;
    track('game_details');
    within(4000, storyOf(q)).then(function (s) {
      b.disabled = false;
      if (stop.q !== q || !b.isConnected || document.querySelector('dialog[open]')) return; // moved on in the meantime
      var title = el('h2', '', s ? s.t.replace(/:$/, '') : q.text), text = el('div', 'story-text');
      var link = anchor('g-link', q.source ? 'לכתבה המקורית' : 'לידיעה המלאה באתר', sourceOf(q), true);
      link.addEventListener('click', function () { track('game_source'); });
      if (s && s.i) text.append(loaded(s.i).im);
      if (s) s.x.split(/\n+/).forEach(function (line) { if (line.trim()) text.append(el('p', '', line.trim())); });
      modal(title, [folio(s ? s.d : q.source ? 'כותרת אמיתית מ-2026' : ''), title, text], [link]);
    });
  }

  /* The line at the top of a page of the paper. */
  function folio(date) { return el('p', 'g-folio', undefined, el('span', '', date), el('span', '', 'חדשות מלפני מאה')); }

  function pop(node) { node.classList.remove('is-pop'); void node.offsetWidth; node.classList.add('is-pop'); }

  // ---- finds ----

  function take(item) {
    if (item.tier) prize = item;
    collection(item.id);
    doll.give(item.id, stop.slot);
    track('game_find', { item: item.id, tier: item.tier });
  }

  function itemPicture(id) { return base + 'assets/game/items/' + id + '.webp'; }

  function announce(item, done) {
    var picture = loaded(itemPicture(item.id)).im, take = button('g-btn', 'לקחת', close), title = el('h2', '', item.name);
    title.id = 'find-name';
    var box = el('div', 'find', undefined, el('div', 'find-in', undefined, el('p', '', 'פריט ' + GameDoll.TIERS[item.tier]), picture, title, take));
    box.dataset.tier = item.tier;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', title.id);
    document.body.append(box);
    take.focus({ preventScroll: true });
    if (navigator.vibrate) navigator.vibrate(item.tier === 2 ? [60, 60, 60, 60, 160] : 70);
    function close() { box.remove(); done(); }
  }

  function next() {
    if (busy) return;
    halt();
    if (waiting) { waiting = false; return show(); }
    at++;
    if (at === GRADED) pause(); else if (at < ROUTE.length) show(); else finish();
  }

  // ---- the end ----

  /* The same poster as picture() below, so a screenshot is as good as the download. */
  function was(c) { return c.ghost ? 'ב-1926 הייתי הרוח של' : 'ב-1926 הייתי'; }

  /* The colours of this card: at random, and none comes back to this player before all the others were used. */
  function dye(c) {
    var used = memory('game-dyes'), key = shuffle(Object.keys(data.colors).filter(function (k) { return !data.colors[k].night === c.rank < 4; })).sort(function (a, b) { return (used[a] || 0) - (used[b] || 0); })[0];
    memory('game-dyes', key);
    return key;
  }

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
    GameDoll.paint(card, c, data.colors[dye(c)]);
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
    var c = fate, score = total(tally), card = poster(c, score);
    memory('game-cast', c.id);
    screen.replaceChildren(card);
    scene('is-end');
    making = null;
    track('game_complete', { character: c.id, score: score, right: tally.right, photo: tally.photo ? tally.photo.id : '' });
    var others = report({ done: true, score: score, character: c.id, mood: tally.mood, drive: tally.drive, photo: tally.photo ? tally.photo.id : '', sum: summary(tally) });
    // The comparison waits for the doll, and nobody waits for the comparison.
    var late = new Promise(function (done) { setTimeout(done, 2500, null); });
    Promise.all([doll.reveal(c), Promise.race([others || null, late])]).then(function (got) {
      var brag = compliment(tally, got[1], doll.gender);
      card.classList.add('is-in');
      countUp(ui.count, score);
      var share = button('g-btn', 'שיתוף', function () { send(c, score, share); });
      var save = button('g-plain', 'הורדה', function () { download(c); });
      screen.append(praise(brag), el('div', 'g-acts', undefined, share, save), who(c), round(), follow(), album(), sources());
      var h = card.querySelector('h1');
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
      making = picture(c, score).then(function (f) { shot = f; }).catch(function () {});
    });
  }

  /* The best of the round, under the poster: one line. */
  function praise(line) {
    track('game_brag', { line: line });
    return el('p', 'g-brag', line);
  }

  /* Who this was, and the story about them: a cutting from the paper. */
  function who(c) {
    var box = el('section', 'g-who g-paper', undefined, c.rank === 4 && el('strong', '', 'דמות אגדית! נדיר מאוד לקבל אותה.'), el('p', '', c.line)), url = data.links[c.post];
    if (url) {
      var a = anchor('g-link', 'לידיעה על ' + c.name, url, true);
      a.addEventListener('click', function () { track('game_source', { character: c.id }); });
      box.append(a);
    }
    return box;
  }

  /* How this round went, by subject. */
  function round() {
    var marks = el('dl', 'g-marks');
    SUBJECTS.forEach(function (s) {
      var m = tally.marks[s[0]];
      if (!m) return;
      var bar = el('i', '', undefined, el('i'));
      bar.firstChild.style.width = 100 * m[0] / m[1] + '%';
      marks.append(el('div', '', undefined, el('dt', '', s[1]), el('dd', '', undefined, bar, el('span', '', m[0] + ' מתוך ' + m[1]))));
    });
    return el('section', 'g-panel', undefined, el('h2', '', tally.right + ' תשובות נכונות מתוך ' + tally.asked), marks, button('g-plain', 'עוד סיבוב, עם שאלות חדשות', intro));
  }

  function album() {
    var have = collection(), n = data.items.filter(function (i) { return have[i.id]; }).length, grid = el('div', 'g-tiles');
    data.items.forEach(function (i) {
      var url = have[i.id] && data.links[i.post], tile = url ? anchor('', undefined, url, true) : el('span'), im = el('img');
      im.src = itemPicture(i.id);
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
      if (!url) return;
      list.append(el('li', l.right ? 'is-right' : 'is-wrong', undefined, anchor('', text, url, true)));
    });
    if (tally.photo) list.append(el('li', 'is-photo', undefined, anchor('', 'התמונה שאהבת: ' + tally.photo.alt, data.links[tally.photo.post], true)));
    var d = el('details', 'g-sources', undefined, el('summary', '', 'הידיעות מהסיבוב'), el('div', 'g-paper', undefined, list));
    d.open = true;
    return d;
  }

  /* Reuses the navbar's own social links and newsletter window. */
  function follow() {
    var icons = el('div', 'g-icons');
    [].forEach.call(document.querySelectorAll('.navbar-social-links a'), function (a) {
      var copy = a.cloneNode(true);
      copy.className = '';
      copy.addEventListener('click', function () { track('game_follow', { where: copy.getAttribute('aria-label') }); });
      icons.append(copy);
    });
    var mail = button('g-btn', 'לניוזלטר', function () { track('game_follow', { where: 'newsletter' }); document.getElementById('btn-newsletter').click(); });
    var give = anchor('g-plain', 'תמיכה במיזם', base + 'support/');
    give.addEventListener('click', function () { track('game_follow', { where: 'support' }); });
    return el('section', 'g-follow', undefined, el('h2', '', 'רוצים לדעת מה יקרה ב-1927?'), el('p', '', 'החדשות מלפני מאה, כל יום, אצלכם:'), icons, el('div', 'g-pair', undefined, mail, give));
  }

  // ---- sharing: a clean picture and a link ----

  /* Every measure here is the CSS one (.card in game.css) times 10.8. */
  function picture(c, score) {
    var W = 1080, H = 1350, FLOOR = 1000, cv = el('canvas'), x = cv.getContext('2d');
    var card = screen.querySelector('.card'), level = +card.dataset.level, style = getComputedStyle(card), get = function (v) { return style.getPropertyValue(v).trim(); };
    cv.width = W; cv.height = H;
    function write(s, size, weight, color, px, py, align, fit) {
      do { x.font = weight + ' ' + size + 'px "Open Sans", sans-serif'; size -= 4; } while (fit && x.measureText(s).width > fit);
      x.fillStyle = color; x.textAlign = align; x.fillText(s, px, py);
    }
    var fonts = document.fonts ? Promise.all([700, 800].map(function (w) { return document.fonts.load(w + ' 90px "Open Sans"', 'א1'); })).catch(function () {}) : Promise.resolve();
    return Promise.all([fonts, logo.decode().catch(function () {})]).then(function () {
      x.fillStyle = get('--c-wall'); x.fillRect(0, 0, W, H);
      function disc(r, color) { x.fillStyle = color; x.beginPath(); x.arc(540, 575, r, 0, 7); x.fill(); }
      if (level === 2) { disc(521, get('--c-ray')); disc(460.5, get('--c-ray')); }
      if (level > 3) {
        x.fillStyle = get('--c-ray');
        for (var k = 0; k < 24; k++) { var a = (k * 15 - 90) * Math.PI / 180; x.beginPath(); x.moveTo(540, 575); x.arc(540, 575, 1300, a, a + Math.PI / 24); x.fill(); }
      }
      if (level > 2) disc(444, get('--c-wall'));
      disc(400, get('--c-sun'));
      if (level > 2) {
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
      write(String(score), score > 999 ? 120 : 140, 800, get('--c-on'), 60, 168, 'left');
      write('נקודות', 38, 700, get('--c-on'), 64, 220, 'left');
      if (logo.naturalWidth) x.drawImage(logo, 924, 36, 96, 96);
      write('חדשות', 36, 700, get('--c-on'), 906, 78, 'right');
      write('מלפני מאה', 36, 700, get('--c-on'), 906, 118, 'right');
      write(was(c), 40, 700, get('--c-soft'), W / 2, prize ? 1088 : 1104, 'center');
      write(c.name, prize ? 99 : 112, 800, get('--c-ink'), W / 2, prize ? 1182 : 1216, 'center', 980);
      if (prize) write('עם ' + prize.name, 49, 800, get('--c-find'), W / 2, 1250, 'center', 980);
      write('milifney100.com/game', 34, 700, get('--c-soft'), W / 2, prize ? 1314 : 1296, 'center');
      return new Promise(function (ok) { cv.toBlob(function (b) { ok(b && new File([b], 'milifney100-' + c.id + '.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', 0.93); });
    });
  }

  /* Browsers inside other apps (X, Facebook, Instagram) ignore a download, and on an iPhone it ends up in Files and
     not with the photos. There, a long press on the picture saves it. */
  function holdsToSave() {
    var ua = navigator.userAgent;
    return /iPhone|iPad|iPod|; wv\)|Twitter|FBA[NV]|Instagram/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  }

  /* The picture itself, to save by hand, and with a message also where to send it. */
  function handOver(message) {
    if (!shot || document.querySelector('dialog[open]')) return;
    var reader = new FileReader();
    reader.onload = function () {
      var im = el('img', 'story-card'), title = el('h2', '', message ? 'לשתף את הכרטיס' : 'לשמור את הכרטיס'), foot = [];
      im.src = reader.result; // not a blob: address, which some of these browsers can't save
      im.alt = 'הכרטיס שלך';
      if (message) foot = [anchor('g-link', 'וואטסאפ', 'https://wa.me/?text=' + encodeURIComponent(message), true), anchor('g-link', 'טוויטר', 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(message), true)];
      (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () {
        modal(title, [title, el('p', '', 'לחיצה ארוכה על התמונה שומרת אותה.'), im], foot);
      });
    };
    reader.readAsDataURL(shot);
  }

  function download(c) {
    track('game_share', { character: c.id, method: 'download' });
    making.then(function () {
      if (!shot) return;
      if (holdsToSave()) return handOver();
      var url = URL.createObjectURL(shot), a = anchor('', '', url);
      a.download = shot.name;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    });
  }

  function send(c, score, b) {
    var msg = { text: (c.ghost ? '' : 'אם הייתי ' + (doll.gender === 'f' ? 'חיה' : 'חי') + ' ') + was(c) + ' ' + c.name + ', מי אתם הייתם?\nmilifney100.com/game' };
    track('game_share', { character: c.id, score: score });
    function copy() {
      if (holdsToSave() && shot) return handOver(msg.text);
      if (!navigator.clipboard) return window.prompt('', msg.text);
      navigator.clipboard.writeText(msg.text).then(function () { b.textContent = 'הועתק'; }, function () { window.prompt('', msg.text); });
    }
    function go() {
      if (!navigator.share) return copy();
      if (shot && navigator.canShare && navigator.canShare({ files: [shot] })) msg.files = [shot];
      navigator.share(msg).catch(function (e) { if (e.name !== 'AbortError') copy(); });
    }
    // The picture is ready a moment after the card; whoever is faster still shares it with the picture.
    if (shot) go(); else making.then(go);
  }

  document.addEventListener('keydown', function (e) {
    if (!root.classList.contains('is-play') || waiting || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    var b = ui.opts.children['1234'.indexOf(e.key)];
    if (e.key.length === 1 && b && !b.disabled) b.click();
  });
  // Left in the middle: this is how we know where players give up.
  window.addEventListener('pagehide', function () { if (root.classList.contains('is-play')) report(); });
  window.addEventListener('resize', measure);
  intro();
})();
