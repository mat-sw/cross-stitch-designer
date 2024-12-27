import { mmToPx } from "../Exports";

type EraseType = {
    x : number,
    y : number,
    ctx : CanvasRenderingContext2D
}

export default function Erase({x, y, ctx} : EraseType) { 
    ctx.beginPath();
    ctx.clearRect(x, y, 5*mmToPx, 5*mmToPx);
    ctx.stroke();
}