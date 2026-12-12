import { useMemo } from 'react';
import { X } from '../Exports';
import { toHex } from '../func/colors';

export type LegendEntry = { hex: string; count: number };

/** Colours on the board with their stitch counts, most used first. Derived from `board`, never stored. */
export function useLegend(board: X[]): LegendEntry[] {
    return useMemo(() => {
        const counts = new Map<string, number>();
        for (const cross of board) {
            const hex = toHex(cross.state.color);
            counts.set(hex, (counts.get(hex) ?? 0) + 1);
        }
        return [...counts].map(([hex, count]) => ({ hex, count })).sort((a, b) => b.count - a.count || (a.hex < b.hex ? -1 : 1));
    }, [board]);
}
