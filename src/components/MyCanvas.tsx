import { useEffect, useLayoutEffect, useRef, useState } from "react";
import DrawX from "../canvas-func/DrawX";
import DrawGrid from "../canvas-func/DrawCheckedGrid";
import Erase from "../canvas-func/Erase";
import { canvasBackID, canvasFrontID, mmToPx, RULER_LEFT, RULER_TOP, unit, X } from "../Exports";
import { gridSize } from "../func/gridSize";
import { toHex } from "../func/colors";

import '../styling/canvas.scss';
import { useCanvas } from "../context/CanvasContext";

export default function MyCanvas({ zoom = 1, fit = false }: { zoom?: number; fit?: boolean }) {
    const canvasFront = useRef<HTMLCanvasElement>(null);
    const markerRef = useRef<HTMLDivElement>(null);
    const tagRef = useRef<HTMLSpanElement>(null);
    const { state, actions } = useCanvas();
    const { mobileAction, size, color, lineWidth, orientation, preSizes: sizingType, boxesHeight: height, boxesWidth: width, board, draw, picking, redrawKey, fabric, numbers } = state;
    const { applyBoard, undo, setColor, setDraw } = actions;

    // Event handlers read the latest board without being re-bound on every change
    const boardRef = useRef<X[]>(board);
    boardRef.current = board;
    // Last painted cell of the current stroke: mousemove fires many times per cell
    const lastCell = useRef('');
    // false while a pipette click is held: dragging after it must not paint
    const painting = useRef(true);

    // Full repaint: grid changed, or board replaced wholesale (undo, image import, clear).
    // DrawGrid resizes both canvases, which also wipes the front one.
    useEffect(() => {
        DrawGrid({units: "mm", sizingType, orientation, size, width, height, step: unit, fabric});
        const ctx = canvasFront.current?.getContext('2d');
        if (!ctx) return;
        boardRef.current.forEach(obj => {
            DrawX({color: obj.state.color, lineWidth: obj.state.lineWidth, x: obj.state.x, y: obj.state.y, unit, ctx});
        });
    }, [orientation, size, width, height, sizingType, redrawKey, fabric]);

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

        // Pipette: takes the colour from the board (exact), not from screen pixels (a cross is anti-aliased and shaded)
        const pickCell = (countx: number, county: number) => {
            const cross = boardRef.current.find(obj => obj.state.x === countx * unit && obj.state.y === county * unit);
            if (!cross) return;
            setColor(toHex(cross.state.color));
            setDraw(true); // also leaves the pipette tool
        };

        const handleMouseDown = (event: MouseEvent) => {
            if (event.button !== 0) return;
            lastCell.current = '';
            const cx = Math.floor(event.offsetX / unit), cy = Math.floor(event.offsetY / unit);
            painting.current = !(picking || event.altKey);
            if (painting.current) paintCell(cx, cy);
            else pickCell(cx, cy);
        };
        const handleMouseMove = (event: MouseEvent) => {
            if (painting.current && event.buttons & 1) paintCell(Math.floor(event.offsetX / unit), Math.floor(event.offsetY / unit));
        };
        const handleTouchStart = () => { lastCell.current = ''; };
        const handleTouchMove = (event: TouchEvent) => {
            if (!mobileAction || picking) return;
            event.preventDefault();
            const rect = canvas.getBoundingClientRect();
            // rect is in screen px; canvas.width is in canvas px. They differ when the canvas is zoomed (tablet).
            const k = canvas.width / rect.width;
            paintCell(Math.floor((event.touches[0].clientX - rect.left) * k / unit), Math.floor((event.touches[0].clientY - rect.top) * k / unit));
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
    }, [draw, picking, color, lineWidth, mobileAction, applyBoard, setColor, setDraw]);

    // Cursor marker with the hovered cell's coordinates. Moved straight on the DOM: no re-render per mouse move.
    useEffect(() => {
        const canvas = canvasFront.current;
        const marker = markerRef.current;
        const tag = tagRef.current;
        if (!canvas || !marker || !tag || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        const move = (event: MouseEvent) => {
            const cx = Math.floor(event.offsetX / unit);
            const cy = Math.floor(event.offsetY / unit);
            marker.hidden = cx * unit >= canvas.width || cy * unit >= canvas.height;
            marker.style.transform = `translate(${cx * unit}px, ${cy * unit}px)`;
            tag.textContent = `x ${cx + 1} · y ${cy + 1}`;
        };
        const leave = () => { marker.hidden = true; };
        canvas.addEventListener('mousemove', move);
        canvas.addEventListener('mouseleave', leave);
        return () => {
            canvas.removeEventListener('mousemove', move);
            canvas.removeEventListener('mouseleave', leave);
        };
    }, []);

    const { cols, rows, widthMm, heightMm } = gridSize(state);
    const left = numbers ? RULER_LEFT : 0;
    const top = numbers ? RULER_TOP : 0;
    const frameW = left + widthMm * mmToPx;
    const frameH = top + heightMm * mmToPx;
    // "Fit to screen": the zoom at which the whole frame fits the scroll area (never above 100%)
    const boxRef = useRef<HTMLDivElement>(null);
    const [fitZoom, setFitZoom] = useState(1);
    useLayoutEffect(() => {
        const box = boxRef.current;
        const inner = box?.parentElement;
        const scroll = inner?.parentElement;
        if (!fit || !box || !inner || !scroll) return;
        const measure = () => {
            const cs = getComputedStyle(inner);
            const availW = scroll.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            const availH = scroll.clientHeight - (inner.offsetHeight - box.offsetHeight); // padding + whatever sits above the canvas
            // floor + 1px slack: a scrollbar flickering in and out would otherwise make the zoom oscillate
            setFitZoom(Math.max(0.1, Math.floor(Math.min(1, (availW - 1) / frameW, (availH - 1) / frameH) * 100) / 100));
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(scroll);
        return () => ro.disconnect();
    }, [fit, frameW, frameH]);
    const z = fit ? fitZoom : zoom;
    const marks = (count: number) => Array.from({ length: Math.floor(count / 10) }, (_, i) => (i + 1) * 10);

    return (
        <div className="zoom-box" ref={boxRef} style={{ width: frameW * z, height: frameH * z }}>
            <div className={`frame frame--${fabric}`} id="canvas-section"
                style={{ width: frameW, height: frameH, padding: `${top}px 0 0 ${left}px`, transform: z === 1 ? undefined : `scale(${z})` }}>
                {numbers && marks(cols).map(n => (
                    <span key={`c${n}`} className="ruler ruler--col" aria-hidden="true" style={{ left: left + n * unit - 12 }}>{n}</span>
                ))}
                {numbers && marks(rows).map(n => (
                    <span key={`r${n}`} className="ruler ruler--row" aria-hidden="true" style={{ top: top + n * unit - 8 }}>{n}</span>
                ))}
                <div className="fabric">
                    <canvas id={canvasBackID}></canvas>
                    <canvas id={canvasFrontID} ref={canvasFront} style={picking ? { cursor: 'crosshair' } : undefined}></canvas>
                    <div className="marker" ref={markerRef} hidden style={{ width: unit, height: unit }}>
                        <span className="marker__tag" ref={tagRef}></span>
                    </div>
                </div>
            </div>
        </div>
    )
}
