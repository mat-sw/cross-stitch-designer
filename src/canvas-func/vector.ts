// Pure geometry → SVG / PDF. No DOM and no app imports, so `node scripts/check-vector.ts` can run it.
// Everything is in canvas pixels (y down); `exportPattern.ts` adapts the app state to VectorInput.

export type RGB = [number, number, number];

export type VectorInput = {
    /** Canvas size in px (without the ruler margins). */
    width: number;
    height: number;
    /** Whole crosses along each side; decides the ruler numbers. */
    cols: number;
    rows: number;
    /** One cell in px, and the distance from a cross centre to the end of one of its strokes. */
    unit: number;
    half: number;
    fabric: RGB;
    ink: RGB;
    alpha: { minor: number; major: number; dot: number };
    crosses: { x: number; y: number; color: RGB; shade: RGB; lineWidth: number }[];
    /** Ruler numbers every 10 crosses, in margins of `left` / `top` px. */
    numbers: boolean;
    left: number;
    top: number;
};

type Layer = { color: RGB; width: number; round: boolean; segs: number[] };
type Label = { x: number; y: number; text: string; anchor: 'middle' | 'end' };
export type VectorModel = { w: number; h: number; fabric: { x: number; y: number; w: number; h: number; color: RGB }; layers: Layer[]; labels: Label[] };

const FONT_SIZE = 11;
const LABEL_COLOR: RGB = [107, 102, 94];
const mix = (bg: RGB, ink: RGB, a: number): RGB => bg.map((c, i) => Math.round(c + (ink[i] - c) * a)) as RGB;

export function buildModel(p: VectorInput): VectorModel {
    const left = p.numbers ? p.left : 0;
    const top = p.numbers ? p.top : 0;

    // Grid lines are not translucent: the colour is pre-mixed with the fabric, which is all they ever sit on
    const xs: number[] = [];
    const ys: number[] = [];
    for (let x = p.unit; x < p.width - 1e-6; x += p.unit) xs.push(x);
    for (let y = p.unit; y < p.height - 1e-6; y += p.unit) ys.push(y);
    const lines = (major: boolean): number[] => {
        const segs: number[] = [];
        xs.forEach((x, i) => { if ((i + 1) % 5 === 0 === major) segs.push(left + x, top, left + x, top + p.height); });
        ys.forEach((y, i) => { if ((i + 1) % 5 === 0 === major) segs.push(left, top + y, left + p.width, top + y); });
        return segs;
    };
    // A zero-length segment with a round cap is a dot (both SVG and PDF paint it)
    const dots: number[] = [];
    [0, ...xs].forEach(x => [0, ...ys].forEach(y => dots.push(left + x, top + y, left + x, top + y)));

    const layers: Layer[] = [
        { color: mix(p.fabric, p.ink, p.alpha.minor), width: 1, round: false, segs: lines(false) },
        { color: mix(p.fabric, p.ink, p.alpha.major), width: 1, round: false, segs: lines(true) },
        { color: mix(p.fabric, p.ink, p.alpha.dot), width: 2.2, round: true, segs: dots },
    ];

    // One layer per (colour, width): a cross is two round-capped strokes, the bottom one (/) in the shade
    const shades = new Map<string, Layer>();
    const threads = new Map<string, Layer>();
    const layerFor = (map: Map<string, Layer>, color: RGB, width: number) => {
        const key = `${color}|${width}`;
        let l = map.get(key);
        if (!l) map.set(key, l = { color, width, round: true, segs: [] });
        return l;
    };
    for (const c of p.crosses) {
        const cx = left + c.x + p.unit / 2, cy = top + c.y + p.unit / 2, h = p.half;
        layerFor(shades, c.shade, c.lineWidth).segs.push(cx - h, cy + h, cx + h, cy - h);
        layerFor(threads, c.color, c.lineWidth).segs.push(cx - h, cy - h, cx + h, cy + h);
    }
    layers.push(...shades.values(), ...threads.values());

    const labels: Label[] = [];
    if (p.numbers) {
        for (let n = 10; n <= p.cols; n += 10) labels.push({ x: left + n * p.unit, y: 12, text: String(n), anchor: 'middle' });
        for (let n = 10; n <= p.rows; n += 10) labels.push({ x: left - 4, y: top + n * p.unit + 4, text: String(n), anchor: 'end' });
    }

    return { w: left + p.width, h: top + p.height, fabric: { x: left, y: top, w: p.width, h: p.height, color: p.fabric }, layers, labels };
}

