import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { load as loadYaml } from 'js-yaml';
import { adminRoute } from '../src/admin.js';
import { keyOf, logRound as logFull, parseRound, shortage, writeCharacter, writeQuestion } from '../src/game.js';

const logRound = async (...a) => (await logFull(...a)).status;
import worker from '../src/index.js';

const repo = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8').replace(/\r\n/g, '\n');
const QUESTIONS = read('_data/game_questions.yml');
const CHARACTERS = read('_data/game_characters.yml');
const rules = createRequire(import.meta.url)('../../assets/game/game.js');

/** D1's interface over a real SQLite, in memory. */
function fakeD1() {
  const db = new DatabaseSync(':memory:');
  const prepare = (sql) => {
    let args = [];
    const run = () => ({ results: db.prepare(sql).all(...args).map((r) => ({ ...r })) });
    const statement = { bind: (...a) => { args = a; return statement; }, run: async () => run(), runNow: run };
    return statement;
  };
  return { prepare, batch: async (list) => list.map((s) => s.runNow()), rows: () => db.prepare('SELECT * FROM rounds').all() };
}

const ORIGIN = 'https://milifney100.com';
const ID = '3f0c8f9e-1d2b-4c3d-8e4f-5a6b7c8d9e0f';
const answers = (n, right = 1) => Array.from({ length: n }, (_, i) => [keyOf(`q${i}`), 1, right, 4.2, right ? 0 : 2]);
const round = (extra = {}) => ({ id: ID, nth: 1, gender: 'f', mobile: true, from: 'www.facebook.com', answers: [], ...extra });
const finished = (extra = {}) => round({ answers: answers(12), done: true, score: 640, character: 'golda', mood: 'bold', drive: 'lead', photo: 'grapes', ...extra });
const send = (body, headers = {}) => new Request('https://worker.test/game/log', {
  method: 'POST', headers: { Origin: ORIGIN, 'CF-Connecting-IP': Math.random().toString(), ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body),
});

describe('recording a round', () => {
  it('names a question exactly as the game does', () => {
    for (const q of loadYaml(QUESTIONS).facts) assert.equal(keyOf(q.text), rules.keyOf(q.text));
  });

  it('refuses what the game would never send', () => {
    const bad = ['', '[]', 'null', round({ id: 'x' }), round({ nth: 0 }), round({ gender: 'x' }), round({ answers: answers(13) }), round({ answers: [['x', 1, 1, 1, 1]] }),
      round({ answers: [[keyOf('a'), 1, 1, 999, 1]] }), finished({ score: 1001 }), finished({ character: '<b>' }), finished({ mood: 'x' }), finished({ answers: answers(3) })];
    for (const b of bad) assert.equal(parseRound(typeof b === 'string' ? b : JSON.stringify(b)), null, JSON.stringify(b));
    assert.equal(parseRound(JSON.stringify(round({ from: '<script>' }))).row.source, '');
  });

  it('keeps one row per round, which only moves forward, and no address', async () => {
    const env = { CORS_ORIGIN: ORIGIN, GAME_DB: fakeD1() };
    for (const body of [round(), round({ answers: answers(5) }), finished(), round({ answers: answers(5) }), finished()]) {
      assert.equal(await logRound(send(body, { 'CF-Connecting-IP': '203.0.113.9' }), env), body.done ? 200 : 204);
    }
    const rows = env.GAME_DB.rows();
    assert.equal(rows.length, 1);
    assert.deepEqual([rows[0].answered, rows[0].done, rows[0].score, rows[0].source], [12, 1, 640, 'facebook.com']);
    assert.doesNotMatch(JSON.stringify(rows), /203\.0\.113/);
  });

  it('is limited: by origin, size and pace, and works without a database', async () => {
    const env = { CORS_ORIGIN: ORIGIN };
    assert.equal(await logRound(send(round(), { Origin: 'https://evil.example' }), env), 403);
    assert.equal(await logRound(send('x'.repeat(5000)), env), 413);
    assert.equal((await worker.fetch(send(round()), env)).status, 204);
    const codes = [];
    for (let i = 0; i < 25; i++) codes.push(await logRound(send(round(), { 'CF-Connecting-IP': 'same' }), env, 1_800_000_000_000));
    assert.equal(codes.filter((c) => c === 429).length, 5);
  });
});

