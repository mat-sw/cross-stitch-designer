// Run: node scripts/check-vector.ts
import { buildModel, toPdf, toSvg } from '../src/canvas-func/vector.ts';
import type { VectorInput } from '../src/canvas-func/vector.ts';

const ok = (cond: boolean, msg: string) => { if (!cond) throw new Error('FAILED: ' + msg); };

const mmToPx = 3.7795275591;
const unit = 5 * mmToPx;
const base: VectorInput = {
    width: 210 * mmToPx, height: 297 * mmToPx, cols: 42, rows: 59, unit, half: unit * 0.33,
    fabric: [251, 249, 243], ink: [96, 78, 52], alpha: { minor: .1, major: .3, dot: .28 },
    crosses: [
        { x: 0, y: 0, color: [255, 0, 0], shade: [209, 0, 0], lineWidth: 2 },
        { x: unit, y: 0, color: [255, 0, 0], shade: [209, 0, 0], lineWidth: 2 },
        { x: 0, y: unit, color: [0, 0, 255], shade: [0, 0, 209], lineWidth: 3 },
    ],
    numbers: true, left: 24, top: 20,
};

// threads: 2 colours = 2 thread layers + 2 shade layers on top of the 3 grid layers; 2 segments per cross
const m = buildModel(base);
ok(m.layers.length === 3 + 4, 'grid layers + one shade and one thread layer per colour');
ok(m.layers.slice(3).reduce((n, l) => n + l.segs.length / 4, 0) === 6, 'two segments per cross');
ok(m.labels.length === 4 + 5, 'ruler numbers every 10: 4 columns, 5 rows');
ok(Math.abs(m.w - (24 + 210 * mmToPx)) < 1e-6 && Math.abs(m.h - (20 + 297 * mmToPx)) < 1e-6, 'margins are added to the picture size');

// numbering off: no labels, no margins, so the page is exactly the canvas
const bare = buildModel({ ...base, numbers: false });
ok(bare.labels.length === 0 && bare.fabric.x === 0 && bare.fabric.y === 0, 'no numbering, no margin');

// empty board still has the fabric and the grid
ok(buildModel({ ...base, crosses: [] }).layers.length === 3, 'empty board: grid only');

const svg = toSvg(bare, mmToPx);
ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), 'svg is one element');
ok(svg.includes('width="210mm"') && svg.includes('height="297mm"'), 'svg is sized in mm');
ok(!svg.includes('<text'), 'no numbers in svg when off');
ok(toSvg(m, mmToPx).includes('<text'), 'numbers in svg when on');

// pdf: A4 in points, and every xref entry points at its "N 0 obj"
const pdf = toPdf(bare);
ok(pdf.startsWith('%PDF-1.4') && pdf.trimEnd().endsWith('%%EOF'), 'pdf header and trailer');
ok(/\/MediaBox \[0 0 595\.28 841\.89\]/.test(pdf), 'A4 page: ' + /MediaBox[^\]]*\]/.exec(pdf)?.[0]);
const xrefAt = Number(/startxref\n(\d+)/.exec(pdf)![1]);
ok(pdf.slice(xrefAt, xrefAt + 4) === 'xref', 'startxref points at xref');
const entries = [...pdf.slice(xrefAt).matchAll(/^(\d{10}) 00000 n $/gm)].map(x => Number(x[1]));
ok(entries.length === 5, 'five objects');
entries.forEach((off, i) => ok(pdf.slice(off).startsWith(`${i + 1} 0 obj`), `xref entry ${i + 1}`));
const len = Number(/\/Length (\d+)/.exec(pdf)![1]);
const start = pdf.indexOf('stream\n') + 7;
ok(pdf.slice(start + len).startsWith('\nendstream'), 'stream /Length matches the content');

console.log('vector: all checks passed');
