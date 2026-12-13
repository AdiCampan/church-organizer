const assert = require('assert').strict;
const {
    MOTIF_GRIDS,
    MOTIF_NAMES,
    TONES,
    motifPath,
    teamMotif,
    stitchKind,
    tallyStitches,
    tint,
} = require('./motifs');

// Todas las rejillas son 7x7 y solo llevan 0 y 1.
MOTIF_NAMES.forEach((name) => {
    const grid = MOTIF_GRIDS[name];
    assert.equal(grid.length, 7, `${name} debe tener 7 filas`);
    grid.forEach((row) => assert.match(row, /^[01]{7}$/, `${name} fila invalida: ${row}`));
    assert.ok(motifPath(name).startsWith('M'), `${name} debe generar trazo`);
});

// El trazo cuenta dos lineas por puntada.
const cruzCells = MOTIF_GRIDS.cruz.join('').split('1').length - 1;
assert.equal(motifPath('cruz').split('M').length - 1, cruzCells * 2);

// Equipos conocidos: motivo fijo, con y sin tildes.
assert.deepEqual(teamMotif({ name: 'Laudă și închinare' }), { motif: 'soare', tone: 'red' });
assert.deepEqual(teamMotif({ name: 'Proiecție' }), { motif: 'marco', tone: 'blue' });
assert.deepEqual(teamMotif({ name: 'sunet' }), { motif: 'ola', tone: 'blue' });
assert.deepEqual(teamMotif({ name: 'Grupul Stanca' }), { motif: 'flor', tone: 'blue' });

// Equipos nuevos: determinista y siempre valido.
const first = teamMotif({ id: 'abc123', name: 'Bienvenida' });
assert.deepEqual(first, teamMotif({ id: 'abc123', name: 'Bienvenida' }));
assert.ok(MOTIF_NAMES.includes(first.motif));
assert.ok(TONES.includes(first.tone));
assert.doesNotThrow(() => teamMotif(undefined));
assert.doesNotThrow(() => teamMotif({}));

// Estados de turno -> puntada.
assert.equal(stitchKind('confirmed'), 'ok');
assert.equal(stitchKind('declined'), 'no');
assert.equal(stitchKind('pending'), 'pend');
assert.equal(stitchKind('draft'), 'pend');
assert.equal(stitchKind(undefined), 'pend');

assert.deepEqual(
    tallyStitches([{ status: 'confirmed' }, { status: 'confirmed' }, { status: 'pending' }, { status: 'declined' }]),
    { ok: 2, pend: 1, no: 1 }
);
assert.deepEqual(tallyStitches(undefined), { ok: 0, pend: 0, no: 0 });

// Mezcla con blanco.
assert.equal(tint('#000000', 1), '#FFFFFF');
assert.equal(tint('#FFFFFF', 0.5), '#FFFFFF');
assert.equal(tint('#1F6FB8', 0), '#1F6FB8');

console.log('motifs.test.js ok');
