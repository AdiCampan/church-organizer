import assert from 'node:assert/strict';
import { chunk, tallyByEvent, describeTally } from './eventTallies.js';

assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
assert.deepEqual(chunk([], 10), []);

const tallies = tallyByEvent([
    { eventId: 'a', status: 'confirmed' },
    { eventId: 'a', status: 'pending' },
    { eventId: 'b', status: 'declined' },
    { status: 'confirmed' },
    null,
]);
assert.deepEqual(tallies, { a: { ok: 1, pend: 1, no: 0 }, b: { ok: 0, pend: 0, no: 1 } });
assert.deepEqual(tallyByEvent(undefined), {});

const labels = { confirmed: 'confirmados', pending: 'pendientes', declined: 'no pueden' };
assert.equal(describeTally({ ok: 2, pend: 1, no: 0 }, labels), '2 confirmados, 1 pendientes');
assert.equal(describeTally({ ok: 0, pend: 0, no: 0 }, labels), '');

console.log('eventTallies.test.js ok');
