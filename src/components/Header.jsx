import React, { useState, useEffect } from 'react';
import { Select, message, Switch, Button } from 'antd';
import { canvasFrontID, canvasBackID } from "../Exports";
import DecimalSlider from './DecimalSlider';
import '../styling/Header.css';

const sizeOptions = [
    {
        value: 'a4',
        label: 'A4'
    },
    {
        value: 'a5',
        label: 'A5'
    },
    {
        value: 'a6',
        label: 'A6'
    }
];
const orientationOptions = [
    {
        value: 'portrait',
        label: 'Portrait'
    },
    {
        value: 'landscape',
        label: 'Landscape'
    }
];

export default function Header(props) {
    const [color, setColor] = useState('#000000');
    const [lineWidth, setLineWidth] = useState(props.lineWidth);
    const size = props.size;
    const orientation = props.orientation;

    function handleDownload() {
        const canvasB = document.getElementById(canvasBackID);
        var ctx1 = canvasB.getContext("2d");
        var canvasF = document.getElementById(canvasFrontID);
        ctx1.drawImage(canvasF, 0, 0);
        const data = canvasB.toDataURL("image/png", 1.0).replace("image/png", "image/octet-stream") ; // 
        downloadImage(data, 'Canvas.png');
    }
    function downloadImage(data, filename = 'Untitled.png') {
        var a = document.createElement('a');
        a.href = data;
        a.download = filename;
        a.click();
    }
    function capitalize(s) {
        return s[0].toUpperCase() + s.slice(1);
    }
    function handleChange (value, func, what) {
        if (window.confirm(`Are you sure you want to change ${what}? Everything you created will be lost.`)) {
            func(value);
            message.success(`${capitalize(what)} successfully changed!`)
        } else {
            message.error(`${capitalize(what)} haven\'t been changed.`)
        }
    };

    useEffect(() => {
        props.setLineWidth(lineWidth);
    }, [lineWidth]);

    return (
        <div className="section header">
            <span>Size</span>
            <span>Orientation</span>
            <span>Select color</span>
            <span>Set width of cross line</span>
            <div className="draw-control">
                <span>Erase</span><Switch defaultChecked={true} onChange={(checked) => {props.setDraw(checked)}}/><span>Fill</span>
            </div>

            <Select options={sizeOptions} defaultValue={size} onChange={(value) => {handleChange(value, props.setSize, 'size');}} className='header-select'/>
            <Select options={orientationOptions} defaultValue={orientation} onChange={(value) => {handleChange(value, props.setOrientation, 'orientation');}} className='header-select'/>
            <input type='color' id='input-color-panel' value={color} onChange={(e) => {props.setColor(e.target.value); setColor(e.target.value);}}></input>
            <DecimalSlider min={0.5} max={5} setVal={setLineWidth} step={0.1} default={2}/>
            <Button id="download-button" onClick={() => {handleDownload()}} type='primary'>Download</Button>
            
        </div>
    )
}