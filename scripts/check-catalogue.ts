// Run: node scripts/check-catalogue.ts
import dmc from '../src/colors/data/dmc.json' with { type: 'json' };
import { deltaE2000, rgbToLab } from '../src/colors/lab.ts';

const ok = (cond: boolean, msg: string) => { if (!cond) throw new Error('FAILED: ' + msg); };

ok(dmc.threads.length === 489, `489 DMC threads, got ${dmc.threads.length}`);
ok(new Set(dmc.threads.map(t => t.code)).size === dmc.threads.length, 'codes are unique');
for (const t of dmc.threads) {
    ok(/^#[0-9A-F]{6}$/.test(t.hex), `${t.code}: hex ${t.hex}`);
    ok(t.name.en.length > 0 && t.name.pl.length > 0 && !t.name.pl.includes('?'), `${t.code}: both names set`);
    ok(!/\b(Grn|Vy|VD|Darkv)\b|  /.test(t.name.en), `${t.code}: upstream typo left in "${t.name.en}"`);
}

// catalogue.ts itself imports React, so the lookup is re-done here with the same Lab maths
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
const nearest = (hex: string) => {
    const lab = rgbToLab(...rgb(hex));
    return dmc.threads.reduce((a, b) => deltaE2000(lab, rgbToLab(...rgb(b.hex))) < deltaE2000(lab, rgbToLab(...rgb(a.hex))) ? b : a);
};
ok(nearest('#C12041').code === '309', 'an exact colour finds its own thread');
ok(nearest('#c22f38').code === '321', 'a near-miss red is DMC 321');
console.log('catalogue: all checks passed');
