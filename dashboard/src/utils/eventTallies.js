import { tallyStitches } from '../design/motifs.js';

// Firestore limita el operador "in"; troceamos para no pasarnos.
export function chunk(items, size) {
    const out = [];
    for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
    return out;
}

// schedules -> { [eventId]: { ok, pend, no } }
export function tallyByEvent(schedules) {
    const grouped = {};
    (schedules || []).forEach((schedule) => {
        if (!schedule || !schedule.eventId) return;
        (grouped[schedule.eventId] = grouped[schedule.eventId] || []).push(schedule);
    });
    const result = {};
    Object.keys(grouped).forEach((eventId) => {
        result[eventId] = tallyStitches(grouped[eventId]);
    });
    return result;
}

export function describeTally(tally, labels) {
    return [
        tally.ok ? `${tally.ok} ${labels.confirmed}` : null,
        tally.pend ? `${tally.pend} ${labels.pending}` : null,
        tally.no ? `${tally.no} ${labels.declined}` : null,
    ].filter(Boolean).join(', ');
}
