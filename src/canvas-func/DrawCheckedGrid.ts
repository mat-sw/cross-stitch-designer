import { canvasBackID, canvasFrontID, fabrics, mmToPx, pageSizes } from "../Exports";
import { Fabric, OrientationValues, SizeValues, UnitsValues } from "../func/types";

type GridType = {
    units? : UnitsValues,
    sizingType : boolean,
    orientation? : OrientationValues,
    size? : SizeValues,
    width? : number,
    height? : number,
    step : number,
    fabric? : Fabric,
    ctx? : CanvasRenderingContext2D
}

export default function DrawGrid({units, sizingType, orientation, size, width, height, step, fabric = 'ecru', ctx: providedCtx} : GridType) {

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
    
    // Aida: fabric colour, a hairline grid (heavier every 5th line, one box) and a hole at each crossing.
    const { bg, dark } = fabrics[fabric];
    const ink = dark ? '255,255,255' : '96,78,52';
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvasB.width, canvasB.height);

    // +.5 keeps 1 px lines crisp; cell centres (where crosses go) are unaffected
    const xs: number[] = [];
    const ys: number[] = [];
    for (let x = step; x < canvasB.width; x += step) xs.push(Math.round(x) + .5);
    for (let y = step; y < canvasB.height; y += step) ys.push(Math.round(y) + .5);

    const strokeLines = (major: boolean, style: string) => {
        ctx.beginPath();
        xs.forEach((x, i) => { if ((i + 1) % 5 === 0 === major) { ctx.moveTo(x, 0); ctx.lineTo(x, canvasB.height); } });
        ys.forEach((y, i) => { if ((i + 1) % 5 === 0 === major) { ctx.moveTo(0, y); ctx.lineTo(canvasB.width, y); } });
        ctx.strokeStyle = style;
        ctx.lineWidth = 1;
        ctx.stroke();
    };
    strokeLines(false, `rgba(${ink},${dark ? .07 : .10})`);
    strokeLines(true, `rgba(${ink},${dark ? .20 : .30})`);

    ctx.fillStyle = `rgba(${ink},${dark ? .16 : .28})`;
    ctx.beginPath();
    [0, ...xs].forEach(x => [0, ...ys].forEach(y => { ctx.moveTo(x + 1.1, y); ctx.arc(x, y, 1.1, 0, Math.PI * 2); }));
    ctx.fill();
}
