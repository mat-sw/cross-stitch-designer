import { aida, fabrics, mmToPx, RULER_LEFT, RULER_TOP, unit } from '../Exports';
import { CanvasState } from '../context/CanvasContext';
import { gridSize } from '../func/gridSize';
import { parseColor, shade } from '../func/colors';
import { CROSS_HALF } from './DrawX';
import { buildModel, RGB, toPdf, toSvg } from './vector';

const rgb = (color: string): RGB => { const { r, g, b } = parseColor(color); return [r, g, b]; };

/** The pattern as shown on screen (fabric, grid, crosses, optional ruler numbers) as a vector file. */
export function exportPattern(kind: 'svg' | 'pdf', state: CanvasState): Blob {
    const { widthMm, heightMm, cols, rows } = gridSize(state);
    const { bg, dark } = fabrics[state.fabric];
    const a = aida(dark);
    const model = buildModel({
        width: widthMm * mmToPx,
        height: heightMm * mmToPx,
        cols, rows, unit,
        half: unit * CROSS_HALF,
        fabric: rgb(bg),
        ink: a.ink as RGB,
        alpha: a,
        crosses: state.board.map(({ state: c }) => ({ x: c.x, y: c.y, color: rgb(c.color), shade: rgb(shade(c.color)), lineWidth: c.lineWidth })),
        numbers: state.numbers, left: RULER_LEFT, top: RULER_TOP,
    });
    return kind === 'svg'
        ? new Blob([toSvg(model, mmToPx)], { type: 'image/svg+xml' })
        : new Blob([toPdf(model)], { type: 'application/pdf' });
}
