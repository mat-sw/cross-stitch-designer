import { mmToPx, pageSizes } from "../Exports";
import { canvasBackID, canvasFrontID } from "../Exports";

export default function DrawGrid({units, orientation, size, step}) {
    // const DPI = 300;  // need to have a selected dots per unit in this case inches
    // incase you are using mm you need to convert
    // const sizeWidth = pageSizes[size][orientation][units].width;  // canvas intended print size in units = "inch"
    // const sizeHeight = pageSizes[size][orientation][units].height;

    var canvasB = document.getElementById(canvasBackID);
    canvasB.width = pageSizes[size][orientation][units].width * mmToPx;
    canvasB.height = pageSizes[size][orientation][units].height * mmToPx;

    var canvasF = document.getElementById(canvasFrontID);
    canvasF.width = pageSizes[size][orientation][units].width * mmToPx;
    canvasF.height = pageSizes[size][orientation][units].height * mmToPx;
    // canvas.width = DPI * sizeWidth;
    // canvas.height = DPI * sizeHeight;
    // console.log(pageSizes[size][orientation][units]);
    canvasB.style.width = pageSizes[size][orientation][units].width + "mm";
    canvasB.style.height = pageSizes[size][orientation][units].height + "mm";

    canvasF.style.width = pageSizes[size][orientation][units].width + "mm";
    canvasF.style.height = pageSizes[size][orientation][units].height + "mm";
    // canvas.style.width = ((sizeWidth / pageSizes[size][orientation][units].width) * innerHeight) + "px";
    // canvas.style.height = Math.round((sizeHeight / pageSizes[size][orientation][units].width) * innerWidth) + "px";

    var ctx = canvasB.getContext("2d");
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