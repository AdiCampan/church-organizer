import React from 'react';
import {
    PALETTE,
    STITCH_STYLES,
    motifPath,
    stitchKind,
    teamMotif,
    tint,
    toneColor,
} from './motifs.js';

// Motivo de punto de cruz (rejilla 7x7).
export function Motif({ name, color = PALETTE.ink, size = 28, style }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 7 7"
            fill="none"
            stroke={color}
            strokeWidth=".34"
            strokeLinecap="round"
            aria-hidden="true"
            style={{ flex: 'none', ...style }}
        >
            <path d={motifPath(name)} />
        </svg>
    );
}

// Una puntada: completa (confirmado), media (pendiente) o casilla vacía (no puede).
export function Stitch({ kind, size = 12 }) {
    const { color } = STITCH_STYLES[kind];
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 10 10"
            fill="none"
            stroke={color}
            strokeWidth={kind === 'no' ? 1.6 : 1.9}
            strokeLinecap="round"
            aria-hidden="true"
            style={{ flex: 'none' }}
        >
            {kind === 'ok' && <path d="M1.8 1.8L8.2 8.2M8.2 1.8L1.8 8.2" />}
            {kind === 'pend' && <path d="M1.8 8.2L8.2 1.8" />}
            {kind === 'no' && <rect x="2" y="2" width="6" height="6" rx="1" />}
        </svg>
    );
}

// Hilera de puntadas de un evento: una por respuesta, siempre con texto accesible.
export function StitchRow({ tally, size = 12, label }) {
    const items = [
        ...Array(tally.ok).fill('ok'),
        ...Array(tally.pend).fill('pend'),
        ...Array(tally.no).fill('no'),
    ];
    if (items.length === 0) return null;
    return (
        <span
            role="img"
            aria-label={label}
            title={label}
            style={{ display: 'inline-flex', gap: 3, alignItems: 'center', flexWrap: 'wrap' }}
        >
            {items.map((kind, i) => (
                <Stitch key={`${kind}-${i}`} kind={kind} size={size} />
            ))}
        </span>
    );
}

// Estado de un turno: puntada + texto (nunca solo color).
export function StatusChip({ status, label }) {
    const kind = stitchKind(status);
    const { background, text } = STITCH_STYLES[kind];
    return (
        <span
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '3px 10px 3px 8px',
                borderRadius: 999,
                background,
                color: text,
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: 'nowrap',
            }}
        >
            <Stitch kind={kind} size={11} />
            {label}
        </span>
    );
}

// Avatar de equipo: motivo propio sobre fondo claro del mismo tono.
export function TeamTile({ team, size = 40, radius = 10 }) {
    const { motif, tone } = teamMotif(team);
    const color = toneColor(tone);
    return (
        <span
            aria-hidden="true"
            style={{
                flex: 'none',
                width: size,
                height: size,
                borderRadius: radius,
                background: tint(color, 0.9),
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <Motif name={motif} color={color} size={Math.round(size * 0.62)} />
        </span>
    );
}

// Franja de motivos que se cose puntada a puntada (el retraso lo da la clase .stitch-in).
export function Band({ items, size = 6, gap = 10, animate = false, maxWidth = '100%' }) {
    const step = 7 * size + gap;
    const width = items.length * step - gap;
    return (
        <svg
            width={width}
            height={7 * size}
            viewBox={`0 0 ${width} ${7 * size}`}
            fill="none"
            strokeWidth=".34"
            strokeLinecap="round"
            aria-hidden="true"
            style={{ flex: 'none', maxWidth }}
        >
            {items.map((item, i) => (
                // El transform del <g> exterior posiciona; la animación CSS va en el interior
                // para no pisar el atributo transform.
                <g key={`${item.motif}-${i}`} transform={`translate(${i * step} 0) scale(${size})`} stroke={item.color}>
                    <g
                        className={animate ? 'stitch-in' : undefined}
                        style={animate ? { animationDelay: `${60 * i}ms` } : undefined}
                    >
                        <path d={motifPath(item.motif)} />
                    </g>
                </g>
            ))}
        </svg>
    );
}
