import { useCallback, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { parseColor } from '../func/colors';
import { deltaE2000, Lab, rgbToLab } from './lab';

export type CatalogueId = 'dmc';
export type Lang = 'en' | 'pl';

/** One thread of a floss catalogue. hex/rgb are how the brand's colour looks on screen: an approximation, not the thread. */
export type Thread = { code: string; name: Record<Lang, string>; hex: string; rgb: [number, number, number] };
export type Catalogue = { id: CatalogueId; brand: string; threads: Thread[] };

/** The thread whose screen colour is closest to `hex` in Lab (ΔE2000), or undefined for an empty table. */
export function nearestThread(hex: string, threads: Thread[]): Thread | undefined {
    const { r, g, b } = parseColor(hex);
    const lab = rgbToLab(r, g, b);
    // ΔE2000 is costly and a photo import asks for thousands of colours: shortlist by plain Lab distance, then rank those
    const near = threads
        .map(t => { const l = labOf(t); return { t, d: (l[0] - lab[0]) ** 2 + (l[1] - lab[1]) ** 2 + (l[2] - lab[2]) ** 2 }; })
        .sort((p, q) => p.d - q.d)
        .slice(0, SHORTLIST);
    let best: Thread | undefined;
    let bestD = Infinity;
    for (const { t } of near) {
        const d = deltaE2000(lab, labOf(t));
        if (d < bestD) { bestD = d; best = t; }
    }
    return best;
}
const SHORTLIST = 8;

const labCache = new WeakMap<Thread, Lab>();
function labOf(t: Thread): Lab {
    let lab = labCache.get(t);
    if (!lab) labCache.set(t, lab = rgbToLab(...t.rgb));
    return lab;
}

// ---- tables ------------------------------------------------------------------------------------
// One JSON file per catalogue (src/colors/data), loaded on first use into its own chunk. Adding a
// brand = a new file with the same shape + one line here.
type TableFile = { id: CatalogueId; brand: string; threads: { code: string; name: Record<Lang, string>; hex: string }[] };

const loaders: Record<CatalogueId, () => Promise<TableFile>> = {
    dmc: () => import('./data/dmc.json').then(m => m.default as TableFile),
};

const toCatalogue = (f: TableFile): Catalogue => ({
    id: f.id,
    brand: f.brand,
    threads: f.threads.map(t => {
        const { r, g, b } = parseColor(t.hex);
        return { ...t, rgb: [r, g, b] };
    }),
});

// ---- what the UI uses -------------------------------------------------------------------------
// shortcut: the active catalogue is always DMC, loaded once after the first paint. A second brand
// needs a persisted choice (localStorage, like src/sponsor) and a picker in ColorPalette.
let active: Catalogue | undefined;
const listeners = new Set<() => void>();
const nearest = new WeakMap<Catalogue, Map<string, Thread | undefined>>();

export function loadCatalogue(id: CatalogueId = 'dmc') {
    if (active?.id === id) return;
    loaders[id]().then(file => {
        active = toCatalogue(file);
        listeners.forEach(l => l());
    }).catch(() => { /* offline chunk fetch failed: names stay as hex codes, nothing else depends on it */ });
}

const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

/** The loaded catalogue (undefined until its chunk arrives); re-renders the caller when it does. */
export function useCatalogue(): Catalogue | undefined {
    return useSyncExternalStore(subscribe, () => active);
}

export const threadText = (c: Catalogue, t: Thread, lang: Lang) => `${c.brand} ${t.code} · ${t.name[lang]}`;

export function useLang(): Lang {
    return useTranslation().i18n.resolvedLanguage === 'pl' ? 'pl' : 'en';
}

/** `hex` -> the nearest thread of the loaded catalogue (memoised), or undefined while it is loading. */
export function useNearestThread(): (hex: string) => Thread | undefined {
    const catalogue = useCatalogue();
    return useCallback((hex: string) => {
        if (!catalogue) return undefined;
        let byHex = nearest.get(catalogue);
        if (!byHex) nearest.set(catalogue, byHex = new Map());
        if (!byHex.has(hex)) byHex.set(hex, nearestThread(hex, catalogue.threads));
        return byHex.get(hex);
    }, [catalogue]);
}

export const isExact = (t: Thread, hex: string) => t.hex.toLowerCase() === hex;

/** `hex` -> "DMC 321 · Czerwony" in the UI language, or undefined while no catalogue is loaded. */
export function useThreadLabel(): (hex: string) => string | undefined {
    const catalogue = useCatalogue();
    const nearestOf = useNearestThread();
    const lang = useLang();
    return useCallback((hex: string) => {
        const t = nearestOf(hex);
        // ≈ unless the colour is that thread's own: names for other colours are the nearest thread only
        return catalogue && t && `${isExact(t, hex) ? '' : '≈ '}${threadText(catalogue, t, lang)}`;
    }, [catalogue, nearestOf, lang]);
}
