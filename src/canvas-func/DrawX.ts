import { mmToPx } from "../Exports";
import { Color } from "../func/types";

type DrawType = {
    color : Color,
    lineWidth : number,
    x : number,
    y : number,
    unit : number,
    ctx : CanvasRenderingContext2D
}

export default function DrawX({color, lineWidth, x, y, unit, ctx} : DrawType) {    
    const lineLength = 5 * mmToPx - 3;
    x += 0.5 * unit;
    y += 0.5 * unit;
    
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    
    ctx.beginPath();
    ctx.moveTo(x - lineLength / 2, y - lineLength / 2);
    ctx.lineTo(x + lineLength / 2, y + lineLength / 2);
    ctx.stroke();

    ctx.moveTo(x + lineLength / 2, y - lineLength / 2);
    ctx.lineTo(x - lineLength / 2, y + lineLength / 2);
    ctx.stroke();
}