describe('comparing a round with everybody', () => {
  const sum = { land: [3, 4], culture: [1, 2], world: [2, 2], sense: [2, 4], streak: 5, finds: 2 };

  const id = (n) => ID.slice(0, -2) + String(n).padStart(2, '0');

  it('reads what a finished round is compared by, and refuses a strange one', () => {
    assert.deepEqual(parseRound(JSON.stringify(finished({ sum }))).results, { score: 64, speed: 42, streak: 12, finds: 2, land: 75, culture: 50, world: 100, sense: 50 });
    assert.deepEqual(parseRound(JSON.stringify(finished())).results, { score: 64, speed: 42, streak: 12 });
    assert.equal(parseRound(JSON.stringify(round())).results, null);
    for (const bad of [{ ...sum, land: [5, 4] }, { ...sum, streak: 13 }, { ...sum, world: [1] }, { ...sum, finds: -1 }]) assert.equal(parseRound(JSON.stringify(finished({ sum: bad }))), null);
  });

  it('answers a finished round with how all the others did, at once', async () => {
    const env = { CORS_ORIGIN: ORIGIN, GAME_DB: fakeD1() };
    const first = await logFull(send(finished({ id: id(1), sum })), env);
    assert.equal(first.status, 200);
    assert.deepEqual(Object.keys(first.body).sort(), ['culture', 'finds', 'land', 'score', 'sense', 'speed', 'streak', 'world']);
    assert.deepEqual(first.body.score, {}); // nobody else yet
    await logFull(send(finished({ id: id(2), score: 300, sum: { ...sum, land: [1, 4], culture: [1, 1] } })), env);
    const third = (await logFull(send(finished({ id: id(3), sum })), env)).body;
    assert.deepEqual([third.score, third.land, third.culture], [{ 64: 1, 30: 1 }, { 75: 1, 25: 1 }, { 50: 1 }]);
    const resp = await worker.fetch(send(finished({ id: id(4), sum })), env);
    assert.equal(resp.status, 200);
    assert.deepEqual((await resp.json()).score, { 64: 2, 30: 1 });
  });

  it('counts a round once, when it is finished, and starts again after the counts were deleted', async () => {
    const env = { CORS_ORIGIN: ORIGIN, GAME_DB: fakeD1() };
    assert.equal((await logFull(send(round({ id: id(1), answers: answers(5) })), env)).body, undefined);
    for (let i = 0; i < 3; i++) assert.deepEqual((await logFull(send(finished({ id: id(1), sum })), env)).body.score, {});
    assert.deepEqual((await logFull(send(finished({ id: id(2), sum })), env)).body.score, { 64: 1 });
    await env.GAME_DB.prepare('DELETE FROM tallies').run();
    assert.deepEqual((await logFull(send(finished({ id: id(3), sum })), env)).body.score, {});
  });

  it('prefers what says more about the player, and varies the lines', () => {
    const t = rules.newTally();
    Object.assign(t, { asked: 12, right: 7, seconds: 60, longest: 4, marks: { land: [4, 4], culture: [3, 3], world: [2, 2] } });
    t.raw = 1; while (rules.total(t) < 500) t.raw++;
    const beats = (share) => ({ 0: share, 100: 100 - share });
    const lines = (score, land, more = {}) => rules.highlights(t, { score: beats(score), land: beats(land), ...more }, 'm');
    const all = (n) => `אתה טוב מ-${n}% מהשחקנים!`, land = (n) => `אתה טוב מ-${n}% מהשחקנים בקטגוריית ארץ ישראל!`;
    assert.deepEqual(lines(76, 80).slice(0, 2), [all(76), land(80)]);
    assert.deepEqual(lines(76, 90).slice(0, 2), [land(90), all(76)]);
    assert.equal(lines(70, 40, { speed: { 90: 80, 10: 20 } })[0], all(70)); // not the 80% in speed
    // one subject, and then something else, although two more subjects have a higher share
    assert.deepEqual(lines(60, 85, { culture: beats(84), world: beats(83), streak: { 1: 75, 9: 25 } }), [land(85), 'רצף של 4 תשובות נכונות: ארוך יותר משל 75% מהשחקנים!', 'אתה טוב מ-84% מהשחקנים בקטגוריית תרבות ורוח!']);
  });

  it('the game finds the best of a round, and always something', () => {
    const t = rules.newTally();
    Object.assign(t, { asked: 12, right: 7, raw: 400, seconds: 60, longest: 4, marks: { land: [4, 4], culture: [1, 3], world: [1, 2], sense: [1, 3] }, found: { train: true } });
    const crowd = { land: { 50: 80, 100: 20 }, score: { 20: 60, 60: 40 }, speed: { 80: 100 }, streak: { 1: 90, 6: 10 } };
    const lines = rules.highlights(t, crowd, 'f');
    assert.equal(lines[0], 'ענית מהר יותר מ-99% מהשחקנים!'); // far ahead, so it is first although speed is worth less
    assert.ok(lines.includes('את טובה מ-80% מהשחקנים בקטגוריית ארץ ישראל!'), lines);
    assert.ok(lines.indexOf('רצף של 4 תשובות נכונות: ארוך יותר משל 90% מהשחקנים!') < lines.indexOf('את טובה מ-80% מהשחקנים בקטגוריית ארץ ישראל!'));
    assert.equal(rules.highlights(t, null, 'm')[0], '4 מתוך 4 בקטגוריית ארץ ישראל. מושלם!');
    const nothing = rules.newTally();
    Object.assign(nothing, { asked: 12, seconds: 240, marks: { land: [0, 6], sense: [0, 6] } });
    assert.deepEqual(rules.highlights(nothing, crowd, 'm'), ['גילית 12 סיפורים אמיתיים מ-1926.']);
    // few players to compare with: no shares at all
    assert.ok(rules.highlights(t, { land: { 50: 10 } }, 'f').every((l) => !l.includes('%')));
  });
});

