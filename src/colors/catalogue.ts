import { parseColor } from '../func/colors';
import { deltaE2000, Lab, rgbToLab } from './lab';

export type CatalogueId = 'dmc' | 'anchor' | 'madeira' | 'ariadna';

/** One thread of a floss catalogue. rgb is how the brand's colour looks on screen: an approximation, not the thread. */
export type Thread = { code: string; name: string; rgb: [number, number, number] };
export type Catalogue = { id: CatalogueId; brand: string; threads: Thread[] };

/** The thread whose screen colour is closest to `hex` in Lab (ΔE2000), or undefined for an empty table. */
export function nearestThread(hex: string, threads: Thread[]): Thread | undefined {
    const { r, g, b } = parseColor(hex);
    const lab = rgbToLab(r, g, b);
    let best: Thread | undefined;
    let bestD = Infinity;
    for (const t of threads) {
        const d = deltaE2000(lab, labOf(t));
        if (d < bestD) { bestD = d; best = t; }
    }
    return best;
}

const labCache = new WeakMap<Thread, Lab>();
function labOf(t: Thread): Lab {
    let lab = labCache.get(t);
    if (!lab) labCache.set(t, lab = rgbToLab(...t.rgb));
    return lab;
}

// ---- what the UI uses -------------------------------------------------------------------------
// No catalogue tables ship yet (RGB sources and licences are still to be agreed with the owner),
// so `active` stays undefined and every caller falls back to the hex code.
let active: Catalogue | undefined;
const names = new Map<string, string | undefined>();

export function setActiveCatalogue(catalogue: Catalogue | undefined) {
    active = catalogue;
    names.clear();
}

/** "DMC 321 · Red" for a hex colour, or undefined while no catalogue is active. */
export function threadLabel(hex: string): string | undefined {
    if (!active) return undefined;
    if (!names.has(hex)) {
        const t = nearestThread(hex, active.threads);
        names.set(hex, t && `${active.brand} ${t.code} · ${t.name}`);
    }
    return names.get(hex);
}
