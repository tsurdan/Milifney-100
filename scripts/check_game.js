/* Checks the built game: links and pictures exist, scoring holds, and every character is reachable.
 *
 *   jekyll build
 *   node scripts/check_game.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const rules = require('../assets/game/game.js');

const html = fs.readFileSync(path.join(root, '_site/game/index.html'), 'utf8');
const data = JSON.parse(html.match(/<script type="application\/json" id="game-data">([\s\S]*?)<\/script>/)[1]);
const bank = data.questions;
const slots = fs.readFileSync(path.join(root, 'assets/game/doll.js'), 'utf8').match(/var SLOTS = \{([\s\S]*?)\};/)[1];
const seated = [...fs.readFileSync(path.join(root, 'assets/game/doll.js'), 'utf8').match(/var SEATED = \{(.*?)\}/)[1].matchAll(/(\w+):/g)].map((m) => m[1]);
const items = [...slots.matchAll(/(\w+): '/g)].map((m) => m[1]);
const tiers = Object.fromEntries(data.items.map((i) => [i.id, i.tier]));
const things = Object.fromEntries(data.items.map((i) => [i.id, { tier: i.tier, slot: (slots.match(new RegExp(`\\b${i.id}: '(\\w+)'`)) || [])[1] }]));
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };
const layer = (name) => check(fs.existsSync(path.join(root, `assets/game/layers/${name}.webp`)), `missing layer ${name}`);

const texts = new Set();
let total = 0;
for (const kind of ['facts', 'claims', 'years', 'words', 'quotes', 'why']) {
  for (const q of bank[kind]) {
    const invented = kind === 'claims' && !q.real;
    if (invented) check(!q.post, `invented story links to a post: ${q.text}`);
    else if (q.year === 2026) check(/^https:/.test(q.source || ''), `2026 headline without a source: ${q.text}`);
    else check(data.links[q.post] && fs.existsSync(path.join(root, '_site', data.links[q.post], 'index.html')), `post not found: ${q.text}`);
    check([1, 2, 3].includes(q.level), `needs a level: ${q.text}`);
    if (q.answers) check(!/^כמה |^בן כמה/.test(q.text) && !/^[\d,.%]+$/.test(q.answers[0]), `asks for a bare number: ${q.text}`);
    if (q.answers) check(new Set(q.answers).size === 4, `needs 4 different answers: ${q.text}`);
    (q.answers || []).forEach((a) => check(a.length <= 27, `answer too long for its button: ${a}`));
    if (q.item) check(q.item in tiers, `unknown item ${q.item}: ${q.text}`);
    if (tiers[q.item]) check(kind === 'facts', `only a facts question can offer a special item: ${q.text}`);
    check(kind === 'words' || ['world', 'yishuv', 'city', 'spirit'].includes(q.topic), `needs a topic: ${q.text}`);
    (q.about || []).forEach((id) => check(data.characters.some((c) => c.id === id), `about nobody we know, ${id}: ${q.text}`));
    check(q.text.length <= 62, `too long: ${q.text}`);
    check(!texts.has(q.text), `appears twice: ${q.text}`);
    texts.add(q.text);
    total++;
  }
}
for (const p of bank.photos) {
  check(fs.existsSync(path.join(root, `assets/game/photos/${p.id}.webp`)), `missing picture ${p.id}`);
  check(data.links[p.post] && fs.existsSync(path.join(root, '_site', data.links[p.post], 'index.html')), `post not found: picture ${p.id}`);
}
for (const look of ['color', 'bw']) for (const place of ['land', 'city', 'world', 'spirit']) {
  check(bank.photos.filter((p) => p.look === look && p.place === place).length >= 2, `too few pictures: ${look}, ${place}`);
}
for (const q of [...bank.mood, ...bank.drive]) {
  check(q.options.length === 4 && new Set(q.options).size === 4, `needs 4 different options: ${q.text}`);
  q.options.forEach((o) => check(o.length <= 27, `answer too long for its button: ${o}`));
  check(q.text.length <= 62 && !texts.has(q.text), `too long, or appears twice: ${q.text}`);
  texts.add(q.text);
}

items.forEach((i) => {
  layer(`item-${i}`);
  check(fs.existsSync(path.join(root, `assets/game/items/${i}.webp`)), `missing portrait ${i}`);
  check(i in tiers, `${i} is missing from game_items.yml`);
});
for (const i of data.items) {
  check(items.includes(i.id), `${i.id} has no slot in doll.js`);
  check(data.links[i.post], `${i.id}: post not found`);
  check(bank.facts.concat(bank.why, bank.words, bank.claims).some((q) => q.item === i.id), `no question gives ${i.id}`);
}
for (const f of ['a', 'b', 'c', 'd']) ['head', 'hand-r', 'lids', 'hand-l', 'hand-up'].forEach((p) => layer(`${p}-${f}`));
['body-plain-m', 'body-plain-f', 'arm-plain'].forEach(layer);
for (const c of data.characters) {
  [`head-${c.id}`, `body-${c.outfit}-${c.g}`, `arm-${c.outfit}`, `sign-${c.hold}`].forEach(layer);
  if (seated.includes(c.outfit)) layer(`scene-${c.outfit}`);
  check(['m', 'f'].includes(c.g) && ['a', 'c', 'd'].includes(c.face) && c.name && c.line, `${c.id}: a field is missing or wrong`);
  check(['bold', 'social', 'careful', 'dreamer'].includes(c.mood) && ['lead', 'build', 'create', 'know'].includes(c.drive), `${c.id}: mood or drive is wrong`);
  check(!c.post || data.links[c.post], `${c.id}: post not found`);
  check(fs.existsSync(path.join(root, `assets/game/share/${c.id}.jpg`)), `missing preview ${c.id}`);
  check(fs.existsSync(path.join(root, `_site/game/${c.id}/index.html`)), `missing share page ${c.id}`);
}

/* One round. visit: what an earlier visitor remembers between rounds, as in the browser. */
const play = (know, secs, visit) => {
  const t = rules.newTally();
  const posts = [];
  t.levels = {};
  t.finds = 0;
  t.asks = [];
  for (let at = 0; at < rules.ROUTE.length; at++) {
    const s = rules.draw(bank, things, t, at, visit && visit.seen, visit && visit.items);
    if (s.q.post) posts.push(s.q.post);
    if (visit) (s.q.photos ? s.q.photos.map((p) => p.id) : [s.q.text]).forEach((k) => { visit.seen[k] = (visit.seen[k] || 0) + 1; });
    if (!s.q.photos) t.asks.push(s.q.text);
    if (!s.subject) { rules.tell(t, s, Math.floor(Math.random() * (s.q.photos || s.q.options).length)); continue; }
    check(!tiers[s.q.item] || s.tier === tiers[s.q.item], `a special item without its frame: ${s.q.text}`);
    if (t.asked < 3 && !s.tier && !visit) check(s.q.level === 1, `a round must start easy: ${s.q.text}`);
    t.levels[s.q.level] = (t.levels[s.q.level] || 0) + 1;
    // harder questions are harder for everyone
    const right = Math.random() < know(s.q.level, s.q.answers ? 0.25 : 0.5);
    rules.mark(t, s, right, secs());
    if (right && s.q.item) { t.finds++; t.special = (t.special || 0) + (s.tier ? 1 : 0); if (visit) visit.items[s.q.item] = 1; }
  }
  check(new Set(posts).size === posts.length, 'a round repeats a story');
  check((t.special || 0) <= 1, 'more than one special item in a round');
  check(Object.keys(t.worn).length === t.finds, 'an item without a place on the doll');
  check(t.asked === rules.GRADED, `scored questions: ${t.asked}`);
  return t;
};
check(rules.total(play(() => 1, () => 0)) === 1000, 'a perfect round must be 1,000');
check(rules.total(play(() => 0, () => 5)) === 0, 'no right answers must be 0');

