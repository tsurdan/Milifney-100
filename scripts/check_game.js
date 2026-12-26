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
for (const q of bank.mood) check(q.options.length === 4, `needs 4 options: ${q.text}`);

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
for (const f of ['b', 'c']) ['head', 'hand-r'].forEach((p) => layer(`${p}-${f}`));
for (const f of ['a', 'b', 'c', 'd']) ['lids', 'hand-l', 'hand-up'].forEach((p) => layer(`${p}-${f}`));
['body-plain-m', 'body-plain-f', 'arm-plain'].forEach(layer);
for (const c of data.characters) {
  [`head-${c.id}`, `body-${c.outfit}-${c.g}`, `arm-${c.outfit}`, `sign-${c.hold}`].forEach(layer);
  if (seated.includes(c.outfit)) layer(`scene-${c.outfit}`);
  check(['m', 'f'].includes(c.g) && ['a', 'c', 'd'].includes(c.face) && c.name && c.line, `${c.id}: a field is missing or wrong`);
  check(!c.post || data.links[c.post], `${c.id}: post not found`);
  check(fs.existsSync(path.join(root, `assets/game/share/${c.id}.jpg`)), `missing preview ${c.id}`);
  check(fs.existsSync(path.join(root, `_site/game/${c.id}/index.html`)), `missing share page ${c.id}`);
}

const play = (know, secs) => {
  const t = rules.newTally();
  const posts = [];
  t.levels = {};
  t.finds = 0;
  for (let at = 0; at < rules.ROUTE.length; at++) {
    const s = rules.draw(bank, things, t, at);
    if (s.q.post) posts.push(s.q.post);
    if (!s.subject) { rules.tell(t, s, Math.floor(Math.random() * (s.q.photos || s.q.options).length)); continue; }
    check(!tiers[s.q.item] || s.tier === tiers[s.q.item], `a special item without its frame: ${s.q.text}`);
    t.levels[s.q.level] = (t.levels[s.q.level] || 0) + 1;
    // harder questions are harder for everyone
    const right = Math.random() < know(s.q.level, s.q.answers ? 0.25 : 0.5);
    rules.mark(t, s, right, secs());
    if (right && s.q.item) { t.finds++; t.special = (t.special || 0) + (s.tier ? 1 : 0); }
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
const PLAYERS = [['guessing', knows(0, 0, 0)], ['casual', knows(0.5, 0.25, 0.1)], ['good', knows(0.8, 0.5, 0.25)], ['expert', knows(0.95, 0.8, 0.6)]];
const pct = (n, all) => `${(100 * n / all).toFixed(1).padStart(4)}%`;
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const all = {};
const near = {};
for (const [who, know] of PLAYERS) {
  const games = Array.from({ length: 6000 }, () => play(know, () => 3 + Math.random() * 10));
  const s = games.map(rules.total).sort((a, b) => a - b);
  const ranks = [0, 0, 0, 0, 0];
  for (const g of games) for (const gender of ['m', 'f']) {
    const c = rules.pickCharacter(data.characters, g, gender), key = c.rank + gender;
    if (gender === 'm') ranks[c.rank]++;
    if (data.characters.some((x) => x.rank === c.rank && x.g === gender && g.met[x.id])) { near.all = (near.all || 0) + 1; near.yes = (near.yes || 0) + (g.met[c.id] ? 1 : 0); }
    (all[key] = all[key] || {})[c.id] = (all[key][c.id] || 0) + 1;
  }
  console.log(`${who.padEnd(9)} right ${mean(games.map((g) => g.right)).toFixed(1)}/14   score ${s[3000]} (${s[600]} to ${s[5400]})   level 3 questions ${mean(games.map((g) => g.levels[3] || 0)).toFixed(1)}   characters ${ranks.slice(1).map((r) => pct(r, 6000)).join(' ')}   items ${mean(games.map((g) => g.finds)).toFixed(1)}   rare ${pct(games.filter((g) => g.best === 1).length, 6000)}   legendary ${pct(games.filter((g) => g.best === 2).length, 6000)}`);
}
for (const rank of [1, 2, 3, 4]) for (const g of ['m', 'f']) {
  const group = data.characters.filter((c) => c.rank === rank && c.g === g), count = all[rank + g];
  const sum = Object.values(count).reduce((a, b) => a + b, 0), n = group.length;
  console.log(`rank ${rank} ${g}: ` + group.map((c) => `${c.id} ${pct(count[c.id] || 0, sum)}`).join('  '));
  for (const c of group) check((count[c.id] || 0) / sum > 0.3 / n && (count[c.id] || 0) / sum < 2.4 / n, `${c.id} is out of balance`);
}
console.log(`players with a right answer about someone of their rank who then became that person: ${pct(near.yes, near.all)}`);
if (problems.length) {
  console.error('\nProblems:\n - ' + [...new Set(problems)].join('\n - '));
  process.exit(1);
}
console.log(`\nOK: ${total} questions, ${data.items.length} items, ${data.characters.length} characters`);
