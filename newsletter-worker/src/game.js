/**
 * The game (/game/): anonymous statistics, and editing its questions and characters.
 *
 * Public:
 *   POST /game/log          one record per round, sent once by assets/game/game.js (see logRound). For a finished round the
 *                           answer is how the others did (see others), so the player can see what they are good at.
 * Admin (behind requireAdmin, see index.js):
 *   /admin/game/stats       everything the dashboard shows
 *   /admin/game/data        the questions, characters, colours and items, as they are in the repo now
 *   /admin/game/save        { changes: [...] } -> one commit with all of them
 *
 * Statistics live in D1 (binding GAME_DB). Without the binding the game and the editing work as usual, and
 * nothing is recorded. No IP address, no name and no lasting identifier of a player is ever stored.
 *
 * Editing rewrites only the lines of the question or character that changed, so the comments and the order of the
 * YAML files stay. "Removing" is `"off": true`: it can be undone, and shared links keep working.
 */

import { load as loadYaml } from 'js-yaml';
import { HttpError } from './errors.js';
import { commitFiles, findPostFile, readFile } from './github.js';

const QUESTIONS = '_data/game_questions.yml';
const CHARACTERS = '_data/game_characters.yml';
const COLORS = '_data/game_colors.yml';
const ITEMS = '_data/game_items.yml';

const MOODS = ['bold', 'social', 'careful', 'dreamer'];
const DRIVES = ['lead', 'build', 'create', 'know'];
const PLACES = ['land', 'city', 'world', 'spirit'];
const TOPICS = ['world', 'yishuv', 'city', 'spirit'];
const GRADED = ['facts', 'claims', 'years', 'words', 'quotes', 'why'];
const WITH_ANSWERS = ['facts', 'words', 'quotes', 'why'];
const PERSONAL = ['mood', 'drive'];
const SUBJECTS = ['land', 'culture', 'world', 'sense']; // the subjects of a round, as in assets/game/game.js
const KINDS = [...GRADED, ...PERSONAL, 'photos'];

// ─── statistics: recording ─────────────────────────────────────────────────────

