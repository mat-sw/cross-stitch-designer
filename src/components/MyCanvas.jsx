import React, { useEffect, useState, useRef } from "react";
import DrawX from "../canvas-func/DrawX";
import DrawGrid from "../canvas-func/DrawCheckedGrid";
import Erase from "../canvas-func/Erase";
import { canvasBackID, canvasFrontID } from "../Exports";
import { mmToPx } from "../Exports";
import '../styling/Canvas.scss';

const unit =  5 * mmToPx;
var clicked = false;

class X {
    constructor (props) {
        this.state = {x: props.x, y: props.y, color: props.color, lineWidth: props.lineWidth, type: props.type}
    }
}

class Box {
    constructor (props) {
        this.state = {x: props.x, y: props.y, type: props.type}
    }
}

export default function MyCanvas(props) {
    const canvasBack = useRef(null);
    const canvasFront = useRef(null);
    const size = props.size;
    const orientation = props.orientation;
    const color = props.color;
    const lineWidth = props.lineWidth;
    const draw = props.draw;
    const height = props.height;
    const width = props.width;
    const sizingType = props.sizingType;
    const mobileAction = props.mobileAction;
    const [history, setHistory] = useState([]);
    const [board, setBoard] = useState([]);

    const LastInHistory = (x, y, arr) => {
        let toReturn = undefined;
        arr.forEach(obj => { if (obj.state.x === x && obj.state.y === y) toReturn = obj; });
        return toReturn;
    }

    useEffect(()=> {
        setBoard([]);
        setHistory([]);
        DrawGrid({units: "mm", sizingType: sizingType, orientation: orientation, size: size, width: width, height: height, step: unit});
    }, [orientation, size, width, height, sizingType]);

    useEffect(() => {
        const HandleUndo = (event) => {
            if (event.ctrlKey && event.key === 'z') {
                let arr = history;
                if (arr.length === 0) return;
                let _board = board;
                const elem = arr.pop();
                setHistory(arr.filter(obj => JSON.stringify(obj) !== JSON.stringify(elem)));

                const last = LastInHistory(elem.state.x, elem.state.y, arr);
                if (last !== undefined && last.state.type === 'draw') _board.push(last);
                _board = _board.filter(obj => JSON.stringify(obj) !== JSON.stringify(elem));
                setBoard(_board);
                
                DrawGrid({units: "mm", sizingType: sizingType, orientation: orientation, size: size, width: width, height: height, step: unit});
                _board.forEach(obj => { DrawX({color: obj.state.color, lineWidth: obj.state.lineWidth, x: obj.state.x, y: obj.state.y, unit: unit, ctx: canvasFront.current.getContext('2d')}); })
            }
        }
        window.addEventListener('keydown', HandleUndo);

        return () => {
            window.removeEventListener('keydown', HandleUndo);
        }
    })

    useEffect(() => {
        const canvas = canvasFront.current;
        const handleClick = event => {
            const countx = Math.floor(event.offsetX / unit);
            const county = Math.floor(event.offsetY / unit);
            const _x = new X({color: color, lineWidth: lineWidth, x: countx * unit, y: county * unit, type: 'draw'});
            const box = new Box({x: countx * unit, y: county * unit, type: 'erase'});
            if (draw) {
                let isRepeat = false;
                board.forEach(obj => { if (JSON.stringify(obj) === JSON.stringify(_x)) isRepeat = true; });
                if (!isRepeat) {
                    const last = LastInHistory(_x.state.x, _x.state.y, board);
                    setBoard(arr => [...arr.filter(obj => JSON.stringify(obj) !== JSON.stringify(last)), _x]);
                    setHistory(arr => [...arr, _x]);
                    Erase({x: box.state.x, y: box.state.y, ctx: canvas.getContext('2d')});
                    DrawX({color: _x.state.color, lineWidth: _x.state.lineWidth, x: _x.state.x, y: _x.state.y, unit: unit, ctx: canvas.getContext('2d')});
                }
            }
            else if (!draw) {
                let isErasable = false;
                board.forEach(obj => { if (obj.state.x === _x.state.x && obj.state.y === _x.state.y && obj.state.type === 'draw') isErasable = true; });
                if (isErasable) {
                    Erase({x: box.state.x, y: box.state.y, ctx: canvas.getContext('2d')});
                    setBoard(arr => [...arr.filter(obj => !(obj.state.x === box.state.x && obj.state.y === box.state.y))]);
                    setHistory(arr => [...arr, box]);
                }
            }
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
            if ( clicked ) {
                const countx = Math.floor(event.offsetX / unit);
                const county = Math.floor(event.offsetY / unit);
                handleDrawing(countx, county);
            }
        };
        const handleTouchMove = (event) => { 
            if ( clicked && mobileAction ) {
                event.preventDefault();
                const tar = event.target.getBoundingClientRect();
                const countx = Math.floor((event.touches[0].clientX - tar.x) / unit);
                const county = Math.floor((event.touches[0].clientY - tar.y) / unit);
                handleDrawing(countx, county);
            }
        }
        const handleDrawing = (countx, county) => {
            const _x = new X({color: color, lineWidth: lineWidth, x: countx * unit, y: county * unit, type: 'draw'});
            const box = new Box({x: countx * unit, y: county * unit, type: 'erase'});
            if (draw) {
                let isRepeat = false;
                board.forEach(obj => { if (JSON.stringify(obj) === JSON.stringify(_x)) isRepeat = true; });
                if (!isRepeat) {
                    const last = LastInHistory(_x.state.x, _x.state.y, history);
                    setBoard(arr => [...arr.filter(obj => JSON.stringify(obj) !== JSON.stringify(last)), _x]);
                    setHistory(arr => [...arr, _x]);
                    Erase({x: box.state.x, y: box.state.y, ctx: canvas.getContext('2d')});
                    DrawX({color: _x.state.color, lineWidth: _x.state.lineWidth, x: _x.state.x, y: _x.state.y, unit: unit, ctx: canvas.getContext('2d')});
                }
            }
            else if (!draw) {
                let isErasable = false;
                board.forEach(obj => {if (obj.state.x === _x.state.x && obj.state.y === _x.state.y && obj.state.type === 'draw') isErasable = true; });
                if (isErasable) {
                    setBoard(arr => [...arr.filter(obj => !(obj.state.x === box.state.x && obj.state.y === box.state.y))]);
                    setHistory(arr => [...arr, box]);
                    Erase({x: box.state.x, y: box.state.y, ctx: canvas.getContext('2d')});
                }
            }
        };
        canvas.addEventListener('mousedown', handleMouseDown);
        canvas.addEventListener('mouseup', handleMouseUp);
        canvas.addEventListener('mousemove', handleMouseMove);
        // Mobiles
        canvas.addEventListener('touchstart', handleMouseDown);
        canvas.addEventListener('touchend', handleMouseUp);
        canvas.addEventListener('touchmove', handleTouchMove);
        
        return () => {
            canvas.removeEventListener('mousedown', handleMouseDown);
            canvas.removeEventListener('mouseup', handleMouseUp);
            canvas.removeEventListener('mousemove', handleMouseMove);
            canvas.removeEventListener('touchstart', handleMouseDown);
            canvas.removeEventListener('touchend', handleMouseUp);
            canvas.removeEventListener('touchmove', handleTouchMove);
        }
    });

    return (
        <div className="section" id="canvas-section">
            <canvas id={canvasBackID} ref={canvasBack}></canvas>
            <canvas id={canvasFrontID} ref={canvasFront}></canvas>
        </div>
    )
}