// Sistema de diseño ChurchTeams: motivos de punto de cruz y estados de turno.
// Datos puros (sin React) para poder probarlos con node y compartirlos con la app móvil.
// Copia para la app móvil de dashboard/src/design/motifs.js (mismos datos y funciones), en CommonJS.

const PALETTE = {
    ink: '#17181F',
    blue: '#1F6FB8',
    blueDark: '#175A98',
    red: '#B3262E',
    ocre: '#B7791F',
    ocreText: '#7A4E0A',
    page: '#F4F6F9',
    text: '#1D2230',
    muted: '#566075',
    line: '#DDE2EA',
    blueLight: '#5BA3E6',
    redLight: '#E5646B',
    ocreLight: '#E3B04B',
};

// Cada motivo es una rejilla de 7x7: '1' = puntada en cruz.
const MOTIF_GRIDS = {
    rombo: ['0001000', '0011100', '0111110', '1111111', '0111110', '0011100', '0001000'],
    soare: ['1001001', '0101010', '0011100', '1111111', '0011100', '0101010', '1001001'],
    cruz: ['0001000', '0001000', '0001000', '1111111', '0001000', '0001000', '0001000'],
    brad: ['0001000', '0011100', '0001000', '0111110', '0011100', '1111111', '0001000'],
    zigzag: ['1000001', '0100010', '0010100', '0001000', '0010100', '0100010', '1000001'],
    marco: ['1111111', '1000001', '1011101', '1010101', '1011101', '1000001', '1111111'],
    ola: ['0000000', '0110011', '1001100', '0000000', '0110011', '1001100', '0000000'],
    flor: ['0101010', '1010101', '0111110', '1111111', '0111110', '1010101', '0101010'],
};

const MOTIF_NAMES = Object.keys(MOTIF_GRIDS);
const TONES = ['ink', 'blue', 'red', 'ocre'];

// Equipos conocidos de la iglesia: motivo y tono fijos. El resto se reparte por hash estable.
const TEAM_PRESETS = {
    'lauda si inchinare': ['soare', 'red'],
    predicatori: ['cruz', 'ink'],
    proiectie: ['marco', 'blue'],
    proiecție: ['marco', 'blue'],
    sunet: ['ola', 'blue'],
    traducere: ['zigzag', 'ocre'],
    video: ['rombo', 'red'],
    'fratii de ordine': ['brad', 'ink'],
    'grupul stanca': ['flor', 'blue'],
};

const normalize = (value) =>
    String(value || '')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[șş]/g, 's')
        .replace(/[țţ]/g, 't')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();

const hash = (text) => {
    let h = 5381;
    for (let i = 0; i < text.length; i += 1) {
        h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
    }
    return h;
};

function motifPath(name) {
    const grid = MOTIF_GRIDS[name] || MOTIF_GRIDS.rombo;
    const parts = [];
    grid.forEach((row, y) => {
        [...row].forEach((cell, x) => {
            if (cell === '1') {
                parts.push(
                    `M${x + 0.2} ${y + 0.2}L${x + 0.8} ${y + 0.8}M${x + 0.8} ${y + 0.2}L${x + 0.2} ${y + 0.8}`
                );
            }
        });
    });
    return parts.join('');
}

function teamMotif(team) {
    const key = normalize(team && team.name);
    const preset = TEAM_PRESETS[key] || TEAM_PRESETS[key.replace(/[^a-z ]/g, '')];
    if (preset) return { motif: preset[0], tone: preset[1] };
    const seed = hash(String((team && (team.id || team.name)) || 'equipo'));
    return {
        motif: MOTIF_NAMES[seed % MOTIF_NAMES.length],
        tone: TONES[Math.floor(seed / MOTIF_NAMES.length) % TONES.length],
    };
}

function toneColor(tone) {
    return PALETTE[tone] || PALETTE.ink;
}

// Estado de un turno -> puntada. confirmado = completa, pendiente = media, no puede = casilla vacía.
function stitchKind(status) {
    if (status === 'confirmed') return 'ok';
    if (status === 'declined') return 'no';
    return 'pend';
}

function tallyStitches(assignments) {
    const tally = { ok: 0, pend: 0, no: 0 };
    (assignments || []).forEach((assignment) => {
        tally[stitchKind(assignment && assignment.status)] += 1;
    });
    return tally;
}

const STITCH_STYLES = {
    ok: { color: PALETTE.blue, background: '#E3EEF9', text: '#14497F' },
    pend: { color: PALETTE.ocre, background: '#F8EBCB', text: '#6B4408' },
    no: { color: PALETTE.red, background: '#F6DDDF', text: '#8F1D24' },
};

// Mezcla un color con blanco: k=0 es el color, k=1 es blanco.
function tint(hex, k = 0.88) {
    const clean = String(hex).replace('#', '');
    const mix = (i) => {
        const channel = parseInt(clean.slice(i, i + 2), 16);
        return Math.round(channel + (255 - channel) * k);
    };
    return `#${[0, 2, 4].map((i) => mix(i).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

module.exports = { PALETTE, MOTIF_GRIDS, MOTIF_NAMES, TONES, motifPath, teamMotif, toneColor, stitchKind, tallyStitches, STITCH_STYLES, tint };
