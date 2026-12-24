/* Checks the built game: links and pictures exist, and every character is reachable.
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
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };
const layer = (name) => check(fs.existsSync(path.join(root, `assets/game/layers/${name}.webp`)), `missing layer ${name}`);

for (const kind of ['facts', 'claims', 'years', 'words']) {
  for (const q of bank[kind]) {
    const invented = kind === 'claims' && !q.real;
    if (invented) check(!q.post, `invented story links to a post: ${q.text}`);
    else if (q.year === 2026) check(/^https:/.test(q.source || ''), `2026 headline without a source: ${q.text}`);
    else check(data.links[q.post] && fs.existsSync(path.join(root, '_site', data.links[q.post], 'index.html')), `post not found: ${q.text}`);
    if (q.answers) check(new Set(q.answers).size === 4, `needs 4 different answers: ${q.text}`);
    if (q.item) check(items.includes(q.item), `unknown item ${q.item}: ${q.text}`);
    check(q.text.length <= 62, `too long: ${q.text}`);
  }
}
for (const q of [...bank.place, ...bank.mood]) check(q.options.length === 4, `needs 4 options: ${q.text}`);

items.forEach((i) => layer(`item-${i}`));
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

const RUNS = 40000;
const count = {};
let finds = 0;
for (let n = 0; n < RUNS; n++) {
  const know = Math.random();
  const t = rules.newTally();
  const route = rules.buildRoute(bank);
  check(new Set(route.map((s) => s.q.text)).size === route.length, 'a round repeats a question');
  for (const s of route) rules.score(t, s, s.q.options ? Math.floor(Math.random() * 4) : Math.random() < 0.3 + know * 0.6);
  check(t.asked === 7, `scored questions: ${t.asked}`);
  const c = rules.pickCharacter(data.characters, t);
  count[c.id] = (count[c.id] || 0) + 1;
  finds += Object.keys(rules.planFinds()).length;
}
for (const c of data.characters) {
  const pct = 100 * (count[c.id] || 0) / RUNS;
  check(pct > 2.5 && pct < 13, `${c.id} is out of balance`);
  console.log(`${pct.toFixed(1).padStart(5)}%  ${c.id}`);
}
if (problems.length) {
  console.error('\nProblems:\n - ' + [...new Set(problems)].join('\n - '));
  process.exit(1);
}
console.log(`\nOK: ${bank.facts.length + bank.claims.length + bank.years.length + bank.words.length} questions, about ${(finds / RUNS).toFixed(1)} finds per round`);
