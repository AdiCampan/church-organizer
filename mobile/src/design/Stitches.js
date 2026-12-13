import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect, G } from 'react-native-svg';
import Text from './Text';
import { PALETTE, STITCH_STYLES, motifPath, stitchKind, teamMotif, tint, toneColor } from './motifs';

// Motivo de punto de cruz (rejilla 7x7).
export function Motif({ name, color = PALETTE.ink, size = 28 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 7 7" fill="none">
      <Path d={motifPath(name)} stroke={color} strokeWidth={0.34} strokeLinecap="round" />
    </Svg>
  );
}

// Una puntada: completa (confirmado), media (pendiente) o casilla vacía (no puede).
export function Stitch({ kind, size = 12 }) {
  const { color } = STITCH_STYLES[kind];
  return (
    <Svg width={size} height={size} viewBox="0 0 10 10" fill="none">
      {kind === 'ok' && <Path d="M1.8 1.8L8.2 8.2M8.2 1.8L1.8 8.2" stroke={color} strokeWidth={1.9} strokeLinecap="round" />}
      {kind === 'pend' && <Path d="M1.8 8.2L8.2 1.8" stroke={color} strokeWidth={1.9} strokeLinecap="round" />}
      {kind === 'no' && <Rect x={2} y={2} width={6} height={6} rx={1} stroke={color} strokeWidth={1.6} />}
    </Svg>
  );
}

// Estado de un turno: puntada + texto (nunca solo color).
export function StatusChip({ status, label }) {
  const kind = stitchKind(status);
  const { background, text } = STITCH_STYLES[kind];
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: background, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 }}
    >
      <Stitch kind={kind} size={12} />
      <Text style={{ color: text, fontSize: 12, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

// Avatar de equipo: motivo propio sobre fondo claro del mismo tono.
export function TeamTile({ team, size = 40, radius = 10 }) {
  const { motif, tone } = teamMotif(team);
  const color = toneColor(tone);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: radius, backgroundColor: tint(color, 0.9), alignItems: 'center', justifyContent: 'center' }}
    >
      <Motif name={motif} color={color} size={Math.round(size * 0.62)} />
    </View>
  );
}

// Franja de motivos (cabecera de login y estados vacíos).
export function Band({ items, size = 6, gap = 10 }) {
  const step = 7 * size + gap;
  const width = items.length * step - gap;
  return (
    <Svg width={width} height={7 * size} viewBox={`0 0 ${width} ${7 * size}`} fill="none">
      {items.map((item, i) => (
        <G key={`${item.motif}-${i}`} transform={`translate(${i * step} 0) scale(${size})`}>
          <Path d={motifPath(item.motif)} stroke={item.color} strokeWidth={0.34} strokeLinecap="round" />
        </G>
      ))}
    </Svg>
  );
}
