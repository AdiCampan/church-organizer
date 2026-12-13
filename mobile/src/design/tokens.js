// Tokens de ChurchTeams en la app móvil. Mismos nombres que dashboard/src/design/tokens.css.
const { PALETTE } = require('./motifs');

const colors = {
  ink: PALETTE.ink,
  inkHover: '#23252F',
  blue: PALETTE.blue,
  blueDark: PALETTE.blueDark,
  blueLight: PALETTE.blueLight,
  red: PALETTE.red,
  redLight: PALETTE.redLight,
  ocre: PALETTE.ocre,
  ocreText: PALETTE.ocreText,
  ocreLight: PALETTE.ocreLight,
  primary: PALETTE.blue,
  primaryHover: PALETTE.blueDark,
  bgMain: PALETTE.page,
  textMain: PALETTE.text,
  textMuted: PALETTE.muted,
  border: PALETTE.line,
};

const fonts = {
  title: 'ZillaSlab_600SemiBold',
  titleBold: 'ZillaSlab_700Bold',
  text: 'AlbertSans_400Regular',
  textMedium: 'AlbertSans_500Medium',
  textSemi: 'AlbertSans_600SemiBold',
  textBold: 'AlbertSans_700Bold',
};

// Movimiento: una sola curva ease-out, solo transform y opacity.
const motion = { press: 120, ui: 150, row: 200, stitch: 420, section: 560 };

// fontWeight de RN -> familia (en Android los pesos de fuentes propias no se mezclan).
function familyForWeight(fontWeight) {
  const w = String(fontWeight || '400');
  if (w === 'bold' || w === '700' || w === '800' || w === '900') return fonts.textBold;
  if (w === '600') return fonts.textSemi;
  if (w === '500') return fonts.textMedium;
  return fonts.text;
}

module.exports = { colors, fonts, motion, familyForWeight };
