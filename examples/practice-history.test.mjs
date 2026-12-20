/**
 * How much space goes to field names in a long practice history?
 *
 * A self-contained example for my profile, built with Codex. The records are
 * synthetic. This measures raw JSON bytes, before gzip or database overhead.
 * Run with Node.js 20+ from the root of this repository:
 *   node --test examples/practice-history.test.mjs
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { Buffer } from 'node:buffer';

// Version 1 stores [day, exercise, correct, durationMs]. Add a version before
// changing the order. Callers on both sides still use named properties.
const fields = ['day', 'exercise', 'correct', 'durationMs'];

function checkRow(row) {
  if (!Array.isArray(row) || row.length !== fields.length) {
    throw new TypeError('Expected a four-field review');
  }
  const [day, exercise, correct, durationMs] = row;
  if (![day, exercise, durationMs].every(n => Number.isSafeInteger(n) && n >= 0)
      || typeof correct !== 'boolean') {
    throw new TypeError('Invalid review value');
  }
}

function encode(history) {
  const rows = Array.from(history, review => {
    if (Object.keys(review).length !== fields.length ||
        !fields.every(key => Object.hasOwn(review, key))) {
      throw new TypeError('Unexpected fields would be lost');
    }
    const row = fields.map(key => review[key]);
    checkRow(row);
    return row;
  });
  return JSON.stringify({ version: 1, rows });
}

function decode(json) {
  const snapshot = JSON.parse(json);
  if (snapshot?.version !== 1 || !Array.isArray(snapshot.rows)) {
    throw new TypeError('Unsupported history format');
  }
  return snapshot.rows.map(row => {
    checkRow(row);
    return Object.fromEntries(fields.map((key, index) => [key, row[index]]));
  });
}

test('round trip preserves every review, its order and its values', t => {
  const history = Array.from({ length: 1_825 * 20 }, (_, i) => ({
    day: Math.floor(i / 20),
    exercise: (i * 13) % 4_001,
    correct: i % 5 !== 0,
    durationMs: (i * 137) % 30_000,
  }));
  const original = Buffer.byteLength(JSON.stringify(history));
  const packed = encode(history);
  const bytes = Buffer.byteLength(packed);
  assert.deepStrictEqual(decode(packed), history);
  assert.ok(bytes < original);
  t.diagnostic(history.length + ' reviews: ' + original + ' B -> ' + bytes + ' B');
});

test('empty histories, zero values and failed attempts survive', () => {
  const first = { day: 0, exercise: 0, correct: false, durationMs: 0 };
  for (const data of [[], [first], [first, first]]) {
    assert.deepStrictEqual(decode(encode(data)), data);
  }
  assert.throws(() => encode([{ ...first, note: 'keep me' }]), /lost/);
});

test('reject unknown formats and damaged records before using them', () => {
  assert.throws(() => decode('{"version":2,"rows":[]}'), /Unsupported/);
  for (const row of [[0, 1, true], [0, 1, 'false', 100], [0, 1, true, -1]]) {
    assert.throws(() => decode(JSON.stringify({ version: 1, rows: [row] })), TypeError);
  }
});