const MAX_LOG_BYTES = 4000;
const ROUND_LENGTH = 13;
const SHORTEST = 12; // of a finished round: pages that were open before the game grew
const PER_MINUTE = 20;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS rounds (
    id TEXT PRIMARY KEY, day TEXT NOT NULL, nth INTEGER NOT NULL, gender TEXT NOT NULL, mobile INTEGER NOT NULL, source TEXT NOT NULL,
    answered INTEGER NOT NULL, correct INTEGER NOT NULL, done INTEGER NOT NULL,
    score INTEGER, character TEXT, mood TEXT, drive TEXT, photo TEXT, answers TEXT NOT NULL) WITHOUT ROWID`, // no separate index for the id: each round is two written rows, not three
  'DROP INDEX IF EXISTS rounds_day', // from an earlier version
  // the whole game in one row: how many times each thing happened (see countsOf)
  'CREATE TABLE IF NOT EXISTS tallies (id INTEGER PRIMARY KEY, data TEXT NOT NULL)',
];
const ready = new WeakSet();

async function database(env) {
  if (!env.GAME_DB) return null;
  if (!ready.has(env.GAME_DB)) {
    await env.GAME_DB.batch(SCHEMA.map((sql) => env.GAME_DB.prepare(sql)));
    ready.add(env.GAME_DB);
  }
  return env.GAME_DB;
}

const dayOf = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(ms);
const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const slug = (v) => typeof v === 'string' && /^[a-z0-9_-]{1,40}$/.test(v);

/** Checks a record from the browser and returns the row to store, or null. Exported for tests. */
export function parseRound(raw) {
  let r;
  try { r = JSON.parse(raw); } catch { return null; }
  if (!r || typeof r !== 'object' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(r.id)) return null;
  if (!whole(r.nth, 1, 1e6) || !['m', 'f'].includes(r.gender) || !Array.isArray(r.answers) || r.answers.length > ROUND_LENGTH) return null;
  // [question, level, right, seconds, which answer was picked: its place in the file, or -1 when the time ran out]
  const fine = r.answers.every((a) => Array.isArray(a) && a.length === 5 && /^[0-9a-f]{8}$/.test(a[0]) && whole(a[1], 1, 3) &&
    whole(a[2], 0, 1) && typeof a[3] === 'number' && a[3] >= 0 && a[3] <= 60 && whole(a[4], -1, 3));
  if (!fine) return null;
  const done = r.done === true; // a round asks about two of the three: mood, drive and the picture
  const s = done && r.sum && typeof r.sum === 'object' ? r.sum : null;
  const mark = (m) => m === undefined || Array.isArray(m) && m.length === 2 && whole(m[1], 1, ROUND_LENGTH) && whole(m[0], 0, m[1]);
  if (s && !(SUBJECTS.every((k) => mark(s[k])) && whole(s.streak, 0, ROUND_LENGTH) && whole(s.finds, 0, ROUND_LENGTH))) return null;
  if (done && !(r.answers.length >= SHORTEST && whole(r.score, 0, 1000) && slug(r.character) && (!r.mood || MOODS.includes(r.mood)) && (!r.drive || DRIVES.includes(r.drive)) && (!r.photo || slug(r.photo)))) return null;
  const row = {
    id: r.id, nth: r.nth, gender: r.gender, mobile: r.mobile ? 1 : 0,
    source: typeof r.from === 'string' && /^[a-z0-9.-]{1,80}$/i.test(r.from) ? r.from.toLowerCase().replace(/^www\./, '') : '',
    answered: r.answers.length, correct: r.answers.filter((a) => a[2]).length, done: done ? 1 : 0,
    score: done ? r.score : null, character: done ? r.character : null, mood: done && r.mood || null, drive: done && r.drive || null, photo: done && r.photo || null,
    answers: JSON.stringify(r.answers),
  };
  return { row, results: done ? resultsOf(r, s) : null };
}

/**
 * What a finished round is compared by: { score: 64, speed: 42, streak: 5, land: 75, ... }.
 * score: points / 10. speed: tenths of a second for an answer, on average. streak: right answers in a row.
 * finds: items found. A subject: the share of right answers in it, in percents, when it had at least two.
 * The same measures as compliment() in assets/game/game.js.
 */
function resultsOf(r, s) {
  let run = 0, longest = 0;
  for (const a of r.answers) { run = a[2] ? run + 1 : 0; longest = Math.max(longest, run); }
  const results = { score: Math.floor(r.score / 10), speed: Math.round(10 * r.answers.reduce((t, a) => t + a[3], 0) / r.answers.length), streak: longest };
  if (s) {
    results.finds = s.finds;
    for (const k of SUBJECTS) if (s[k] && s[k][1] > 1) results[k] = Math.round(100 * s[k][0] / s[k][1]);
  }
  return results;
}

// Only in the memory of this Worker, for a minute: a brake on floods, not a record of anybody.
let recent = { minute: 0, counts: new Map() };
function tooMany(address, now) {
  const minute = Math.floor(now / 60000);
  if (recent.minute !== minute) recent = { minute, counts: new Map() };
  const n = (recent.counts.get(address) || 0) + 1;
  recent.counts.set(address, n);
  return n > PER_MINUTE;
}

/** The game never waits for this and never shows an error. Returns a status, and for a finished round also how the others did. */
export async function logRound(request, env, now = Date.now()) {
  const [status, body] = await record(request, env, now);
  return { status, body };
}

async function record(request, env, now) {
  if (request.headers.get('Origin') !== env.CORS_ORIGIN) return [403];
  if (Number(request.headers.get('Content-Length')) > MAX_LOG_BYTES) return [413];
  if (tooMany(request.headers.get('CF-Connecting-IP') || '', now)) return [429];
  const raw = await request.text();
  if (raw.length > MAX_LOG_BYTES) return [413];
  const parsed = parseRound(raw);
  if (!parsed) return [400];
  const { row, results } = parsed, counts = countsOf(row, results);
  const db = await database(env);
  if (!db) return [204];
  const values = { id: row.id, day: dayOf(now), ...row };
  const names = Object.keys(values);
  // Someone who left in the middle and came back to the same open page sends the round again. It only moves forward, what
  // was counted for its first part is taken back, and once it is finished it stays as it is.
  const old = (await db.prepare('SELECT * FROM rounds WHERE id = ?').bind(row.id).run()).results[0];
  const fresh = !old || !old.done && row.answered >= old.answered;
  if (!fresh && !row.done) return [204];
  if (fresh && old) for (const [k, n] of Object.entries(countsOf(old))) counts[k] = (counts[k] || 0) - n;
  const saved = await db.batch(fresh ? [
    db.prepare(`INSERT OR REPLACE INTO rounds (${names.join(', ')}) VALUES (${names.map(() => '?').join(', ')})`).bind(...Object.values(values)),
    db.prepare("INSERT OR IGNORE INTO tallies (id, data) VALUES (1, '{\"vs\":{}}')"),
    addition(db, counts),
  ] : [db.prepare("SELECT json_extract(data, '$.vs') AS vs FROM tallies WHERE id = 1")]);
  if (!row.done) return [204];
  return [200, others(JSON.parse(saved.at(-1).results[0]?.vs || '{}'), results)];
}

// ─── statistics: the counts ────────────────────────────────────────────────────
// One row holds the counts of the whole game: { "done": 812, "character:golda": 31, "q:1a2b3c4d:c0": 77, "vs": { "score:64": 12 } }.
// "vs" is what players are compared by. It is small, and the only part the end of a round reads: going over all of it
// for every player would take longer than the free plan allows.
// A round adds its own part when it is stored, in one written row, and nothing ever goes over the old rounds again:
// neither the end of a round nor the admin panel. The full rounds stay in `rounds`, for whatever was not counted.

const MEASURES = ['score', 'speed', 'streak', 'finds', ...SUBJECTS]; // what players are compared by

/** What one round adds. Only whole numbers, so nothing drifts: seconds are counted in tenths. */
function countsOf(row, results) {
  const counts = {};
  const add = (k, n = 1) => { if (n) counts[k] = (counts[k] || 0) + n; };
  add('started');
  add('mobile', row.mobile);
  add('newcomers', row.nth === 1 ? 1 : 0);
  add(`gender:${row.gender}`);
  add(`source:${row.source || 'direct'}`);
  for (const [key, , right, seconds, picked] of JSON.parse(row.answers)) {
    add(`q:${key}:${picked < 0 ? 'late' : `c${picked}`}`);
    add(`q:${key}:correct`, right);
    add(`q:${key}:tenths`, Math.round(10 * seconds));
  }
  if (!row.done) add(`left:${row.answered}`);
  else {
    add('done');
    add('points', row.score);
    add('right', row.correct);
    for (const k of ['character', 'mood', 'drive', 'photo']) if (row[k]) add(`${k}:${row[k]}`);
    for (const [k, v] of Object.entries(results || {})) add(`vs:${k}:${v}`);
  }
  return counts;
}

const FULL = 200000; // characters. Far more than the game can fill: from here on made-up names no longer add anything new

// Always the same statement, whatever the round was, so the database prepares it once. ?1: [[path, how many], ...].
// A round needs fewer than 105 places; the empty ones add 0 to "spare". D1 allows 32 arguments in one function, so it is
// several of them, one inside the other.
const PLACES_IN_ADDITION = 105;
const adding = (fn) => {
  let sql = 'data';
  for (let i = 0; i < PLACES_IN_ADDITION; i += 15) {
    const pairs = Array.from({ length: 15 }, (_, n) => `json_extract(?1, '$[${i + n}][0]'), COALESCE(json_extract(data, json_extract(?1, '$[${i + n}][0]')), 0) + json_extract(?1, '$[${i + n}][1]')`);
    sql = `${fn}(${[sql, ...pairs].join(', ')})`;
  }
  return sql;
};
const ADDITION = `UPDATE tallies SET data = CASE WHEN length(data) < ${FULL} THEN ${adding('json_set')} ELSE ${adding('json_replace')} END WHERE id = 1 RETURNING json_extract(data, '$.vs') AS vs`;

function addition(db, counts) {
  const pairs = Object.entries(counts).filter(([, n]) => n).map(([k, n]) => [k.startsWith('vs:') ? `$.vs."${k.slice(3)}"` : `$."${k}"`, n]); // letters, digits and .:_- only: parseRound let nothing else in
  while (pairs.length < PLACES_IN_ADDITION) pairs.push(['$."spare"', 0]);
  return db.prepare(ADDITION).bind(JSON.stringify(pairs));
}

/** The counts under one name: { 64: 12, 65: 9 }. */
function under(counts, name) {
  const found = {};
  for (const [k, n] of Object.entries(counts)) if (n > 0 && k.startsWith(`${name}:`)) found[k.slice(name.length + 1)] = n;
  return found;
}

/** How many of all the other finished rounds had each result, for the end of a round: { score: { 64: 12, ... }, land: ... }. */
function others(counts, results) {
  for (const [k, v] of Object.entries(results)) if (counts[`${k}:${v}`]) counts[`${k}:${v}`]--; // without this round itself
  return Object.fromEntries(MEASURES.map((m) => [m, under(counts, m)]));
}

// ─── statistics: reading ───────────────────────────────────────────────────────

async function stats(_body, env) {
  const db = await database(env);
  if (!db) return { success: true, connected: false };
  const counts = JSON.parse((await db.prepare('SELECT data FROM tallies WHERE id = 1').run()).results[0]?.data || '{}');
  const { started = 0, done = 0, mobile = 0, newcomers = 0, points = 0, right = 0 } = counts;
  const list = (name) => Object.entries(under(counts, name)).map(([k, n]) => ({ name: k, n })).sort((a, b) => b.n - a.n);
  const scores = {};
  for (const [v, n] of Object.entries(under(counts.vs || {}, 'score'))) { const ten = Math.min(9, Math.floor(v / 10)); scores[ten] = (scores[ten] || 0) + n; }
  const questions = {};
  for (const [k, n] of Object.entries(under(counts, 'q'))) {
    const [key, what] = k.split(':');
    (questions[key] ||= { key, n: 0, correct: 0, tenths: 0, c0: 0, c1: 0, c2: 0, c3: 0, late: 0 })[what] = n;
  }
  return {
    success: true, connected: true,
    total: { started, done, mobile, newcomers, score: done ? points / done : null, correct: done ? right / done : null },
    left: list('left').map((x) => ({ ...x, name: Number(x.name) })), scores: Object.entries(scores).map(([k, n]) => ({ name: Number(k), n })),
    characters: list('character'), moods: list('mood'), drives: list('drive'), photos: list('photo'), genders: list('gender'), sources: list('source'),
    questions: Object.values(questions).map(({ tenths, ...q }) => { const n = q.c0 + q.c1 + q.c2 + q.c3 + q.late; return { ...q, n, seconds: tenths / 10 / n }; }).filter((q) => q.n),
  };
}

// ─── editing: the files ────────────────────────────────────────────────────────

/** The same short name the game gives a question (keyOf in assets/game/game.js). */
export function keyOf(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
}

const quoted = new Set(['text', 'quote', 'alt', 'source', 'name', 'line']);
const plain = (v) => (Array.isArray(v) ? `[${v.map((x) => (/^[a-z0-9_-]+$/.test(x) && !/^\d+$/.test(x) ? x : JSON.stringify(x))).join(', ')}]` : String(v));
// Jekyll reads YAML 1.1, where a bare `off` is the value false and not a name.
const field = (key, v) => `${key === 'off' ? '"off"' : key}: ${quoted.has(key) ? JSON.stringify(v) : plain(v)}`;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Where each question of one kind sits: [first line, line after the last]. */
function blocks(lines, kind) {
  let at = lines.indexOf(`${kind}:`);
  if (at < 0) throw new HttpError(422, `Missing section ${kind}`);
  const found = [];
  for (at++; at < lines.length && !/^\S/.test(lines[at].replace(/^#.*/, '')); at++) {
    if (lines[at].startsWith('  - ')) found.push([at, at + 1]);
    else if (lines[at].startsWith('    ')) found[found.length - 1][1] = at + 1;
  }
  return found;
}

/** Replaces question number `index` of a kind, or adds one at the end (index -1). Exported for tests. */
export function writeQuestion(source, kind, index, question) {
  const lines = source.split('\n');
  const places = blocks(lines, kind);
  const text = Object.entries(question).map(([k, v], i) => `${i ? '    ' : '  - '}${field(k, v)}`);
  const [from, to] = index < 0 ? [places[places.length - 1][1], places[places.length - 1][1]] : places[index];
  lines.splice(from, to - from, ...text);
  return lines.join('\n');
}

/** Each character is one line. Exported for tests. */
export function writeCharacter(source, character) {
  const lines = source.split('\n');
  const at = lines.findIndex((l) => l.startsWith(`- {id: ${character.id},`));
  if (at < 0) throw new HttpError(422, `Missing character ${character.id}`);
  lines[at] = `- {${Object.entries(character).map(([k, v]) => field(k, v)).join(', ')}}`;
  return lines.join('\n');
}

async function loadGame(env) {
  const [questions, characters, colors, items] = (await Promise.all([QUESTIONS, CHARACTERS, COLORS, ITEMS].map((f) => readFile(env, f)))).map((t) => t.replace(/\r\n/g, '\n'));
  return { text: { questions, characters }, questions: loadYaml(questions), characters: loadYaml(characters), colors: loadYaml(colors), items: loadYaml(items) };
}

async function data(_body, env) {
  const { questions, characters, colors, items } = await loadGame(env);
  return { success: true, questions, characters, colors, items };
}

// ─── editing: the rules (the same as in scripts/check_game.js) ─────────────────

const bad = (message) => new HttpError(400, message);

function words(value, name, max) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (!text) throw bad(`חסר: ${name}`);
  if (text.length > max) throw bad(`ארוך מדי (${text.length} תווים, אפשר עד ${max}): ${text}`);
  return text;
}
function oneOf(value, list, name) {
  if (!list.includes(value)) throw bad(`ערך לא תקין: ${name}`);
  return value;
}
function four(value, name) {
  const list = (Array.isArray(value) ? value : []).map((a) => words(a, name, 27));
  if (list.length !== 4 || new Set(list).size !== 4) throw bad(`צריך ארבע אפשרויות שונות: ${name}`);
  return list;
}

/** Accepts the address of a story, its id or its file name, and returns the file name without .md. */
async function postKey(env, value) {
  const id = /(\d{10,25})\/?(?:[?#].*)?$/.exec(String(value || '').trim());
  const file = id && await findPostFile(env, id[1]);
  if (!file) throw bad('הידיעה לא נמצאה באתר. הדביקו את הכתובת שלה.');
  return file.slice(0, -3);
}

/** A clean question from what the panel sent. Fields that the panel does not edit stay as they were. */
async function cleanQuestion(env, kind, input, old, game) {
  const q = { ...old };
  if (kind !== 'photos') q.text = words(input.text, 'נוסח השאלה', 62);
  if (GRADED.includes(kind)) q.level = oneOf(input.level, [1, 2, 3], 'רמה');
  if (GRADED.includes(kind) && kind !== 'words') q.topic = oneOf(input.topic, TOPICS, 'נושא');
  if (kind === 'words') q.quote = words(input.quote, 'הציטוט', 120);
  if (kind === 'claims') q.real = oneOf(input.real, [true, false], 'אמת או בדיה');
  if (kind === 'years') q.year = oneOf(input.year, [1926, 2026], 'שנה');
  if (WITH_ANSWERS.includes(kind)) {
    q.answers = four(input.answers, 'תשובות');
    if (/^כמה |^בן כמה/.test(q.text) || /^[\d,.%]+$/.test(q.answers[0])) throw bad('שאלה שהתשובה לה היא מספר לא מתאימה למשחק');
  }
  if (PERSONAL.includes(kind)) q.options = four(input.options, 'אפשרויות');

  delete q.off;
  if (GRADED.includes(kind)) {
    if (kind === 'claims' && !q.real) {
      delete q.post;
      if (q.item) throw bad('ידיעה מומצאת לא יכולה לתת חפץ');
    } else if (kind === 'years' && q.year === 2026) {
      delete q.post;
      q.source = String(input.source || '').trim();
      if (!/^https:\/\/[^\s"]+$/.test(q.source) || !URL.canParse(q.source)) throw bad('כותרת מ-2026 צריכה קישור למקור (https)');
    } else {
      delete q.source;
      if (input.post !== old?.post) q.post = await postKey(env, input.post);
      else if (!q.post) throw bad('חסר קישור לידיעה');
    }
    if (kind === 'years' && q.year === 1926 || kind === 'claims' && q.real) if (!q.post) throw bad('חסר קישור לידיעה');
  }
  delete q.top;
  if (GRADED.includes(kind) && input.top === true) q.top = true;
  if (input.off === true) q.off = true;
  const twin = KINDS.some((k) => game.questions[k].some((x) => x !== old && q.text && x.text === q.text));
  if (twin) throw bad(`כבר יש שאלה כזאת: ${q.text}`);
  return q;
}

async function cleanCharacter(env, input, old, game) {
  const c = {
    ...old,
    rank: oneOf(input.rank, [1, 2, 3, 4], 'דרגה'), place: oneOf(input.place, PLACES, 'מקום'),
    mood: oneOf(input.mood, MOODS, 'אופי'), drive: oneOf(input.drive, DRIVES, 'מניע'), color: oneOf(input.color, Object.keys(game.colors), 'צבע'),
    name: words(input.name, 'שם', 30), line: words(input.line, 'תיאור', 160),
  };
  if (old.ghost && c.rank !== 4) throw bad(`${c.name}: מי שכבר מת ב-1926 יכול להיות רק אגדי`);
  if (!input.post) delete c.post;
  else if (input.post !== old.post) c.post = await postKey(env, input.post);
  delete c.off;
  if (input.off === true) c.off = true;
  return c;
}

/** The game must still have enough to choose from. Exported for tests. */
export function shortage(questions, characters) {
  const on = (list) => list.filter((x) => !x.off);
  const need = (n, min, what) => (n < min ? `חייבים להישאר לפחות ${min}: ${what}` : null);
  const facts = on(questions.facts), photos = on(questions.photos), people = on(characters);
  return [
    ...['world', 'spirit'].map((t) => need(facts.filter((q) => q.topic === t && q.level === 1).length, 5, `שאלות קלות בנושא ${t === 'world' ? 'עולם' : 'תרבות ורוח'}`)),
    need(facts.filter((q) => ['yishuv', 'city'].includes(q.topic) && q.level === 1).length, 10, 'שאלות קלות על הארץ'),
    need(on(questions.claims).filter((q) => q.level === 1).length, 5, 'שאלות קלות של אמת או בדיה'),
    ...['claims', 'years'].map((k) => need(on(questions[k]).length, 20, k === 'claims' ? 'שאלות אמת או בדיה' : 'שאלות 1926 או 2026')),
    ...['words', 'quotes', 'why'].map((k) => need(on(questions[k]).length, 8, { words: 'שאלות עברית של אז', quotes: 'שאלות מי אמר', why: 'שאלות מדוע' }[k])),
    ...PERSONAL.map((k) => need(on(questions[k]).length, 5, 'שאלות אישיות מכל סוג')),
    ...['color', 'bw'].flatMap((look) => PLACES.map((place) => need(photos.filter((p) => p.look === look && p.place === place).length, 2, 'תמונות מכל סוג'))),
    ...['m', 'f'].flatMap((g) => [1, 2, 3, 4].map((rank) => need(people.filter((c) => c.g === g && c.rank === rank).length, 1, `${g === 'm' ? 'גברים' : 'נשים'} בדרגה ${rank}`))),
  ].filter(Boolean);
}

/**
 * changes: [{ type: 'question', kind, key, value }, { type: 'character', id, value }]
 * key: keyOf() of the text (or the id of a picture) as the panel loaded it, or null for a new question.
 */
async function save(body, env) {
  const changes = Array.isArray(body.changes) ? body.changes : [];
  if (!changes.length || changes.length > 200) throw bad('אין מה לשמור');
  const game = await loadGame(env);
  let { questions: qText, characters: cText } = game.text;

  for (const change of changes) {
    if (!change?.value || typeof change.value !== 'object') throw bad('בקשה לא תקינה');
    if (change.type === 'character') {
      const i = game.characters.findIndex((c) => c.id === change.id);
      if (i < 0) throw new HttpError(409, 'הדמות כבר לא קיימת. טענו את הדף מחדש.');
      game.characters[i] = await cleanCharacter(env, change.value, game.characters[i], game);
      cText = writeCharacter(cText, game.characters[i]);
    } else {
      const list = game.questions[oneOf(change.kind, KINDS, 'סוג שאלה')];
      if (change.key === null && change.kind === 'photos') throw bad('אי אפשר להוסיף כאן תמונות');
      const i = change.key === null ? -1 : list.findIndex((q) => (q.id || keyOf(q.text)) === change.key);
      if (change.key !== null && i < 0) throw new HttpError(409, 'השאלה השתנתה בינתיים. טענו את הדף מחדש.');
      const q = await cleanQuestion(env, change.kind, change.value, list[i], game);
      qText = writeQuestion(qText, change.kind, i, q);
      if (i < 0) list.push(q); else list[i] = q;
    }
  }
  const missing = shortage(game.questions, game.characters);
  if (missing.length) throw bad(missing[0]);
  // Read back what is about to be committed: exactly the wanted changes, and nothing else.
  const sorted = (x) => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
  if (sorted(loadYaml(qText)) !== sorted(game.questions) || sorted(loadYaml(cText)) !== sorted(game.characters)) throw new HttpError(500, 'השמירה בוטלה: הקובץ לא נכתב כמו שצריך');

  const files = [];
  if (!same(qText, game.text.questions)) files.push({ path: QUESTIONS, content: qText });
  if (!same(cText, game.text.characters)) files.push({ path: CHARACTERS, content: cText });
  if (files.length) await commitFiles(env, files, `Admin: game, ${changes.length} change${changes.length > 1 ? 's' : ''}`);
  return { success: true, changed: files.length > 0, questions: game.questions, characters: game.characters };
}

export const GAME_ROUTES = {
  '/admin/game/stats': stats,
  '/admin/game/data': data,
  '/admin/game/save': save,
};
