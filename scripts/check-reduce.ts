// Run: node scripts/check-reduce.ts
import { mergePalette } from '../src/colors/reduce.ts';
import type { Entry } from '../src/colors/reduce.ts';

const ok = (cond: boolean, msg: string) => { if (!cond) throw new Error('FAILED: ' + msg); };
const e = (key: string, count: number, lab: [number, number, number]): Entry => ({ key, count, lab });

// two reds, two blues, one green: far apart in Lab
const reds: Entry[] = [e('red', 100, [50, 60, 40]), e('red2', 10, [51, 58, 38])];
const blues: Entry[] = [e('blue', 80, [30, 20, -60]), e('blue2', 5, [31, 22, -58])];
const all = [...reds, ...blues, e('green', 40, [60, -60, 50])];
const uniq = (m: Map<string, string>) => new Set(m.values()).size;

const m4 = mergePalette(all, 4);
ok(uniq(m4) === 4, 'target 4 leaves four colours');
ok(m4.get('blue2') === 'blue' || m4.get('red2') === 'red', 'the rarest near-duplicate goes first into its common twin');
const m3 = mergePalette(all, 3);
ok(uniq(m3) === 3 && m3.get('red2') === 'red' && m3.get('blue2') === 'blue', 'both near-duplicates merged at target 3');
const m2 = mergePalette(all, 2);
ok(uniq(m2) === 2, 'target 2');
ok(m2.get('green') !== 'green', 'the smallest distinct colour (green, 40) merges before the big ones');
ok(m2.get('red') === 'red' && m2.get('blue') === 'blue', 'common colours are never moved');

// survivors are original colours, and every entry maps to a survivor (chains resolved)
for (const t of [1, 2, 3, 4, 5]) {
    const m = mergePalette(all, t);
    const survivors = new Set(m.values());
    ok(survivors.size === t, `target ${t} gives ${t} colours`);
    ok([...survivors].every(s => m.get(s) === s), `survivors map to themselves (target ${t})`);
}

// target at or above the number of colours changes nothing; target below 1 keeps one
ok([...mergePalette(all, 99)].every(([k, v]) => k === v), 'target above size is the identity');
ok(uniq(mergePalette(all, 0)) === 1, 'target 0 still leaves one colour');
ok(mergePalette([], 3).size === 0, 'empty palette');

// equal counts must not merge into each other (no cycles) and the result is deterministic
const twins = [e('a', 5, [50, 0, 0]), e('b', 5, [50, 1, 0])];
const t1 = mergePalette(twins, 1);
ok(t1.get('a') === 'a' && t1.get('b') === 'a', 'ties: the earlier entry survives');
ok(JSON.stringify([...mergePalette(all, 3)]) === JSON.stringify([...mergePalette(all, 3)]), 'deterministic');

// a long grey ramp reduces to the requested size quickly
const ramp = Array.from({ length: 2000 }, (_, i) => e('g' + i, 1 + (i % 7), [i / 20, 0, 0]));
const t0 = Date.now();
ok(uniq(mergePalette(ramp, 30)) === 30, '2000 → 30');
ok(Date.now() - t0 < 1500, 'fast enough: ' + (Date.now() - t0) + ' ms');

console.log('reduce: all checks passed');
