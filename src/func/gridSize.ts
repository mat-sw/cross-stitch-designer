import { pageSizes } from '../Exports';
import { OrientationValues, SizeValues } from './types';

type Sizing = {
    preSizes: boolean;
    size: SizeValues;
    orientation: OrientationValues;
    boxesWidth: number;
    boxesHeight: number;
};

/** Physical size of the canvas and how many whole crosses (5 mm) fit on it. A box is 5 × 5 crosses = 25 mm. */
export function gridSize({ preSizes, size, orientation, boxesWidth, boxesHeight }: Sizing) {
    const mm = preSizes ? pageSizes[size][orientation].mm : { width: boxesWidth * 25, height: boxesHeight * 25 };
    return {
        widthMm: mm.width,
        heightMm: mm.height,
        cols: Math.floor(mm.width / 5),
        rows: Math.floor(mm.height / 5),
    };
}
