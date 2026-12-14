import assert from 'node:assert/strict';
import { BETEL_DEJ_PROJECT_ID, footerSuffix, footerLine } from './footerText.js';

const fallback = 'Media EbenEzer Castellon';

// EbenEzer mantiene su texto de siempre
assert.equal(footerSuffix('church-teams', undefined, fallback), fallback);
assert.equal(footerSuffix(undefined, undefined, fallback), fallback);

// Betel Dej no hereda el nombre de EbenEzer
assert.equal(footerSuffix(BETEL_DEJ_PROJECT_ID, undefined, fallback), '');

// Un texto explicito en el entorno manda sobre todo lo demas
assert.equal(footerSuffix(BETEL_DEJ_PROJECT_ID, '  Media Betel Dej ', fallback), 'Media Betel Dej');
assert.equal(footerSuffix('church-teams', 'Otro', fallback), 'Otro');
assert.equal(footerSuffix('church-teams', '   ', fallback), fallback);

assert.equal(
    footerLine({ year: 2026, versionLabel: 'Versión', version: '1.0.6', suffix: fallback }),
    '© 2026 ChurchTeams. Versión 1.0.6- Media EbenEzer Castellon'
);
assert.equal(
    footerLine({ year: 2026, versionLabel: 'Versión', version: '1.0.6', suffix: '' }),
    '© 2026 ChurchTeams. Versión 1.0.6'
);

console.log('footerText.test.js ok');
