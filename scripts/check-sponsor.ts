// Run: node scripts/check-sponsor.ts
import { decide, emptyState, MIN_GAP } from '../src/sponsor/reminder.ts';

const ok = (cond: boolean, msg: string) => { if (!cond) throw new Error('FAILED: ' + msg); };
const DAY = 864e5;
import type { SponsorState } from '../src/sponsor/reminder.ts';

// Simulates N downloads, `gapDays` apart, and returns the download numbers that showed the reminder.
function run(n: number, gapDays: number, start: SponsorState = emptyState()) {
    let s = start, shown: number[] = [];
    for (let i = 1; i <= n; i++) {
        const r = decide(s, i * gapDays * DAY, 6, () => 0.5);
        s = r.next;
        if (r.textIndex !== null) shown.push(s.downloads);
    }
    return { shown, s };
}

ok(JSON.stringify(run(2, 40).shown) === '[]', 'never on the 1st or 2nd download');
ok(JSON.stringify(run(31, 40).shown) === '[3,10,20,30]', 'on the 3rd, then every 10th (gaps > 30 days)');
ok(JSON.stringify(run(31, 1).shown) === '[3]', 'at most once every 30 days: 10th, 20th, 30th are only 7-27 days after the 3rd');
ok(JSON.stringify(run(31, 4).shown) === '[3,20,30]', '4-day gaps: the 10th is 28 days after the 3rd (skipped), the 20th and 30th are far enough apart');
ok(run(10, 1, { ...emptyState(), optedOut: true }).shown.length === 0, 'never again after opting out');

// never the same text twice in a row, over every random draw
for (let i = 0; i < 6; i++) {
    const r = decide({ ...emptyState(), downloads: 2, lastTextIndex: 3 }, 0, 6, () => i / 6);
    ok(r.textIndex !== null && r.textIndex !== 3, 'text differs from the last one');
}
ok(decide({ ...emptyState(), downloads: 2 }, 0, 1, () => 0).textIndex === 0, 'a single text may repeat');
ok(decide({ ...emptyState(), downloads: 2 }, 0, 0).textIndex === null, 'no texts, no reminder');
ok(MIN_GAP === 30 * DAY, '30 days');
console.log('sponsor reminder: all checks passed');
