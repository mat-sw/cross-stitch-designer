// Pure palette reduction. No app imports, so `node scripts/check-reduce.ts` can run it.

export type Entry = { key: string; count: number; lab: [number, number, number] };

/**
 * Merges colours until `target` are left and returns key → surviving key for every entry.
 *
 * Greedy and deterministic: each colour may only be merged into the nearest colour (Lab) that is at least as common,
 * and the merge with the smallest `count × distance²` goes first. So rare colours close to a common one vanish first, a
 * common colour is never dragged to a rarer one, and survivors are always colours that were already there.
 *
 * shortcut: a colour's nearest candidate is cached and refreshed only when that candidate is merged away. A colour that
 * grows by absorbing others can become a better target for a few entries without them noticing; the merge is still
 * valid, just not always the globally cheapest. Revisit if results look off.
 */
export function mergePalette(entries: Entry[], target: number): Map<string, string> {
    const n = entries.length;
    const count = entries.map(e => e.count);
    const alive = new Array<boolean>(n).fill(true);
    const parent = Array.from({ length: n }, (_, i) => i);

    const dist2 = (a: number, b: number) => {
        const p = entries[a].lab, q = entries[b].lab;
        return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
    };
    // j may absorb i when it ranks above it: more stitches, or the same and an earlier entry (so no two merge into each other)
    const outranks = (j: number, i: number) => count[j] > count[i] || (count[j] === count[i] && j < i);

    const nn = new Int32Array(n).fill(-1);
    const cost = new Float64Array(n).fill(Infinity);
    const refresh = (i: number) => {
        let best = -1, bestD = Infinity;
        for (let j = 0; j < n; j++) {
            if (j === i || !alive[j] || !outranks(j, i)) continue;
            const d = dist2(i, j);
            if (d < bestD) { bestD = d; best = j; }
        }
        nn[i] = best;
        cost[i] = best < 0 ? Infinity : count[i] * bestD;
    };
    for (let i = 0; i < n; i++) refresh(i);

    for (let left = n; left > Math.max(1, target); left--) {
        let from = -1;
        for (let i = 0; i < n; i++) if (alive[i] && (from < 0 || cost[i] < cost[from])) from = i;
        const into = nn[from];
        alive[from] = false;
        parent[from] = into;
        count[into] += count[from];
        for (let k = 0; k < n; k++) if (alive[k] && nn[k] === from) refresh(k);
    }

    const root = (i: number): number => (parent[i] === i ? i : (parent[i] = root(parent[i])));
    return new Map(entries.map((e, i) => [e.key, entries[root(i)].key]));
}
