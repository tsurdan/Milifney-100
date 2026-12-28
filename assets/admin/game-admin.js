/* "ניהול המשחק" in /admin/: the statistics of the game, and editing its questions and characters.
   Loaded by admin.html, which passes its signed-in api(). The rules are enforced again by the Worker
   (newsletter-worker/src/game.js); nothing here is trusted. All text goes in through textContent. */
(function () {
  'use strict';

  var KIND = { facts: 'מה קרה?', claims: 'אמת או בדיה', years: '1926 או 2026', words: 'עברית של אז', quotes: 'מי אמר?', why: 'מדוע?', mood: 'אישית: איך פועלים', drive: 'אישית: מה מניע', photos: 'אישית: תמונות' };
  var TOPIC = { world: 'עולם', yishuv: 'יישוב', city: 'תל אביב וחיי עיר', spirit: 'תרבות ורוח' };
  var PLACE = { land: 'ארץ', city: 'עיר', world: 'עולם', spirit: 'רוח' };
  var MOOD = { bold: 'נועז', social: 'חברותי', careful: 'קפדן', dreamer: 'חולם' };
  var DRIVE = { lead: 'להנהיג', build: 'לבנות', create: 'ליצור', know: 'לדעת' };
  var LEVEL = { 1: 'קלה', 2: 'בינונית', 3: 'קשה' };
  var RANK = { 1: 'ציון נמוך', 2: 'ציון בינוני', 3: 'ציון גבוה', 4: 'אגדית' };
  var ENOUGH = 20; // answers, before the success rate says anything
  var GRADED = ['facts', 'claims', 'years', 'words', 'quotes', 'why'];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    for (var i = 3; i < arguments.length; i++) if (arguments[i]) e.append(arguments[i]);
    return e;
  }
  function button(cls, text, fn) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function select(options, value, all) {
    var s = el('select');
    if (all) s.append(new Option(all, ''));
    Object.keys(options).forEach(function (k) { s.append(new Option(options[k], k)); });
    s.value = value === undefined ? '' : String(value);
    return s;
  }
  function field(label, input, hint) {
    var l = el('label', 'ga-field', null, el('span', '', label), input);
    if (hint) l.append(el('small', '', hint));
    return l;
  }
  var number = new Intl.NumberFormat('he-IL', { maximumFractionDigits: 1 });
  function pct(n, all) { return all ? Math.round(100 * n / all) + '%' : '—'; }
  function shortDay(day) { return +day.slice(8) + '.' + +day.slice(5, 7); }

  window.GameAdmin = function (root, api, showMsg) {
    var keyOf = window.GameRules.keyOf;
    var game = null, stats = null, days = 30, pending = new Map(), added = 0;
    var tabs = el('div', 'ga-tabs'), body = el('div'), bar = el('div', 'ga-save'), count = el('span'), msg = el('div');
    var save = button('adm-btn', 'שמירה ופרסום', publish), undo = button('adm-btn secondary', 'ביטול השינויים', function () {
      if (!confirm('לבטל את כל השינויים שלא נשמרו?')) return;
      pending.clear();
      show(tab);
    });
    var tab = 'stats', filter = { kind: 'facts', topic: '', level: '', state: 'on', text: '' }, castFilter = { rank: '', g: '', state: 'on', text: '' };
    bar.append(count, save, undo);
    [['stats', 'נתונים'], ['questions', 'שאלות'], ['cast', 'דמויות']].forEach(function (t) {
      var b = button('', t[1], function () { show(t[0]); });
      b.dataset.tab = t[0];
      tabs.append(b);
    });
    root.replaceChildren(el('h2', '', 'ניהול המשחק'), tabs, msg, body, bar);
    window.addEventListener('beforeunload', function (e) { if (pending.size) e.preventDefault(); });

    function idOf(q) { return q.id || keyOf(q.text); }

    async function show(name) {
      tab = name;
      tabs.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tab === name); });
      refreshBar();
      body.replaceChildren(el('p', '', 'טוען…'));
      try {
        if (!game) game = await api('/admin/game/data');
        if (!stats) stats = await api('/admin/game/stats', { days: days });
        if (tab === name) ({ stats: showStats, questions: showQuestions, cast: showCast })[name]();
      } catch (e) {
        if (tab !== name) return;
        body.replaceChildren(button('adm-btn', 'ניסיון נוסף', function () { show(name); }));
        showMsg(msg, 'לא הצלחנו לטעון את נתוני המשחק: ' + e.message, 'error');
      }
    }

    // ---- saving ----

    function refreshBar() {
      bar.hidden = !pending.size;
      count.textContent = pending.size === 1 ? 'שינוי אחד שלא נשמר' : pending.size + ' שינויים שלא נשמרו';
    }
    async function publish() {
      save.disabled = undo.disabled = true;
      showMsg(msg, 'שומר…', 'info');
      try {
        var result = await api('/admin/game/save', { changes: Array.from(pending.values()) });
        game.questions = result.questions;
        game.characters = result.characters;
        pending.clear();
        showMsg(msg, 'נשמר. השינויים יופיעו במשחק בתוך כמה דקות.', 'success');
        show(tab);
      } catch (e) {
        showMsg(msg, 'לא נשמר: ' + e.message, 'error');
      }
      save.disabled = undo.disabled = false;
    }
    function change(id, value) { pending.set(id, value); msg.replaceChildren(); refreshBar(); }

    // ---- statistics ----

    function table(head, rows, sortBy) {
      var t = el('table', 'ga-table'), tr = el('tr'), tbody = el('tbody'), by = sortBy === undefined ? -1 : sortBy, down = true;
      function fill() {
        var list = rows.slice();
        if (by >= 0) list.sort(function (a, b) {
          var x = a[by].sort !== undefined ? a[by].sort : a[by], y = b[by].sort !== undefined ? b[by].sort : b[by];
          return (typeof x === 'string' ? x.localeCompare(y, 'he') : x - y) * (down ? -1 : 1);
        });
        tbody.replaceChildren.apply(tbody, list.map(function (r) {
          return el.apply(null, ['tr', '', null].concat(r.map(function (c) {
            var td = el('td', typeof c === 'number' || c.num ? 'is-num' : '', c.show !== undefined ? c.show : typeof c === 'number' ? number.format(c) : c);
            if (c.note) td.append(el('small', '', c.note));
            return td;
          })));
        }));
        [].forEach.call(tr.children, function (th, i) { th.setAttribute('aria-sort', i !== by ? 'none' : down ? 'descending' : 'ascending'); });
      }
      head.forEach(function (h, i) {
        tr.append(el('th', '', null, button('', h, function () { if (by === i) down = !down; else { by = i; down = true; } fill(); })));
      });
      t.append(el('thead', '', null, tr), tbody);
      fill();
      return el('div', 'ga-scroll', null, t);
    }

    /* Columns of one measure. list: [short label, value, full text]. The table below holds the same numbers. */
    function columns(title, note, list, head) {
      var max = Math.max.apply(null, list.map(function (x) { return x[1]; }).concat(1));
      var plot = el('div', 'ga-plot'), tip = el('div', 'ga-tip'), every = Math.ceil(list.length / (root.clientWidth < 500 ? 6 : 12));
      tip.hidden = true;
      list.forEach(function (x, i) {
        var col = el('div', 'ga-col', null, el('i'), el('span', '', i % every ? '' : x[0]));
        col.firstChild.style.height = 'calc((100% - 20px) * ' + x[1] / max + ')';
        col.tabIndex = 0;
        col.setAttribute('role', 'img');
        col.setAttribute('aria-label', x[2]);
        ['pointerenter', 'focus'].forEach(function (ev) {
          col.addEventListener(ev, function () {
            tip.textContent = x[2];
            tip.hidden = false;
            var half = tip.offsetWidth / 2, at = col.offsetLeft + col.offsetWidth / 2;
            tip.style.left = Math.max(half, Math.min(plot.offsetWidth - half, at)) + 'px';
          });
        });
        ['pointerleave', 'blur'].forEach(function (ev) { col.addEventListener(ev, function () { tip.hidden = true; }); });
        plot.append(col);
      });
      plot.append(tip, el('b', 'ga-max', number.format(max)));
      var d = el('details', 'ga-data', null, el('summary', '', 'הנתונים בטבלה'), table(head, list.map(function (x) { return [{ show: x[0], sort: list.indexOf(x) }, x[1]]; })));
      return el('figure', 'ga-chart', null, el('figcaption', '', title, el('small', '', note)), plot, d);
    }

    /* Rows with a bar, for a short list of names. */
    function bars(title, note, list) {
      var all = list.reduce(function (a, x) { return a + x[1]; }, 0), max = Math.max.apply(null, list.map(function (x) { return x[1]; }).concat(1));
      var rows = list.map(function (x) {
        var i = el('i');
        i.style.width = 100 * x[1] / max + '%';
        return el('div', 'ga-row', null, el('span', '', x[0]), el('div', '', null, i), el('b', '', number.format(x[1]) + ' (' + pct(x[1], all) + ')'));
      });
      return el.apply(null, ['figure', 'ga-chart', null, el('figcaption', '', title, el('small', '', note))].concat(rows));
    }

    function named(rows, names) {
      var by = {};
      rows.forEach(function (r) { by[r.name] = r.n; });
      return Object.keys(names).map(function (k) { return [names[k], by[k] || 0]; });
    }

    function showStats() {
      var range = select({ 7: '7 הימים האחרונים', 30: '30 הימים האחרונים', 90: '90 הימים האחרונים', 0: 'מההתחלה' }, days);
      range.addEventListener('change', function () { days = +range.value; stats = null; show('stats'); });
      var head = el('div', 'ga-filters', null, field('תקופה', range), button('adm-btn secondary small', 'רענון', function () { stats = null; show('stats'); }));
      if (!stats.connected) return body.replaceChildren(el('p', 'adm-hint', 'איסוף הנתונים עוד לא מחובר. צריך ליצור פעם אחת מסד נתונים ב-Cloudflare; ההוראות נמצאות ב-newsletter-worker/wrangler.toml, ואחריהן צריך להריץ npx wrangler deploy. עריכת השאלות והדמויות עובדת גם בלי זה.'));
      var t = stats.total;
      if (!t.started) return body.replaceChildren(head, el('p', 'adm-hint', 'עוד אין סיבובים בתקופה הזאת.'));

      var tiles = el('div', 'ga-tiles');
      [['סיבובים', number.format(t.started), 'מתוכם ' + number.format(t.newcomers) + ' ראשונים במכשיר'],
        ['הגיעו לסוף', pct(t.done, t.started), number.format(t.done) + ' סיבובים'],
        ['ציון ממוצע', t.done ? String(Math.round(t.score)) : '—', t.done ? number.format(t.correct) + ' נכונות מתוך 12' : ''],
        ['מהטלפון', pct(t.mobile, t.started), '']].forEach(function (x) { tiles.append(el('div', '', null, el('span', '', x[0]), el('b', '', x[1]), el('small', '', x[2]))); });

      var perDay = {}, list = [];
      stats.daily.forEach(function (d) { perDay[d.day] = d; });
      for (var at = new Date(stats.since + 'T12:00:00Z'), end = new Date(stats.today + 'T12:00:00Z'); at <= end; at.setUTCDate(at.getUTCDate() + 1)) {
        var day = at.toISOString().slice(0, 10), d = perDay[day] || { started: 0, done: 0 };
        list.push([shortDay(day), d.started, shortDay(day) + ': ' + d.started + ' סיבובים, ' + d.done + ' הושלמו']);
      }
      var left = {}, scores = {};
      stats.left.forEach(function (x) { left[x.name] = x.n; });
      stats.scores.forEach(function (x) { scores[x.name] = x.n; });
      var leave = [], hist = [];
      for (var n = 0; n <= 12; n++) leave.push([n === 12 ? 'אישיות' : String(n + 1), left[n] || 0, (n === 12 ? 'עזבו בשאלות האישיות: ' : 'עזבו בשאלה ' + (n + 1) + ': ') + (left[n] || 0)]);
      for (n = 0; n < 10; n++) hist.push([String(n * 100), scores[n] || 0, (n * 100) + ' עד ' + (n === 9 ? 1000 : n * 100 + 99) + ' נקודות: ' + (scores[n] || 0) + ' סיבובים']);

      var people = {};
      game.characters.forEach(function (c) { people[c.id] = c; });
      var cast = stats.characters.map(function (c) { return [people[c.name] ? people[c.name].name : c.name, people[c.name] ? RANK[people[c.name].rank] : '', c.n, { num: true, show: pct(c.n, t.done), sort: c.n }]; });

      body.replaceChildren(head, tiles,
        columns('סיבובים ביום', 'סיבובים שהושלמו או ננטשו באמצע', list, ['יום', 'סיבובים']),
        columns('איפה עוזבים', 'סיבובים שלא הושלמו, לפי השאלה שבה נעצרו', leave, ['שאלה', 'עזבו']),
        columns('ציונים', 'סיבובים שהושלמו, בקבוצות של 100 נקודות', hist, ['מ-', 'סיבובים']),
        questionStats(),
        el('section', 'ga-chart', null, el('h3', '', 'הדמויות שיצאו'), cast.length ? table(['דמות', 'דרגה', 'פעמים', 'מהסיבובים'], cast, 2) : el('p', 'adm-hint', 'עוד אין.')),
        el('div', 'ga-pair', null,
          bars('איך פועלים', 'השאלה האישית הראשונה', named(stats.moods, MOOD)), bars('מה מניע', 'השאלה האישית השנייה', named(stats.drives, DRIVE)),
          bars('הבובה שנבחרה', 'בתחילת הסיבוב', named(stats.genders, { f: 'אישה', m: 'גבר' })),
          bars('מאיפה הגיעו', 'האתר שממנו נכנסו לדף המשחק', stats.sources.slice(0, 8).map(function (s) { return [s.name === 'direct' ? 'ישירות, או לא ידוע' : s.name, s.n]; }))));
    }

    /* What to make of a question, once enough people answered it. */
    function verdict(q, s) {
      if (!s || s.n < ENOUGH) return '';
      var r = s.correct / s.n, guess = q.answers ? 0.25 : 0.5;
      if (r < guess) return 'מטעה: מצליחים פחות מניחוש';
      if (q.level === 1 && r < 0.65) return 'קשה מדי לקלה';
      if (q.level === 2 && r > 0.9) return 'קלה מדי לבינונית';
      if (q.level === 3 && r > 0.8) return 'קלה מדי לקשה';
      return '';
    }
    function byKey() {
      var by = {};
      if (stats && stats.connected) stats.questions.forEach(function (s) { by[s.key] = s; });
      return by;
    }
    function questionStats() {
      var by = byKey(), rows = [];
      GRADED.forEach(function (kind) {
        game.questions[kind].forEach(function (q) {
          var s = by[keyOf(q.text)];
          if (!s) return;
          var opts = q.answers || (kind === 'claims' ? (q.real ? ['אמת', 'בדיה'] : ['בדיה', 'אמת']) : null), wrong = '';
          if (q.answers) {
            var c = [0, s.c1, s.c2, s.c3], top = c.indexOf(Math.max.apply(null, c));
            if (c[top]) wrong = opts[top] + ' (' + pct(c[top], s.n) + ')';
          }
          rows.push([{ show: q.text, note: KIND[kind] + ', ' + LEVEL[q.level] + (q.off ? ', הוסרה' : ''), sort: q.text }, s.n, { num: true, show: pct(s.correct, s.n), sort: s.correct / s.n }, s.seconds, wrong, verdict(q, s)]);
        });
      });
      return el('section', 'ga-chart', null, el('h3', '', 'השאלות'), el('p', 'adm-hint', 'לחיצה על כותרת ממיינת. ההערות מופיעות אחרי ' + ENOUGH + ' תשובות לשאלה.'),
        rows.length ? table(['שאלה', 'נשאלה', 'ענו נכון', 'שניות', 'הטעות הנפוצה', 'הערה'], rows, 1) : el('p', 'adm-hint', 'עוד אין.'));
    }

    // ---- lists with editing ----

    function filters(state, defs, draw) {
      var row = el('div', 'ga-filters');
      defs.forEach(function (d) {
        var input = d[2] ? select(d[2], state[d[0]], d[3]) : el('input');
        if (!d[2]) { input.type = 'search'; input.value = state[d[0]]; }
        input.addEventListener(d[2] ? 'change' : 'input', function () { state[d[0]] = input.value; draw(); });
        row.append(field(d[1], input));
      });
      return row;
    }
    var STATE = { on: 'במשחק', off: 'הוסרו', changed: 'שינויים שלא נשמרו' };
    function inState(state, off, changed) { return !state || (state === 'changed' ? changed : state === (off ? 'off' : 'on')); }

    function showQuestions() {
      var list = el('div'), total = el('p', 'adm-hint');
      function draw() {
        var by = byKey(), all = game.questions[filter.kind].map(function (q) {
          var id = 'q:' + filter.kind + ':' + idOf(q), p = pending.get(id);
          return { id: id, key: idOf(q), old: q, q: p ? p.value : q, changed: !!p };
        });
        pending.forEach(function (p, id) { if (p.type === 'question' && p.key === null && p.kind === filter.kind) all.unshift({ id: id, key: null, q: p.value, changed: true }); });
        var shown = all.filter(function (x) {
          return inState(filter.state, x.q.off, x.changed) && (!filter.topic || x.q.topic === filter.topic) && (!filter.level || x.q.level === +filter.level) &&
            (!filter.text || JSON.stringify(x.q).indexOf(filter.text) !== -1);
        });
        total.textContent = shown.length + ' מתוך ' + all.length;
        list.replaceChildren.apply(list, shown.map(function (x) { return questionCard(x, by[x.key], draw); }));
      }
      body.replaceChildren(filters(filter, [['kind', 'סוג', KIND], ['topic', 'נושא', TOPIC, 'הכול'], ['level', 'רמה', LEVEL, 'הכול'], ['state', 'מצב', STATE, 'הכול'], ['text', 'חיפוש']], draw),
        button('adm-btn small', 'שאלה חדשה', function () {
          if (filter.kind === 'photos') return showMsg(msg, 'תמונות חדשות אפשר להוסיף רק בקבצים, לא מכאן.', 'info');
          list.prepend(questionForm({ id: 'q:new:' + ++added, key: null, q: { level: 2, topic: 'yishuv' } }, draw));
        }), total, list);
      draw();
    }

    function card(changed, off) { return el('article', 'ga-card' + (changed ? ' is-changed' : '') + (off ? ' is-off' : '')); }

    function questionCard(x, s, draw) {
      var q = x.q, box = card(x.changed, q.off), kind = filter.kind, right = 0, opts = q.answers || q.options || [];
      if (kind === 'claims') { opts = ['אמת', 'בדיה']; right = q.real ? 0 : 1; }
      if (kind === 'years') { opts = ['1926', '2026']; right = q.year === 1926 ? 0 : 1; }
      if (kind === 'mood' || kind === 'drive') right = -1;
      var facts = [q.level && LEVEL[q.level], TOPIC[q.topic], q.item && 'חפץ: ' + itemName(q.item), s && s.n + ' תשובות, ' + pct(s.correct, s.n) + ' נכונות', q.off && 'הוסרה מהמשחק'].filter(Boolean);
      if (kind === 'photos') {
        var im = el('img');
        im.src = '/assets/game/photos/' + q.id + '.webp';
        im.alt = '';
        im.loading = 'lazy';
        box.append(im);
      }
      box.append(el('h3', '', q.text || q.alt), el('small', '', facts.join(' · ')));
      if (q.quote) box.append(el('p', '', q.quote));
      if (opts.length) box.append(el.apply(null, ['p', 'ga-answers', null].concat(opts.map(function (o, i) { return el('span', i === right ? 'is-right' : '', o); }))));
      var act = el('div', 'adm-actions');
      if (kind !== 'photos') act.append(button('adm-btn small', 'עריכה', function () { box.replaceWith(questionForm(x, draw)); }));
      if (x.key === null) act.append(button('adm-btn secondary small', 'ביטול', function () { pending.delete(x.id); refreshBar(); draw(); }));
      else act.append(toggle(q.off, function () { put(x, Object.assign({}, q, { off: !q.off }), draw); }));
      if (x.changed && x.old) act.append(button('adm-btn secondary small', 'החזרה למה שהיה', function () { pending.delete(x.id); refreshBar(); draw(); }));
      if (q.source || q.post) act.append(storyLink(q));
      box.append(act);
      return box;
    }
    function toggle(off, fn) { return button('adm-btn small' + (off ? '' : ' danger'), off ? 'החזרה למשחק' : 'הסרה מהמשחק', fn); }
    function put(x, value, draw) { change(x.id, { type: 'question', kind: filter.kind, key: x.key, value: value }); draw(); }
    function itemName(id) { var i = game.items.filter(function (x) { return x.id === id; })[0]; return i ? i.name : id; }
    function storyLink(q) {
      var a = el('a', '', q.source ? 'למקור' : 'לידיעה'), p = /^(\d{4})-\d\d-\d\d-(\d+)$/.exec(q.post || '');
      a.href = q.source && /^https:\/\//.test(q.source) ? q.source : p ? '/search/?q=' + encodeURIComponent(p[2]) : q.post || '#';
      if (p && links[q.post]) a.href = links[q.post];
      a.target = '_blank';
      a.rel = 'noopener';
      return a;
    }
    // key of a story -> its address, from the published game page
    var links = {};
    fetch('/game/').then(function (r) { return r.text(); }).then(function (html) {
      var data = new DOMParser().parseFromString(html, 'text/html').getElementById('game-data');
      if (data) links = JSON.parse(data.textContent).links;
    }).catch(function () { /* the links are a convenience */ });

    function input(value, max) {
      var i = el('input');
      i.type = 'text';
      i.value = value || '';
      if (max) i.maxLength = max;
      return i;
    }
    function form(rows, done, cancel) {
      var f = el('form', 'ga-card ga-form'), ok = el('button', 'adm-btn small', 'אישור');
      f.append.apply(f, rows.filter(Boolean));
      f.append(el('div', 'adm-actions', null, ok, button('adm-btn secondary small', 'ביטול', cancel)));
      f.addEventListener('submit', function (e) { e.preventDefault(); done(); });
      return f;
    }

    function questionForm(x, draw) {
      var kind = filter.kind, q = x.q, graded = GRADED.indexOf(kind) !== -1, personal = kind === 'mood' || kind === 'drive';
      var text = input(q.text, 62), level = select(LEVEL, q.level), topic = select(TOPIC, q.topic), quote = input(q.quote, 120);
      var yes = kind === 'claims' ? select({ 'true': 'אמת', 'false': 'בדיה' }, q.real === undefined ? 'false' : q.real) : select({ 1926: '1926', 2026: '2026' }, q.year || 1926);
      var post = input(q.post), source = input(q.source), names = personal ? Object.values(kind === 'mood' ? MOOD : DRIVE) : ['הנכונה', 'שגויה', 'שגויה', 'שגויה'];
      var four = names.map(function (n, i) { return input((q.answers || q.options || [])[i], 27); });
      post.dir = source.dir = 'ltr';
      [text].concat(personal || q.answers || ['facts', 'words', 'quotes', 'why'].indexOf(kind) !== -1 ? four : []).forEach(function (i) { i.required = true; });
      var postField = field('הידיעה באתר', post, 'מדביקים את הכתובת של הידיעה'), sourceField = field('קישור למקור מ-2026', source);
      function swap() {
        postField.hidden = kind === 'claims' ? yes.value !== 'true' : kind === 'years' && yes.value !== '1926';
        sourceField.hidden = !(kind === 'years' && yes.value === '2026');
      }
      yes.addEventListener('change', swap);
      swap();
      return form([
        field(kind === 'words' ? 'המילה' : 'נוסח השאלה', text, 'עד 62 תווים'),
        kind === 'words' && field('הציטוט', quote),
        (personal || !(kind === 'claims' || kind === 'years')) && el.apply(null, ['div', 'ga-four', null].concat(four.map(function (i, n) { return field(names[n], i); }))),
        (kind === 'claims' || kind === 'years') && field('התשובה', yes),
        graded && el('div', 'ga-four', null, field('רמה', level, 'קלה: גם התשובות השגויות צריכות להיות קלות לפסילה'), kind !== 'words' && field('נושא', topic)),
        graded && postField, graded && sourceField
      ], function () {
        var v = Object.assign({}, q, { text: text.value.trim() });
        if (graded) { v.level = +level.value; if (kind !== 'words') v.topic = topic.value; v.post = post.value.trim(); v.source = source.value.trim(); }
        if (kind === 'words') { v.quote = quote.value.trim(); delete v.topic; }
        if (kind === 'claims') v.real = yes.value === 'true';
        if (kind === 'years') v.year = +yes.value;
        if (personal) { v = { text: v.text, options: four.map(function (i) { return i.value.trim(); }) }; if (q.off) v.off = true; } else if (kind !== 'claims' && kind !== 'years') v.answers = four.map(function (i) { return i.value.trim(); });
        if (!v.post) delete v.post;
        if (!v.source) delete v.source;
        put(x, v, draw);
      }, draw);
    }

    function showCast() {
      var list = el('div', 'ga-cast'), total = el('p', 'adm-hint');
      function draw() {
        var times = {};
        if (stats.connected) stats.characters.forEach(function (c) { times[c.name] = c.n; });
        var shown = game.characters.map(function (c) { var p = pending.get('c:' + c.id); return { c: p ? p.value : c, changed: !!p }; }).filter(function (x) {
          return inState(castFilter.state, x.c.off, x.changed) && (!castFilter.rank || x.c.rank === +castFilter.rank) && (!castFilter.g || x.c.g === castFilter.g) &&
            (!castFilter.text || (x.c.name + x.c.line).indexOf(castFilter.text) !== -1);
        });
        total.textContent = shown.length + ' מתוך ' + game.characters.length + '. דמות חדשה צריכה גם פסל, ולכן מוסיפים אותה בקבצים ולא מכאן.';
        list.replaceChildren.apply(list, shown.map(function (x) { return castCard(x, times[x.c.id] || 0, draw); }));
      }
      body.replaceChildren(filters(castFilter, [['rank', 'דרגה', RANK, 'הכול'], ['g', 'בובה', { f: 'אישה', m: 'גבר' }, 'הכול'], ['state', 'מצב', STATE, 'הכול'], ['text', 'חיפוש']], draw), total, list);
      draw();
    }
    function putPerson(c, value, draw) { change('c:' + c.id, { type: 'character', id: c.id, value: value }); draw(); }
    function castCard(x, n, draw) {
      var c = x.c, box = card(x.changed, c.off), im = el('img');
      im.src = '/assets/game/share/' + c.id + '.jpg';
      im.alt = '';
      im.loading = 'lazy';
      box.append(im, el('h3', '', (c.ghost ? 'הרוח של ' : '') + c.name), el('p', '', c.line),
        el('small', '', [RANK[c.rank], PLACE[c.place], MOOD[c.mood], DRIVE[c.drive], stats.connected && 'יצאה ' + n + ' פעמים', c.off && 'הוסרה מהמשחק'].filter(Boolean).join(' · ')));
      box.append(el('div', 'adm-actions', null, button('adm-btn small', 'עריכה', function () { box.replaceWith(castForm(c, draw)); }),
        toggle(c.off, function () { putPerson(c, Object.assign({}, c, { off: !c.off }), draw); }),
        x.changed && button('adm-btn secondary small', 'החזרה למה שהיה', function () { pending.delete('c:' + c.id); refreshBar(); draw(); })));
      return box;
    }
    function castForm(c, draw) {
      var name = input(c.name, 30), line = el('textarea'), rank = select(RANK, c.rank), place = select(PLACE, c.place), mood = select(MOOD, c.mood), drive = select(DRIVE, c.drive), post = input(c.post);
      line.value = c.line;
      line.maxLength = 160;
      name.required = line.required = true;
      post.dir = 'ltr';
      var color = c.color, swatches = el('div', 'ga-colors');
      Object.keys(game.colors).forEach(function (k) {
        var b = button('', '', function () { color = k; [].forEach.call(swatches.children, function (s) { s.setAttribute('aria-pressed', s === b); }); });
        b.title = k;
        b.setAttribute('aria-label', 'צבע ' + k);
        b.setAttribute('aria-pressed', k === c.color);
        b.style.background = 'radial-gradient(circle, ' + game.colors[k].sun + ' 38%, ' + game.colors[k].wall + ' 41%)';
        swatches.append(b);
      });
      return form([field('שם', name), field('תיאור', line, 'עד 160 תווים'),
        el('div', 'ga-four', null, field('דרגה', rank), field('נושא', place), field('איך פועלים', mood), field('מה מניע', drive)),
        el('div', 'ga-field', null, el('span', '', 'צבע תמונת הקישור (בכרטיס עצמו הצבע אקראי)'), swatches), field('הידיעה באתר (לא חובה)', post, 'מדביקים את הכתובת של הידיעה')
      ], function () {
        var v = Object.assign({}, c, { name: name.value.trim(), line: line.value.trim(), rank: +rank.value, place: place.value, mood: mood.value, drive: drive.value, color: color, post: post.value.trim() });
        if (!v.post) delete v.post;
        putPerson(c, v, draw);
      }, draw);
    }

    show('stats');
  };
})();
