// Pure logic of the sponsor reminder: no React, no DOM, so scripts/check-sponsor.ts can run it with plain node.

export type SponsorState = {
    downloads: number;
    lastShownAt: number | null;
    lastTextIndex: number | null;
    optedOut: boolean;
};

export const SPONSOR_KEY = 'wyszywanko.sponsor';
const DAY = 24 * 60 * 60 * 1000;
export const MIN_GAP = 30 * DAY;

export const emptyState = (): SponsorState => ({ downloads: 0, lastShownAt: null, lastTextIndex: null, optedOut: false });

/**
 * Counts one more download and says whether to ask now: on the 3rd download, then on every 10th,
 * at most once per 30 days, never after "don't show again". Never the same text twice in a row.
 */
export function decide(
    prev: SponsorState,
    now: number,
    textCount: number,
    random: () => number = Math.random,
): { next: SponsorState; textIndex: number | null } {
    const downloads = prev.downloads + 1;
    const next = { ...prev, downloads };
    const due = downloads === 3 || (downloads > 3 && downloads % 10 === 0);
    const tooSoon = prev.lastShownAt !== null && now - prev.lastShownAt < MIN_GAP;
    if (prev.optedOut || !due || tooSoon || textCount < 1) return { next, textIndex: null };

    const others = Array.from({ length: textCount }, (_, i) => i).filter(i => i !== prev.lastTextIndex);
    const textIndex = others.length ? others[Math.floor(random() * others.length)] : 0;
    return { next: { ...next, lastShownAt: now, lastTextIndex: textIndex }, textIndex };
}

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** null = storage unusable (private mode, blocked): then the reminder is simply not shown. */
export function loadState(): SponsorState | null {
    try {
        const raw = localStorage.getItem(SPONSOR_KEY);
        if (!raw) return emptyState();
        const v = JSON.parse(raw);
        return {
            downloads: isCount(v?.downloads) ? v.downloads : 0,
            lastShownAt: isCount(v?.lastShownAt) ? v.lastShownAt : null,
            lastTextIndex: isCount(v?.lastTextIndex) ? v.lastTextIndex : null,
            optedOut: v?.optedOut === true,
        };
    } catch {
        return null;
    }
}

export function saveState(state: SponsorState): boolean {
    try {
        localStorage.setItem(SPONSOR_KEY, JSON.stringify(state));
        return true;
    } catch {
        return false;
    }
}

export function optOut(): void {
    const state = loadState();
    if (state) saveState({ ...state, optedOut: true });
}
