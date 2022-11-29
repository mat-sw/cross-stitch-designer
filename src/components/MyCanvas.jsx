import React, { useEffect, useState, useRef } from "react";
import DrawX from "../canvas-func/DrawX";
import DrawGrid from "../canvas-func/DrawCheckedGrid";
import Erase from "../canvas-func/Erase";
import { canvasBackID, canvasFrontID } from "../Exports";
import { mmToPx } from "../Exports";
import '../styling/Canvas.css';

const unit =  5 * mmToPx;
var clicked = false;

export default function MyCanvas(props) {
    const canvasBack = useRef(null);
    const canvasFront = useRef(null);
    const size = props.size;
    const orientation = props.orientation;
    const color = props.color;
    const lineWidth = props.lineWidth;
    const draw = props.draw;

    useEffect(()=> {
        DrawGrid({units: "mm", orientation: orientation, size: size, step: unit});
    }, [orientation, size]);

    useEffect(() => {
        const canvas = canvasFront.current;
        const handleClick = event => {
            // console.log(event);
            const countx = Math.floor(event.offsetX / unit);
            const county = Math.floor(event.offsetY / unit);
            if (draw) DrawX({color: color, lineWidth: lineWidth, x: (countx + 1/2) * unit, y: (county + 1/2) * unit, ctx: canvas.getContext('2d')});
            else if(!draw) Erase({x: countx * unit, y: county * unit, ctx: canvas.getContext('2d')})
        };
        canvas.addEventListener('click', handleClick);

        return () => {
            canvas.removeEventListener('click', handleClick);
        };
    });

    useEffect(() => {
        const canvas = canvasFront.current;
        const handleMouseDown = event => { clicked = true; };
        const handleMouseUp = event => { clicked = false; };
        const handleMouseMove = event => {
            if( clicked ) { //console.log('Move');
                const countx = Math.floor(event.offsetX / unit);
                const county = Math.floor(event.offsetY / unit);
                if (draw) DrawX({color: color, lineWidth: lineWidth, x: (countx + 1/2) * unit, y: (county + 1/2) * unit, ctx: canvas.getContext('2d')});
                else if(!draw) Erase({x: countx * unit, y: county * unit, ctx: canvas.getContext('2d')})
            }
        };
        canvas.addEventListener('mousedown', handleMouseDown);
        canvas.addEventListener('mouseup', handleMouseUp);
        canvas.addEventListener('mousemove', handleMouseMove);

        return () => {
            canvas.removeEventListener('mousedown', handleMouseDown);
            canvas.removeEventListener('mouseup', handleMouseUp);
            canvas.removeEventListener('mousemove', handleMouseMove);
        }
    });
    useEffect(() => {
        const intervalClicked = setInterval( function() {
            if (clicked) {
                console.log("mousedown");
            } else {
                clearInterval(intervalClicked);
            }
        }, 100);
    }, [clicked]);

    return (
        <div className="section" id="canvas-section">
            <canvas id={canvasBackID} ref={canvasBack}></canvas>
            <canvas id={canvasFrontID} ref={canvasFront}></canvas>
        </div>
    )
}