// chance of knowing an easy, medium and hard question; anyone else guesses
const knows = (...p) => (level, guess) => p[level - 1] + (1 - p[level - 1]) * guess;
const PLAYERS = [['guessing', knows(0, 0, 0)], ['casual', knows(0.65, 0.25, 0.1)], ['good', knows(0.85, 0.5, 0.25)], ['expert', knows(0.97, 0.8, 0.6)]];
const pace = () => 3 + Math.random() * 10;
const pct = (n, all) => `${(100 * n / all).toFixed(1).padStart(4)}%`;
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const GAMES = 8000;
const all = {};
const fit = { mood: 0, drive: 0, both: 0, games: 0 };
for (const [who, know] of PLAYERS) {
  const games = Array.from({ length: GAMES }, () => play(know, pace));
  const s = games.map(rules.total).sort((a, b) => a - b);
  const ranks = [0, 0, 0, 0, 0];
  const seen = {};
  for (const g of games) for (const gender of ['m', 'f']) {
    const c = rules.pickCharacter(data.characters, g, gender);
    check(c.g === gender, `the doll is ${gender} but the character is ${c.id}`);
    ranks[c.rank]++;
    seen[c.id] = (seen[c.id] || 0) + 1;
    all[c.id] = (all[c.id] || 0) + 1;
    fit.games++;
    if (c.mood === g.mood) fit.mood++;
    if (c.drive === g.drive) fit.drive++;
    if (c.mood === g.mood && c.drive === g.drive) fit.both++;
  }
  const top = Object.entries(seen).sort((a, b) => b[1] - a[1])[0];
  console.log(`${who.padEnd(9)} right ${mean(games.map((g) => g.right)).toFixed(1)}/${rules.GRADED}   score ${s[GAMES / 2]} (${s[GAMES / 10]} to ${s[GAMES * 0.9]})   hard questions ${mean(games.map((g) => g.levels[3] || 0)).toFixed(1)}   characters ${ranks.slice(1).map((r) => pct(r, 2 * GAMES)).join(' ')}   most common ${top[0]} ${pct(top[1], 2 * GAMES)}   items ${mean(games.map((g) => g.finds)).toFixed(1)}   rare ${pct(games.filter((g) => g.best === 1).length, GAMES)}   legendary ${pct(games.filter((g) => g.best === 2).length, GAMES)}`);
}
console.log(`the character matches the player's mood ${pct(fit.mood, fit.games)}, drive ${pct(fit.drive, fit.games)}, both ${pct(fit.both, fit.games)}`);
for (const rank of [1, 2, 3, 4]) for (const gender of ['m', 'f']) {
  const group = data.characters.filter((c) => c.rank === rank && c.g === gender), n = group.length;
  const sum = group.reduce((a, c) => a + (all[c.id] || 0), 0);
  console.log(`rank ${rank} ${gender} (${n}): ` + group.map((c) => `${c.id} ${pct(all[c.id] || 0, sum)}`).join('  '));
  for (const c of group) check((all[c.id] || 0) / sum > 0.35 / n && (all[c.id] || 0) / sum < 2.4 / n, `${c.id} is out of balance`);
}

// Someone who keeps playing: nothing comes back before its time.
const ROUNDS = 10;
for (const [who, know] of PLAYERS) for (let k = 0; k < 60; k++) {
  const gender = 'mf'[k % 2];
  const visit = { seen: {}, items: {} }, had = {}, asked = new Set(), people = new Set();
  for (let r = 1; r <= ROUNDS; r++) {
    const t = play(know, pace, visit), c = rules.pickCharacter(data.characters, t, gender, had);
    for (const q of t.asks) { check(!asked.has(q), `${who}: a question came back in ${ROUNDS} rounds: ${q}`); asked.add(q); }
    check(!people.has(c.id), `${who}: ${c.id} came back in ${ROUNDS} rounds`);
    people.add(c.id);
    had[c.id] = (had[c.id] || 0) + 1;
  }
}
if (problems.length) {
  console.error('\nProblems:\n - ' + [...new Set(problems)].join('\n - '));
  process.exit(1);
}
console.log(`\nOK: ${total} questions, ${data.items.length} items, ${data.characters.length} characters, ${ROUNDS} rounds with nothing repeated`);
