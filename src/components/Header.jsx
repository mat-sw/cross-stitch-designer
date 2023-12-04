import React, { useState, useEffect } from 'react';
import { Select, message, Switch, Button } from 'antd';
import { canvasFrontID, canvasBackID } from "../Exports";
import DecimalSlider from './DecimalSlider';
import '../styling/Header.scss';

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
const isMobile = window.navigator.userAgent.indexOf('Mobile') >= 0;
// console.log(isMobile);

export default function Header(props) {
    const [color, setColor] = useState('#000000');
    const [lineWidth, setLineWidth] = useState(props.lineWidth);
    const [boxesHeight, setBoxesHeight] = useState(props.boxesHeight);
    const [boxesWidth, setBoxesWidth] = useState(props.boxesWidth);
    const [size, setSize] = useState(props.size);
    const [sizingType, setSizingType] = useState(props.preSizes);
    const [orientation, setOrientation] = useState(props.orientation);

    function handleDownload() {
        const canvasB = document.getElementById(canvasBackID);
        var ctx1 = canvasB.getContext("2d");
        var canvasF = document.getElementById(canvasFrontID);
        ctx1.drawImage(canvasF, 0, 0);
        const data = canvasB.toDataURL("image/png", 1.0).replace("image/png", "image/octet-stream");
        downloadImage(data, 'Canvas.png');
    }

    function downloadImage(data, filename = 'Untitled.png') {
        var a = document.createElement('a');
        a.href = data;
        a.download = filename;
        a.click();
    }
    
    function handleApplySize() {
        if (window.confirm(`Are you sure you want to change sizing? Everything you created will be lost.`)) {
            message.success(`Sizing successfully changed!`);
            props.setSizing(sizingType);
            if (props.preSizes) {
                props.setSize(size);
                props.setOrientation(orientation);
            } else {
                props.setBoxesHeight(boxesHeight);
                props.setBoxesWidth(boxesWidth);
            }
        } else {
            message.error(`Sizing haven\'t been changed.`)
        }
    }

    useEffect(() => {
        props.setLineWidth(lineWidth);
    }, [lineWidth]);

    return (
        <div className="section header">
            <div className='sizes-control'>
                <div className='sizes-switch'>
                    <span>Boxes</span><Switch defaultChecked={true} onChange={(checked) => {setSizingType(checked)}}/><span>CM</span>
                </div>
                <Button className='button-select' onClick={() => {handleApplySize()}} type='primary'>Apply</Button>
                <div className='sizes-values' style={{opacity: sizingType ? '1' : '0', pointerEvents: sizingType ? 'auto' : 'none'}}>
                    <span>Size</span>
                    <span>Orientation</span>
                    <Select options={sizeOptions} defaultValue={size} onChange={(value) => {setSize(value)}} className='header-select'/>
                    <Select options={orientationOptions} defaultValue={orientation} onChange={(value) => {setOrientation(value)}} className='header-select'/>
                </div>
                <div className='sizes-values' style={{opacity: sizingType ? '0' : '1', pointerEvents: sizingType ? 'none' : 'auto'}}>
                    <span>Height</span>
                    <span>Width</span>
                    <DecimalSlider min={1} max={50} setVal={setBoxesHeight} step={1} default={props.boxesHeight}/>
                    <DecimalSlider min={1} max={50} setVal={setBoxesWidth} step={1} default={props.boxesWidth}/>
                </div>
            </div>
            
            <span>Select color</span>
            <span>Set width of cross line</span>
                <div className="draw-control">
                    <span>Erase</span><Switch defaultChecked={true} onChange={(checked) => {props.setDraw(checked)}}/><span>Fill</span>
                </div>
            
            <input type='color' id='input-color-panel' value={color} onChange={(e) => {props.setColor(e.target.value); setColor(e.target.value);}}></input>
            <DecimalSlider min={0.5} max={5} setVal={setLineWidth} step={0.1} default={2}/>
            <div className='drawing-switches'>
                {isMobile ?
                <div className='mobile-action'>
                    <p>Mobile action</p>
                    <div><span>Move</span><Switch defaultChecked={true} onChange={(checked) => {props.setMobileAction(checked)}}/><span>Draw</span></div>
                </div>
                :
                <></>}
                <Button id="download-button" onClick={() => {handleDownload()}} type='primary'>Download</Button>
            </div>
            
        </div>
    )
}