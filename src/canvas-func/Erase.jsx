import { mmToPx } from "../Exports";

export default function Erase({x, y, ctx}) { 
    ctx.beginPath();
    ctx.clearRect(x, y, 5*mmToPx, 5*mmToPx);
    ctx.stroke();
}