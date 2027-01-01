/* Checks the built game: links and pictures exist, scoring holds, and every character is reachable.
 *
 *   jekyll build
 *   node scripts/check_game.js [the built site, if it is not in _site]
 *
 * Each kind of player is simulated in its own thread.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const root = path.join(__dirname, '..');
const site = isMainThread ? path.resolve(process.argv[2] || path.join(root, '_site')) : workerData.site;
const rules = require('../assets/game/game.js');

const html = fs.readFileSync(path.join(site, 'game/index.html'), 'utf8');
const data = JSON.parse(html.match(/<script type="application\/json" id="game-data">([\s\S]*?)<\/script>/)[1]);
const removed = Object.values(data.questions).concat([data.characters]).flat().filter((x) => !rules.active([x]).length).length;
// Removed in the admin panel: still in the files, but not in the game.
for (const kind of Object.keys(data.questions)) data.questions[kind] = rules.active(data.questions[kind]);
data.characters = rules.active(data.characters);
const bank = data.questions;
const stories = JSON.parse(fs.readFileSync(path.join(site, 'game/stories.json'), 'utf8'));
const slots = fs.readFileSync(path.join(root, 'assets/game/doll.js'), 'utf8').match(/var SLOTS = \{([\s\S]*?)\};/)[1];
const seated = [...fs.readFileSync(path.join(root, 'assets/game/doll.js'), 'utf8').match(/var SEATED = \{([\s\S]*?)\};/)[1].matchAll(/(\w+):/g)].map((m) => m[1]);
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
    else check(stories[q.post] && stories[q.post].t && stories[q.post].d, `no story behind "more details": ${q.text}`);
    if (!invented && q.year !== 2026) check(data.links[q.post] && fs.existsSync(path.join(site, data.links[q.post], 'index.html')), `post not found: ${q.text}`);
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
    check(!q.top || !tiers[q.item], `marked for the first round, but a question about a rare item comes only by luck: ${q.text}`);
    texts.add(q.text);
    total++;
  }
}
for (const p of bank.photos) {
  check(fs.existsSync(path.join(root, `assets/game/photos/${p.id}.webp`)), `missing picture ${p.id}`);
  check(data.links[p.post] && fs.existsSync(path.join(site, data.links[p.post], 'index.html')), `post not found: picture ${p.id}`);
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
for (const [name, c] of Object.entries(data.colors)) {
  // the cream captions must be readable on the wall (WCAG, large text)
  const light = (hex) => hex.match(/\w\w/g).map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  check((light('#fff8e8') + 0.05) / (light(c.wall) + 0.05) >= 3.5, `the wall of ${name} is too light for its captions`);
}
for (const f of ['a', 'b', 'c', 'd']) ['head', 'hand-r', 'lids', 'hand-l', 'hand-up'].forEach((p) => layer(`${p}-${f}`));
['body-plain-m', 'body-plain-f', 'arm-plain'].forEach(layer);
for (const c of data.characters) {
  [`head-${c.id}`, `body-${c.outfit}-${c.g}`, `arm-${c.outfit}`, `sign-${c.hold}`].forEach(layer);
  if (seated.includes(c.outfit)) layer(`scene-${c.outfit}`);
  check(data.colors[c.color] && !data.colors[c.color].night === c.rank < 4, `${c.id}: color ${c.color} is unknown, or for the other kind of card`);
  check(['m', 'f'].includes(c.g) && ['a', 'c', 'd'].includes(c.face) && c.name && c.line, `${c.id}: a field is missing or wrong`);
  check(['bold', 'social', 'careful', 'dreamer'].includes(c.mood) && ['lead', 'build', 'create', 'know'].includes(c.drive), `${c.id}: mood or drive is wrong`);
  check(!c.post || data.links[c.post], `${c.id}: post not found`);
  check(fs.existsSync(path.join(root, `assets/game/share/${c.id}.jpg`)), `missing preview ${c.id}`);
  check(fs.existsSync(path.join(site, `game/${c.id}/index.html`)), `missing share page ${c.id}`);
  check(c.rank < 3 || seated.includes(c.outfit), `${c.id} is rank ${c.rank} and must have a seat (SEATED in doll.js, rare.py and thrones.py)`);
}

const climb = { 1: [0, 0], 2: [0, 0], 3: [0, 0] }; // questions asked at each level, and how many really were of it

/* One round. visit: what an earlier visitor remembers between rounds, as in the browser. newcomer: the first round of a player. */
const play = (know, secs, visit, newcomer) => {
  const t = rules.newTally();
  const posts = [];
  t.levels = {};
  t.finds = 0;
  t.asks = [];
  t.top = 0;
  for (let at = 0; at < rules.ROUTE.length; at++) {
    const s = rules.draw(bank, things, t, at, visit && visit.seen, visit && visit.items, newcomer);
    check((at >= rules.GRADED) === ['mood', 'drive', 'photos'].includes(s.kind), 'the personal questions must come last');
    if (s.q.post) posts.push(s.q.post);
    if (visit) (s.q.photos ? s.q.photos.map((p) => p.id) : [s.q.text]).forEach((k) => { visit.seen[k] = (visit.seen[k] || 0) + 1; });
    // a special item not found yet gets a second chance, so its question may come back
    if (!s.q.photos && !(s.tier && visit && !visit.items[s.q.item])) t.asks.push(s.q.text);
    if (!s.subject) { rules.tell(t, s, Math.floor(Math.random() * (s.q.photos || s.q.options).length)); continue; }
    check(!tiers[s.q.item] || s.tier === tiers[s.q.item], `a special item without its frame: ${s.q.text}`);
    if (t.asked < 2 && !s.tier && !visit) check(s.q.level === 1, `a round must start easy: ${s.q.text}`);
    if (!s.tier && !visit) { climb[s.level][0]++; if (s.q.level === s.level) climb[s.level][1]++; }
    if (s.q.top) t.top++;
    (t.texts ||= []).push(s.q.text);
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

// The rules that the managers asked for: the group of the character is exactly by the score, and a legendary one is luck
// that grows with it; the help for whoever misses comes when it is needed, ends when it helped, and costs points.
const rankOf = (score) => (score < rules.RANKS[0] ? 1 : score < rules.RANKS[1] ? 2 : 3);
for (let s = 10; s <= 1000; s += 10) check(rules.legendary(s) > rules.legendary(s - 10) && rules.legendary(s) < 0.3, `the chance of a legendary character must grow with the score, and stay luck: ${s}`);
{
  const t = rules.newTally(), stop = (level) => ({ subject: 'land', place: 'land', kind: 'home', slot: '', tier: 0, level, q: {} });
  const answer = (right) => { const level = rules.stage(t); rules.mark(t, stop(level), right, 0); return level; };
  for (let i = 0; i < 6; i++) answer(true);
  const levels = [false, false, true, true].map(answer);
  check(levels.join() === '3,3,2,3', `two misses must bring one easier question, and a right answer must bring back the level: ${levels}`);
  const easy = rules.newTally();
  for (let i = 0; i < rules.GRADED; i++) rules.mark(easy, stop(1), true, 0);
  check(rules.total(easy) < 500 && rankOf(rules.total(easy)) < 3, `a round of easy questions only is worth too much: ${rules.total(easy)}`);
}

// chance of knowing an easy, medium and hard question; anyone else guesses
const knows = (...p) => (level, guess) => p[level - 1] + (1 - p[level - 1]) * guess;
const PLAYERS = [['guessing', knows(0, 0, 0)], ['casual', knows(0.65, 0.25, 0.1)], ['good', knows(0.85, 0.5, 0.25)], ['expert', knows(0.97, 0.8, 0.6)]];
const pace = () => 3 + Math.random() * 10;
const pct = (n, all) => `${(100 * n / all).toFixed(1).padStart(4)}%`;
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const GAMES = 8000;
const ROUNDS = 5; // the game lives for a few days, and most people play one to three rounds

/* One kind of player: many first rounds, and a few people who keep playing. */
function simulate([who, know]) {
  const all = {}, fit = { mood: 0, drive: 0, both: 0, games: 0 };
  const games = Array.from({ length: GAMES }, () => play(know, pace, null, true));
  // The first round is mostly the best questions, and still not the same few for everybody.
  const best = mean(games.map((g) => g.top)), often = {};
  for (const g of games) for (const x of g.texts) often[x] = (often[x] || 0) + 1;
  const [common, times] = Object.entries(often).sort((a, b) => b[1] - a[1])[0];
  check(best > rules.GRADED * 0.6, `${who}: only ${best.toFixed(1)} of the questions in a first round are marked top`);
  // (whoever only guesses gets easy questions all along, and there are fewer of those)
  check(who === 'guessing' || times / GAMES < 0.3, `${who}: ${pct(times, GAMES)} of the first rounds have the same question: ${common}`);
  const s = games.map(rules.total).sort((a, b) => a - b);
  const ranks = [0, 0, 0, 0, 0];
  const seen = {};
  for (const g of games) for (const gender of ['m', 'f']) {
    const c = rules.pickCharacter(data.characters, g, gender);
    const score = rules.total(g);
    check(c.rank === 4 || c.rank === rankOf(score), `${score} points and got ${c.id} (rank ${c.rank})`);
    check(c.g === gender, `the doll is ${gender} but the character is ${c.id}`);
    ranks[c.rank]++;
    seen[c.id] = (seen[c.id] || 0) + 1;
    all[c.id] = (all[c.id] || 0) + 1;
    fit.games++;
    if (c.mood === g.mood) fit.mood++;
    if (c.drive === g.drive) fit.drive++;
    if (c.mood === g.mood && c.drive === g.drive) fit.both++;
  }
  for (const l in climb) check(climb[l][1] / climb[l][0] > 0.95, `questions at level ${l} that are not of that level: ${climb[l]}`);
  const top = Object.entries(seen).sort((a, b) => b[1] - a[1])[0];
  const line = `${who.padEnd(9)} right ${mean(games.map((g) => g.right)).toFixed(1)}/${rules.GRADED}   score ${s[GAMES / 2]} (${s[GAMES / 10]} to ${s[GAMES * 0.9]})   top ${best.toFixed(1)}   same question ${pct(times, GAMES)}   hard questions ${mean(games.map((g) => g.levels[3] || 0)).toFixed(1)}   characters ${ranks.slice(1).map((r) => pct(r, 2 * GAMES)).join(' ')}   most common ${top[0]} ${pct(top[1], 2 * GAMES)}   items ${mean(games.map((g) => g.finds)).toFixed(1)}   rare ${pct(games.filter((g) => g.best === 1).length, GAMES)}   legendary ${pct(games.filter((g) => g.best === 2).length, GAMES)}`;
  // Someone who keeps playing: nothing comes back before its time.
  for (let k = 0; k < 60; k++) {
    const gender = 'mf'[k % 2];
    const visit = { seen: {}, items: {} }, had = {}, asked = new Set(), people = new Set();
    for (let r = 1; r <= ROUNDS; r++) {
      const t = play(know, pace, visit, r === 1), c = rules.pickCharacter(data.characters, t, gender, had);
      for (const q of t.asks) { check(!asked.has(q), `${who}: a question came back in ${ROUNDS} rounds: ${q}`); asked.add(q); }
      check(!people.has(c.id) || data.characters.every((x) => x.g !== gender || x.rank !== c.rank || people.has(x.id)), `${who}: ${c.id} came back before the others of the group`);
      people.add(c.id);
      had[c.id] = (had[c.id] || 0) + 1;
    }
  }
  return { line, all, fit, problems: [...new Set(problems)] };
}

if (!isMainThread) {
  problems.length = 0; // the main thread reports the files
  parentPort.postMessage(simulate(PLAYERS[workerData.player]));
} else {
  Promise.all(PLAYERS.map((_, player) => new Promise((resolve, reject) => {
    new Worker(__filename, { workerData: { player, site } }).once('message', resolve).once('error', reject);
  }))).then(summary);
}

function summary(results) {
  const all = {}, fit = { mood: 0, drive: 0, both: 0, games: 0 };
  for (const r of results) {
    console.log(r.line);
    problems.push(...r.problems);
    for (const id in r.all) all[id] = (all[id] || 0) + r.all[id];
    for (const k in fit) fit[k] += r.fit[k];
  }
  console.log(`the character matches the player's mood ${pct(fit.mood, fit.games)}, drive ${pct(fit.drive, fit.games)}, both ${pct(fit.both, fit.games)}`);
  for (const rank of [1, 2, 3, 4]) for (const gender of ['m', 'f']) {
    const group = data.characters.filter((c) => c.rank === rank && c.g === gender), n = group.length;
    const sum = group.reduce((a, c) => a + (all[c.id] || 0), 0);
    console.log(`rank ${rank} ${gender} (${n}): ` + group.map((c) => `${c.id} ${pct(all[c.id] || 0, sum)}`).join('  '));
    for (const c of group) check((all[c.id] || 0) / sum > 0.3 / n && (all[c.id] || 0) / sum < 2.4 / n, `${c.id} is out of balance`);
  }

  if (problems.length) {
    console.error('\nProblems:\n - ' + [...new Set(problems)].join('\n - '));
    process.exit(1);
  }
  const marked = ['questions', 'characters'].map((f) => (fs.readFileSync(path.join(root, `_data/game_${f}.yml`), 'utf8').match(/^(?!#).*\boff"?: true/gm) || []).length).reduce((a, b) => a + b);
  if (marked !== removed) { console.error(`${marked} are marked as removed in _data, but the built game sees ${removed}`); process.exit(1); }
  console.log(`\nOK: ${total} questions, ${data.items.length} items, ${data.characters.length} characters, ${ROUNDS} rounds with nothing repeated${removed ? `. Removed by the admins: ${removed}` : ''}`);
}
