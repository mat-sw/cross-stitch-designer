import { HEX } from './types';

export type Rgba = { r: number; g: number; b: number; a: number };

const rgbaRe = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/;

/** Reads the two shapes the board stores: `#rrggbb` (picker) and `rgba(r, g, b, a)` (photo import). */
export function parseColor(color: string): Rgba {
    if (color[0] === '#') {
        const h = color.length === 4 ? color.slice(1).replace(/./g, '$&$&') : color.slice(1, 7);
        const n = parseInt(h, 16);
        return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
    }
    const m = rgbaRe.exec(color);
    return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : { r: 0, g: 0, b: 0, a: 1 };
}

const hex2 = (n: number) => n.toString(16).padStart(2, '0');

export const rgbToHex = (r: number, g: number, b: number) => `#${hex2(r)}${hex2(g)}${hex2(b)}` as HEX;

/** Opaque lower-case hex of any board colour (alpha dropped): the key the legend groups by. */
export function toHex(color: string): HEX {
    const { r, g, b } = parseColor(color);
    return rgbToHex(r, g, b);
}

const shadeCache = new Map<string, string>();

/** The darker shade used for the bottom stroke of a cross (about 82 % of the thread colour). */
export function shade(color: string, k = 0.82): string {
    let s = shadeCache.get(color);
    if (s === undefined) {
        const { r, g, b, a } = parseColor(color);
        s = `rgba(${Math.round(r * k)}, ${Math.round(g * k)}, ${Math.round(b * k)}, ${a})`;
        if (shadeCache.size > 4000) shadeCache.clear();
        shadeCache.set(color, s);
    }
    return s;
}
