import { parseColor, rgbToHex } from '../func/colors';
import { PixelType } from '../func/types';
import { nearestThread, Thread } from './catalogue';
import { rgbToLab } from './lab';
import { mergePalette } from './reduce';

/** A colour with how many crosses use it (lower-case `#rrggbb`). */
export type Counted = { hex: string; count: number };
/** old colour → new colour; the same shape the board and the import pixels are recoloured with. */
export type ColorMap = Map<string, string>;

export type PaletteOptions = { snap: boolean; limit: boolean; maxColors: number };

/** The "magnet": every colour → the nearest thread of the catalogue (its screen colour). */
export function snapMap(entries: Counted[], threads: Thread[]): ColorMap {
    return new Map(entries.map(e => [e.hex, nearestThread(e.hex, threads)?.hex.toLowerCase() ?? e.hex]));
}

/** "Fewer colours": merge the rare ones into similar common ones until `target` are left. */
export function mergeMap(entries: Counted[], target: number): ColorMap {
    return mergePalette(entries.map(e => {
        const { r, g, b } = parseColor(e.hex);
        return { key: e.hex, count: e.count, lab: rgbToLab(r, g, b) };
    }), target);
}

/** Counts per new colour after `map` (several old colours may land on one). */
export function collapse(entries: Counted[], map: ColorMap): Counted[] {
    const sums = new Map<string, number>();
    for (const e of entries) {
        const to = map.get(e.hex) ?? e.hex;
        sums.set(to, (sums.get(to) ?? 0) + e.count);
    }
    return [...sums].map(([hex, count]) => ({ hex, count }));
}

/** Snap, then limit: afterwards every colour is a thread, and merging keeps existing colours, so the limit is a limit of threads. */
export function paletteMap(entries: Counted[], { snap, limit, maxColors }: PaletteOptions, threads: Thread[] | undefined): ColorMap {
    let map: ColorMap = new Map(entries.map(e => [e.hex, e.hex]));
    let list = entries;
    const then = (step: ColorMap) => {
        map = new Map([...map].map(([from, via]) => [from, step.get(via) ?? via]));
        list = collapse(list, step);
    };
    if (snap && threads?.length) then(snapMap(list, threads));
    if (limit) then(mergeMap(list, maxColors));
    return map;
}

// ---- photo import: the same thing on a pixel grid ------------------------------------------------
const hexOf = (p: PixelType) => rgbToHex(p.r, p.g, p.b);

export function pixelEntries(pixels: PixelType[][]): Counted[] {
    const counts = new Map<string, number>();
    for (const row of pixels) for (const p of row) {
        if (p.a === 0) continue;
        const hex = hexOf(p);
        counts.set(hex, (counts.get(hex) ?? 0) + 1);
    }
    return [...counts].map(([hex, count]) => ({ hex, count }));
}

/** The import pixels with the palette options applied (alpha is kept). Returns the input when there is nothing to do. */
export function applyPalette(pixels: PixelType[][], options: PaletteOptions, threads: Thread[] | undefined): PixelType[][] {
    if (!(options.snap && threads?.length) && !options.limit) return pixels;
    const map = paletteMap(pixelEntries(pixels), options, threads);
    const rgb = new Map<string, { r: number; g: number; b: number }>();
    return pixels.map(row => row.map(p => {
        if (p.a === 0) return p;
        const to = map.get(hexOf(p));
        if (!to) return p;
        let c = rgb.get(to);
        if (!c) rgb.set(to, c = parseColor(to));
        return { r: c.r, g: c.g, b: c.b, a: p.a };
    }));
}
