import { useEffect, useRef } from "react";
import DrawX from "../canvas-func/DrawX";
import DrawGrid from "../canvas-func/DrawCheckedGrid";
import Erase from "../canvas-func/Erase";
import { canvasBackID, canvasFrontID, unit, X } from "../Exports";

import '../styling/Canvas.scss';
import { useCanvas } from "../context/CanvasContext";

export default function MyCanvas() {
    const canvasFront = useRef<HTMLCanvasElement>(null);
    const { state, actions } = useCanvas();
    const { mobileAction, size, color, lineWidth, orientation, preSizes: sizingType, boxesHeight: height, boxesWidth: width, board, draw, redrawKey } = state;
    const { applyBoard, undo } = actions;

    // Event handlers read the latest board without being re-bound on every change
    const boardRef = useRef<X[]>(board);
    boardRef.current = board;
    // Last painted cell of the current stroke: mousemove fires many times per cell
    const lastCell = useRef('');

    // Full repaint: grid changed, or board replaced wholesale (undo, image import, clear).
    // DrawGrid resizes both canvases, which also wipes the front one.
    useEffect(() => {
        DrawGrid({units: "mm", sizingType, orientation, size, width, height, step: unit});
        const ctx = canvasFront.current?.getContext('2d');
        if (!ctx) return;
        boardRef.current.forEach(obj => {
            DrawX({color: obj.state.color, lineWidth: obj.state.lineWidth, x: obj.state.x, y: obj.state.y, unit, ctx});
        });
    }, [orientation, size, width, height, sizingType, redrawKey]);

    useEffect(() => {
        const handleUndo = (event: KeyboardEvent) => {
            // Ctrl+Z on Windows/Linux, Cmd+Z on macOS
            if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z') {
                event.preventDefault();
                undo();
            }
        };
        window.addEventListener('keydown', handleUndo);
        return () => window.removeEventListener('keydown', handleUndo);
    }, [undo]);

    useEffect(() => {
        const canvas = canvasFront.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const paintCell = (countx: number, county: number) => {
            const x = countx * unit;
            const y = county * unit;
            const key = `${x},${y}`;
            if (key === lastCell.current || x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return;
            lastCell.current = key;

            const existing = boardRef.current.find(obj => obj.state.x === x && obj.state.y === y);
            const otherCells = (arr: X[]) => arr.filter(obj => obj.state.x !== x || obj.state.y !== y);
            if (draw) {
                if (existing?.state.color === color && existing.state.lineWidth === lineWidth) return;
                const cross = new X({color, lineWidth, x, y, type: 'draw'});
                applyBoard(arr => otherCells(arr).concat(cross));
                Erase({x, y, ctx});
                DrawX({color, lineWidth, x, y, unit, ctx});
            } else if (existing) {
                applyBoard(otherCells);
                Erase({x, y, ctx});
            }
        };

        const handleMouseDown = (event: MouseEvent) => {
            if (event.button !== 0) return;
            lastCell.current = '';
            paintCell(Math.floor(event.offsetX / unit), Math.floor(event.offsetY / unit));
        };
        const handleMouseMove = (event: MouseEvent) => {
            if (event.buttons & 1) paintCell(Math.floor(event.offsetX / unit), Math.floor(event.offsetY / unit));
        };
        const handleTouchStart = () => { lastCell.current = ''; };
        const handleTouchMove = (event: TouchEvent) => {
            if (!mobileAction) return;
            event.preventDefault();
            const rect = canvas.getBoundingClientRect();
            paintCell(Math.floor((event.touches[0].clientX - rect.left) / unit), Math.floor((event.touches[0].clientY - rect.top) / unit));
        };

        canvas.addEventListener('mousedown', handleMouseDown);
        canvas.addEventListener('mousemove', handleMouseMove);
        canvas.addEventListener('touchstart', handleTouchStart);
        canvas.addEventListener('touchmove', handleTouchMove);
        return () => {
            canvas.removeEventListener('mousedown', handleMouseDown);
            canvas.removeEventListener('mousemove', handleMouseMove);
            canvas.removeEventListener('touchstart', handleTouchStart);
            canvas.removeEventListener('touchmove', handleTouchMove);
        };
    }, [draw, color, lineWidth, mobileAction, applyBoard]);

    return (
        <div className="section" id="canvas-section">
            <canvas id={canvasBackID}></canvas>
            <canvas id={canvasFrontID} ref={canvasFront}></canvas>
        </div>
    )
}
