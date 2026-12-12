// Run: node scripts/check-colors.ts
import { deltaE2000, rgbToLab } from '../src/colors/lab.ts';
import type { Lab } from '../src/colors/lab.ts';

const ok = (cond: boolean, msg: string) => { if (!cond) throw new Error('FAILED: ' + msg); };
const near = (a: number, b: number, tol = 1e-4) => Math.abs(a - b) <= tol;

// Reference pairs from Sharma, Wu & Dalal (2005), "The CIEDE2000 Color-Difference Formula", table 1
const pairs: [Lab, Lab, number][] = [
    [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
    [[50, 3.1571, -77.2803], [50, 0, -82.7485], 2.8615],
    [[50, 2.8361, -74.02], [50, 0, -82.7485], 3.4412],
    [[50, -1.3802, -84.2814], [50, 0, -82.7485], 1.0],
    [[50, 2.5, 0], [50, 0, -2.5], 4.3065],
    [[50, 2.5, 0], [73, 25, -18], 27.1492],
    [[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644],
    [[22.7233, 20.0904, -46.694], [23.0331, 14.973, -42.5619], 2.0373],
];
for (const [a, b, want] of pairs) {
    ok(near(deltaE2000(a, b), want), `ΔE2000 ${a} vs ${b}: got ${deltaE2000(a, b)}, want ${want}`);
    ok(near(deltaE2000(b, a), want), 'symmetric');
}

const white = rgbToLab(255, 255, 255), black = rgbToLab(0, 0, 0);
ok(near(white[0], 100, 0.01) && Math.abs(white[1]) < 0.01 && Math.abs(white[2]) < 0.01, 'white is L=100, a=b=0');
ok(near(black[0], 0, 0.01), 'black is L=0');
ok(deltaE2000(white, white) === 0, 'identical colours: 0');

// Lab, not RGB: a dark red is nearer to a dark pink than to a dark green of the same RGB distance
const red = rgbToLab(160, 30, 40);
ok(deltaE2000(red, rgbToLab(180, 60, 80)) < deltaE2000(red, rgbToLab(50, 140, 40)), 'red is nearer to pink than to green');
console.log('colour distance: all checks passed');
