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
const items = [...slots.matchAll(/(\w+): '/g)].map((m) => m[1]);
const tiers = Object.fromEntries(data.items.map((i) => [i.id, i.tier]));
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };
const layer = (name) => check(fs.existsSync(path.join(root, `assets/game/layers/${name}.webp`)), `missing layer ${name}`);

const texts = new Set();
let total = 0;
for (const kind of ['facts', 'claims', 'years', 'words', 'quotes', 'gaps', 'why']) {
  for (const q of bank[kind]) {
    const invented = kind === 'claims' && !q.real;
    if (invented) check(!q.post, `invented story links to a post: ${q.text}`);
    else if (q.year === 2026) check(/^https:/.test(q.source || ''), `2026 headline without a source: ${q.text}`);
    else check(data.links[q.post] && fs.existsSync(path.join(root, '_site', data.links[q.post], 'index.html')), `post not found: ${q.text}`);
    check([1, 2, 3].includes(q.level), `needs a level: ${q.text}`);
    if (kind === 'gaps') check(q.text.split('___').length === 2, `needs one ___: ${q.text}`);
    if (q.answers) check(!/^כמה |^בן כמה/.test(q.text) && !/^[\d,.%]+$/.test(q.answers[0]), `asks for a bare number: ${q.text}`);
    if (q.answers) check(new Set(q.answers).size === 4, `needs 4 different answers: ${q.text}`);
    (q.answers || []).forEach((a) => check(a.length <= 27, `answer too long for its button: ${a}`));
    if (q.item) check(tiers[q.item] === 0, `not an ordinary item ${q.item}: ${q.text}`);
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
for (const q of bank.mood) check(q.options.length === 4, `needs 4 options: ${q.text}`);

items.forEach((i) => {
  layer(`item-${i}`);
  check(fs.existsSync(path.join(root, `assets/game/items/${i}.webp`)), `missing portrait ${i}`);
  check(i in tiers, `${i} is missing from game_items.yml`);
});
for (const i of data.items) {
  check(items.includes(i.id), `${i.id} has no slot in doll.js`);
  if (i.tier) check(data.links[i.post], `${i.id}: post not found`);
}
for (const f of ['a', 'b', 'c', 'd']) ['head', 'lids', 'hand-l', 'hand-r', 'hand-up'].forEach((p) => layer(`${p}-${f}`));
for (const c of [{ id: 'plain' }, ...data.characters]) {
  ['m', 'f'].forEach((g) => layer(`body-${c.id}-${g}`));
  layer(`arm-${c.id}`);
  if (c.id === 'plain') continue;
  layer(`hat-${c.id}`);
  layer(`sign-${c.id}`);
  for (const g of ['m', 'f']) {
    check(fs.existsSync(path.join(root, `assets/game/share/${c.id}-${g}.jpg`)), `missing preview ${c.id}-${g}`);
    check(fs.existsSync(path.join(root, `_site/game/${c.id}-${g}/index.html`)), `missing share page ${c.id}-${g}`);
  }
}

const play = (know, secs) => {
  const route = rules.buildRoute(bank);
  const t = rules.newTally(route);
  const posts = route.map((s) => s.q.post).filter(Boolean);
  check(new Set(posts).size === posts.length, 'a round repeats a story');
  t.best = 0;
  for (const s of route) {
    if (s.subject) {
      const right = Math.random() < know;
      rules.mark(t, s, right, secs());
      if (right) t.best = Math.max(t.best, rules.luck(t.streak, t.best));
    }
    else rules.tell(t, s, Math.floor(Math.random() * 4));
  }
  check(t.asked === 12, `scored questions: ${t.asked}`);
  return t;
};
check(rules.total(play(1, () => 0)) === 1000, 'a perfect round must be 1,000');
check(rules.total(play(0, () => 5)) === 0, 'no right answers must be 0');

const RUNS = 30000;
const count = {};
let finds = 0;
for (let n = 0; n < RUNS; n++) {
  const c = rules.pickCharacter(data.characters, play(0.25 + Math.random() * 0.7, () => 2 + Math.random() * 14));
  count[c.id] = (count[c.id] || 0) + 1;
  finds += Object.keys(rules.planFinds()).length;
}
for (const c of data.characters) {
  const pct = 100 * (count[c.id] || 0) / RUNS;
  check(pct > 2.5 && pct < 13, `${c.id} is out of balance`);
  console.log(`${pct.toFixed(1).padStart(5)}%  ${c.id}`);
}
for (const [who, know] of [['guessing', 0.33], ['casual', 0.5], ['good', 0.7], ['expert', 0.9]]) {
  const games = Array.from({ length: 6000 }, () => play(know, () => 3 + Math.random() * 9));
  const s = games.map(rules.total).sort((a, b) => a - b);
  const share = (tier) => (100 * games.filter((g) => g.best === tier).length / games.length).toFixed(1).padStart(4);
  console.log(`${who.padEnd(9)} typical score ${s[3000]}  (${s[600]} to ${s[5400]})   rare ${share(1)}%   legendary ${share(2)}%`);
}
if (problems.length) {
  console.error('\nProblems:\n - ' + [...new Set(problems)].join('\n - '));
  process.exit(1);
}
console.log(`\nOK: ${total} questions, about ${(finds / RUNS).toFixed(1)} finds per round`);