describe('statistics', () => {
  it('the database is bound under the name the code looks for', () => {
    assert.match(read('newsletter-worker/wrangler.toml'), /^binding = "GAME_DB"$/m);
  });

  it('needs an admin', async () => {
    for (const path of ['stats', 'data', 'save']) {
      const resp = await worker.fetch(new Request(`https://worker.test/admin/game/${path}`, { method: 'POST', body: '{}' }), { CORS_ORIGIN: ORIGIN });
      assert.equal(resp.status, 401);
    }
  });

  it('says so when there is no database', async () => {
    assert.deepEqual(await adminRoute('/admin/game/stats')({}, {}), { success: true, connected: false });
  });

  it('adds up rounds, days, drop-off and questions', async () => {
    const env = { CORS_ORIGIN: ORIGIN, GAME_DB: fakeD1() };
    const id = (n) => ID.slice(0, -1) + n;
    await logRound(send(finished({ id: id(1) })), env);
    await logRound(send(finished({ id: id(2), nth: 2, score: 1000, answers: answers(12, 0), from: '' })), env);
    await logRound(send(round({ id: id(3), answers: answers(3) })), env);
    const s = await adminRoute('/admin/game/stats')({}, env);
    assert.deepEqual([s.total.started, s.total.done, s.total.newcomers, s.total.score], [3, 2, 2, 820]);
    assert.deepEqual(s.left, [{ name: 3, n: 1 }]);
    assert.deepEqual(s.scores.map((x) => x.name).sort(), [6, 9]);
    assert.deepEqual(s.sources.find((x) => x.name === 'direct').n, 1);
    const q0 = s.questions.find((q) => q.key === keyOf('q0'));
    assert.deepEqual([q0.n, q0.correct, q0.c0, q0.c2, q0.late, q0.seconds], [3, 2, 2, 1, 0, 4.2]);
  });

  it('nothing yet: zeros, not an error', async () => {
    const s = await adminRoute('/admin/game/stats')({}, { GAME_DB: fakeD1() });
    assert.deepEqual([s.connected, s.total.started, s.total.score, s.questions], [true, 0, null, []]);
  });

  it('whoever left and came back is counted once, as they ended', async () => {
    const env = { CORS_ORIGIN: ORIGIN, GAME_DB: fakeD1() };
    for (const body of [round({ answers: answers(3) }), round({ answers: answers(5, 0) }), round({ answers: answers(2) }), finished(), finished()]) await logRound(send(body), env);
    const s = await adminRoute('/admin/game/stats')({}, env);
    const once = { CORS_ORIGIN: ORIGIN, GAME_DB: fakeD1() };
    await logRound(send(finished()), once);
    assert.deepEqual(s, await adminRoute('/admin/game/stats')({}, once));
    assert.deepEqual([s.total.started, s.total.done, s.left], [1, 1, []]);
  });
});

