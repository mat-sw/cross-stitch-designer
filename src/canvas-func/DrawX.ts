import { Color } from "../func/types";
import { shade } from "../func/colors";

type DrawType = {
    color : Color,
    lineWidth : number,
    x : number,
    y : number,
    unit : number,
    ctx : CanvasRenderingContext2D
}

/**
 * A matte cross: two round-capped strokes, the bottom one (/) in a darker shade of the thread, the top one (\) in
 * the thread colour. Centre cx,cy; `half` is the distance from the centre to the end of a stroke on each axis.
 */
export function drawCross(ctx: CanvasRenderingContext2D, color: string, cx: number, cy: number, half: number, lineWidth: number) {
    ctx.lineCap = 'round';
    ctx.lineWidth = lineWidth;

    ctx.strokeStyle = shade(color);
    ctx.beginPath();
    ctx.moveTo(cx - half, cy + half);
    ctx.lineTo(cx + half, cy - half);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - half, cy - half);
    ctx.lineTo(cx + half, cy + half);
    ctx.stroke();
}

/** A stroke reaches 33 % of the cell from the centre: 66 % of the cell wide, so a 5 px stroke stays inside its cell. */
export const CROSS_HALF = 0.33;

export default function DrawX({color, lineWidth, x, y, unit, ctx} : DrawType) {
    drawCross(ctx, color, x + 0.5 * unit, y + 0.5 * unit, unit * CROSS_HALF, lineWidth);
}