const n2 = (n: number) => String(Math.round(n * 100) / 100);
const hex = (c: RGB) => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');

/** SVG sized in millimetres (96 dpi), so it prints at the real 5 mm per cross. */
export function toSvg(m: VectorModel, pxPerMm: number): string {
    const out = [
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n2(m.w)} ${n2(m.h)}" width="${n2(m.w / pxPerMm)}mm" height="${n2(m.h / pxPerMm)}mm">`,
        `<rect width="${n2(m.w)}" height="${n2(m.h)}" fill="#ffffff"/>`,
        `<rect x="${n2(m.fabric.x)}" y="${n2(m.fabric.y)}" width="${n2(m.fabric.w)}" height="${n2(m.fabric.h)}" fill="${hex(m.fabric.color)}"/>`,
    ];
    for (const l of m.layers) {
        if (!l.segs.length) continue;
        let d = '';
        for (let i = 0; i < l.segs.length; i += 4) d += `M${n2(l.segs[i])} ${n2(l.segs[i + 1])}L${n2(l.segs[i + 2])} ${n2(l.segs[i + 3])}`;
        out.push(`<path d="${d}" fill="none" stroke="${hex(l.color)}" stroke-width="${n2(l.width)}" stroke-linecap="${l.round ? 'round' : 'butt'}"/>`);
    }
    if (m.labels.length) {
        out.push(`<g fill="${hex(LABEL_COLOR)}" font-family="Courier New, monospace" font-size="${FONT_SIZE}">`);
        for (const t of m.labels) out.push(`<text x="${n2(t.x)}" y="${n2(t.y)}" text-anchor="${t.anchor}">${t.text}</text>`);
        out.push('</g>');
    }
    out.push('</svg>');
    return out.join('\n');
}

/**
 * A one-page PDF with the page the size of the whole picture (so A4 with no numbering is exactly A4).
 * shortcut: the content stream is not compressed; use CompressionStream('deflate') + /FlateDecode if big patterns get heavy.
 */
export function toPdf(m: VectorModel): string {
    const k = 0.75; // 96 dpi px → pt
    const c = (v: RGB) => v.map(x => (x / 255).toFixed(3)).join(' ');
    const ops = [
        `${k} 0 0 -${k} 0 ${n2(m.h * k)} cm`, // y down, like the canvas
        `${c(m.fabric.color)} rg ${n2(m.fabric.x)} ${n2(m.fabric.y)} ${n2(m.fabric.w)} ${n2(m.fabric.h)} re f`,
    ];
    for (const l of m.layers) {
        if (!l.segs.length) continue;
        ops.push(`${l.round ? 1 : 0} J ${n2(l.width)} w ${c(l.color)} RG`);
        // stroke in chunks: viewers cap the length of a single path
        for (let from = 0; from < l.segs.length; from += 4 * 2000) {
            let path = '';
            for (let i = from; i < Math.min(l.segs.length, from + 4 * 2000); i += 4) path += `${n2(l.segs[i])} ${n2(l.segs[i + 1])} m ${n2(l.segs[i + 2])} ${n2(l.segs[i + 3])} l\n`;
            ops.push(path + 'S');
        }
    }
    if (m.labels.length) {
        ops.push(`${c(LABEL_COLOR)} rg`);
        for (const t of m.labels) {
            const width = t.text.length * 0.6 * FONT_SIZE; // Courier advance
            const x = t.anchor === 'middle' ? t.x - width / 2 : t.x - width;
            ops.push(`BT /F1 ${FONT_SIZE} Tf 1 0 0 -1 ${n2(x)} ${n2(t.y)} Tm (${t.text}) Tj ET`);
        }
    }
    const content = ops.join('\n');
    const objs = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n2(m.w * k)} ${n2(m.h * k)}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>`,
        `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
        '<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>',
    ];
    // Everything is ASCII, so string length is byte length and the xref offsets can be taken from it
    let pdf = '%PDF-1.4\n';
    const offsets = objs.map((o, i) => {
        const at = pdf.length;
        pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
        return at;
    });
    const xref = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map(o => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
    return pdf + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
}