describe('writing the files', () => {
  it('rewriting any question or character as it is changes no data and no comment', () => {
    const bank = loadYaml(QUESTIONS);
    let text = QUESTIONS;
    for (const kind of Object.keys(bank)) bank[kind].forEach((q, i) => { text = writeQuestion(text, kind, i, q); });
    assert.deepEqual(loadYaml(text), bank);
    const comments = (s) => s.split('\n').filter((l) => /^\s*#|^$/.test(l));
    assert.deepEqual(comments(text), comments(QUESTIONS));

    const cast = loadYaml(CHARACTERS);
    let people = CHARACTERS;
    for (const c of cast) people = writeCharacter(people, c);
    assert.deepEqual(loadYaml(people), cast);
    assert.deepEqual(comments(people), comments(CHARACTERS));
  });

  it('the game as it is has enough of everything', () => {
    assert.deepEqual(shortage(loadYaml(QUESTIONS), loadYaml(CHARACTERS)), []);
  });
});

describe('saving (GitHub mocked)', () => {
  const realFetch = globalThis.fetch;
  let committed;
  beforeEach(() => {
    committed = {};
    const blobs = [];
    globalThis.fetch = async (url, init = {}) => {
      const path = decodeURIComponent(new URL(url).pathname.replace('/repos/tsurdan/Milifney-100', ''));
      const json = (d) => new Response(JSON.stringify(d));
      const body = init.body ? JSON.parse(init.body) : null;
      if (path.startsWith('/contents/')) return new Response(read(path.slice(10)));
      if (path === '/git/trees/main') return json({ tree: [{ path: '_posts', sha: 'game-posts' }] });
      if (path === '/git/trees/game-posts') return json({ tree: [{ path: '2026-01-01-1234567890123456.md' }] });
      if (path === '/git/blobs') { blobs.push(body.content); return json({ sha: String(blobs.length - 1) }); }
      if (path === '/git/trees') { body.tree.forEach((t) => { committed[t.path] = blobs[t.sha]; }); return json({ sha: 't' }); }
      if (path === '/git/ref/heads/main') return json({ object: { sha: 'head' } });
      if (path === '/git/commits/head') return json({ tree: { sha: 'base' } });
      return json({ sha: 'c' });
    };
  });
  afterEach(() => { globalThis.fetch = realFetch; });

  const save = (...changes) => adminRoute('/admin/game/save')({ changes }, {});
  const first = () => loadYaml(QUESTIONS).facts[0];

  it('edits, removes, returns and adds, in one commit', async () => {
    const q = first();
    await save(
      { type: 'question', kind: 'facts', key: keyOf(q.text), value: { ...q, text: 'שאלה "חדשה": מה?', off: true } },
      { type: 'question', kind: 'claims', key: null, value: { text: 'ידיעה: שלא הייתה # באמת', topic: 'world', level: 1, real: false } },
      { type: 'question', kind: 'facts', key: null, value: { text: 'מה קרה?', topic: 'city', level: 2, answers: ['א', 'ב', 'ג', 'ד'], post: 'https://milifney100.com/1926/01/01/1234567890123456/' } },
      { type: 'character', id: 'monet', value: { ...loadYaml(CHARACTERS).find((c) => c.id === 'monet'), off: true } });
    const bank = loadYaml(committed['_data/game_questions.yml']);
    assert.deepEqual([bank.facts[0].text, bank.facts[0].off, bank.facts[0].post], ['שאלה "חדשה": מה?', true, q.post]);
    assert.deepEqual(bank.claims.at(-1), { text: 'ידיעה: שלא הייתה # באמת', topic: 'world', level: 1, real: false });
    assert.equal(bank.facts.at(-1).post, '2026-01-01-1234567890123456');
    assert.equal(loadYaml(committed['_data/game_characters.yml']).find((c) => c.id === 'monet').off, true);
    // Jekyll (YAML 1.1) would read a bare off as false, and the question would stay in the game
    for (const text of Object.values(committed)) { assert.match(text, /"off": true/); assert.doesNotMatch(text, /[\s,]off: /); }
    const before = QUESTIONS.split('\n'), after = new Set(committed['_data/game_questions.yml'].split('\n'));
    assert.ok(before.filter((l) => !after.has(l)).length <= 1);
  });

  it('refuses what would break the game', async () => {
    const q = first(), key = keyOf(q.text);
    const edit = (value) => save({ type: 'question', kind: 'facts', key, value: { ...q, ...value } });
    const person = loadYaml(CHARACTERS)[0];
    await assert.rejects(edit({ answers: ['א', 'א', 'ב', 'ג'] }), { status: 400 });
    await assert.rejects(edit({ answers: ['א'.repeat(28), 'א', 'ב', 'ג'] }), { status: 400 });
    await assert.rejects(edit({ text: 'כמה אנשים היו שם?' }), { status: 400 });
    await assert.rejects(edit({ text: loadYaml(QUESTIONS).facts[1].text }), { status: 400 });
    await assert.rejects(edit({ post: '999999999999999' }), { status: 400 });
    await assert.rejects(save({ type: 'question', kind: 'facts', key: '00000000', value: q }), { status: 409 });
    await assert.rejects(save({ type: 'question', kind: 'years', key: null, value: { text: 'כותרת', topic: 'world', level: 1, year: 2026, source: 'javascript:alert(1)' } }), { status: 400 });
    await assert.rejects(save({ type: 'character', id: person.id, value: { ...person, color: 'x' } }), { status: 400 });
    await assert.rejects(save(...loadYaml(QUESTIONS).mood.map((m) => ({ type: 'question', kind: 'mood', key: keyOf(m.text), value: { ...m, off: true } }))), { status: 400 });
    assert.deepEqual(committed, {});
  });
});
