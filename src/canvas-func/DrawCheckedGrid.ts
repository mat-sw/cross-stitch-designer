import { canvasBackID, canvasFrontID, mmToPx, pageSizes } from "../Exports";
import { OrientationValues, SizeValues, UnitsValues } from "../func/types";

type GridType = {
    units? : UnitsValues,
    sizingType : boolean,
    orientation? : OrientationValues,
    size? : SizeValues,
    width? : number,
    height? : number,
    step : number,
    ctx? : CanvasRenderingContext2D
}

export default function DrawGrid({units, sizingType, orientation, size, width, height, step, ctx: providedCtx} : GridType) {

    const canvasB = document.getElementById(canvasBackID) as HTMLCanvasElement;
    const canvasF = document.getElementById(canvasFrontID) as HTMLCanvasElement;
    const ctx = providedCtx || canvasB?.getContext("2d");

    if (!canvasB || !canvasF || !ctx) return;

    if (sizingType && orientation && size && units) {
        canvasB.width = pageSizes[size][orientation][units].width * mmToPx;
        canvasB.height = pageSizes[size][orientation][units].height * mmToPx;    
        canvasF.width = pageSizes[size][orientation][units].width * mmToPx;
        canvasF.height = pageSizes[size][orientation][units].height * mmToPx;

        canvasB.style.width = pageSizes[size][orientation][units].width + "mm";
        canvasB.style.height = pageSizes[size][orientation][units].height + "mm";    
        canvasF.style.width = pageSizes[size][orientation][units].width + "mm";
        canvasF.style.height = pageSizes[size][orientation][units].height + "mm";
    } else if (width && height) {
        canvasB.width = 5**2 * width * mmToPx;
        canvasB.height = 5**2 * height * mmToPx;
        canvasF.width = 5**2 * width * mmToPx;
        canvasF.height = 5**2 * height * mmToPx;
        
        canvasB.style.width = 5**2 * width + "mm";
        canvasB.style.height = 5**2 * height + "mm";
        canvasF.style.width = 5**2 * width + "mm";
        canvasF.style.height = 5**2 * height + "mm";

    } else {
        ctx.clearRect(0, 0, canvasB.width, canvasB.height);
        canvasB.width = 0;
        canvasB.height = 0;
        canvasF.width = 0;
        canvasF.height = 0;

        canvasB.style.width = '0px';
        canvasB.style.height = '0px';
        canvasF.style.width = '0px';
        canvasF.style.height = '0px';
        return;
    }
    
    // Wyczyść canvas przed rysowaniem
    ctx.clearRect(0, 0, canvasB.width, canvasB.height);
    ctx.beginPath();
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvasB.width, canvasB.height);
    ctx.stroke();
    ctx.strokeStyle = 'gray';

    for (let x = step, i = 1; x < canvasB.width; x += step, i++) {
        if (i % 5 === 0) ctx.lineWidth = 1;
        else ctx.lineWidth = .3;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvasB.height);
        ctx.stroke();
    }
    for (let y = step, i = 1; y < canvasB.height; y += step, i++) {
        if (i % 5 === 0) ctx.lineWidth = 1;
        else ctx.lineWidth = .3;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvasB.width, y);
        ctx.stroke();
    }
}