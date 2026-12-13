import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { chunk, tallyByEvent } from '../utils/eventTallies';

/**
 * Cuenta las respuestas de turno (confirmado, pendiente, no puede) de varios eventos.
 * @param {string[]} eventIds
 * @returns {Promise<Record<string, { ok: number, pend: number, no: number }>>}
 */
export async function loadEventTallies(eventIds) {
    const ids = [...new Set(eventIds || [])].filter(Boolean);
    if (ids.length === 0) return {};
    const snapshots = await Promise.all(
        chunk(ids, 10).map((group) => getDocs(query(collection(db, 'schedules'), where('eventId', 'in', group))))
    );
    const schedules = snapshots.flatMap((snapshot) => snapshot.docs.map((d) => d.data()));
    return tallyByEvent(schedules);
}
