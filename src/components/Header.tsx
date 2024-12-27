import React, { useEffect } from 'react';
import { Select, message, Switch, Button, Input } from 'antd';
import { canvasFrontID, canvasBackID } from "../Exports";
import DecimalSlider from './DecimalSlider';
import '../styling/Header.scss';
import { Color, OrientationValues, SizeValues } from '../func/types';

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

type HeaderArgType = {
    lineWidth : number,
    setLineWidth : React.Dispatch<React.SetStateAction<number>>,
    boxesHeight : number,
    boxesWidth : number,
    size : SizeValues,
    preSizes : boolean,
    orientation : OrientationValues,
    setSizing : React.Dispatch<React.SetStateAction<boolean>>,
    setSize : React.Dispatch<React.SetStateAction<SizeValues>>,
    setOrientation : React.Dispatch<React.SetStateAction<OrientationValues>>,
    setBoxesHeight : React.Dispatch<React.SetStateAction<number>>,
    setBoxesWidth : React.Dispatch<React.SetStateAction<number>>,
    setDraw : React.Dispatch<React.SetStateAction<boolean>>,
    color : Color,
    setColor : React.Dispatch<React.SetStateAction<Color>>,
    setMobileAction : React.Dispatch<React.SetStateAction<boolean>>
}


export default function Header({lineWidth, setLineWidth, boxesHeight, boxesWidth, size, preSizes, orientation, setSizing, setSize, setOrientation, setBoxesHeight, setBoxesWidth, setDraw, color, setColor, setMobileAction} : Readonly<HeaderArgType>) {

    function handleDownload() {
        const canvasB = document.getElementById(canvasBackID) as HTMLCanvasElement;
        const ctx1 = canvasB.getContext("2d");
        const canvasF = document.getElementById(canvasFrontID) as HTMLCanvasElement;
        ctx1!.drawImage(canvasF, 0, 0);
        const data = canvasB.toDataURL("image/png", 1.0).replace("image/png", "image/octet-stream");
        downloadImage(data, 'Canvas.png');
    }

    function downloadImage(data : string, filename = 'Untitled.png') {
        const a = document.createElement('a');
        a.href = data;
        a.download = filename;
        a.click();
    }
    
    function handleApplySize() {
        if (window.confirm(`Are you sure you want to change sizing? Everything you created will be lost.`)) {
            message.success(`Sizing successfully changed!`);
            if (preSizes) {
                setSize(size);
                setOrientation(orientation);
            } else {
                setBoxesHeight(boxesHeight);
                setBoxesWidth(boxesWidth);
            }
        } else {
            message.error(`Sizing haven\'t been changed.`)
        }
    }

    useEffect(() => {
        setLineWidth(lineWidth);
    }, [lineWidth]);

    return (
        <div className="section header">
            <div className='sizes-control'>
                <div className='sizes-switch'>
                    <span>Boxes</span><Switch defaultChecked={true} onChange={(checked) => {setSizing(checked)}}/><span>CM</span>
                </div>
                <Button className='button-select' onClick={() => {handleApplySize()}} type='primary'>Apply</Button>
                <div className='sizes-values' style={{opacity: preSizes ? '1' : '0', pointerEvents: preSizes ? 'auto' : 'none'}}>
                    <span>Size</span>
                    <span>Orientation</span>
                    <Select options={sizeOptions} defaultValue={size} onChange={(value) => {setSize(value)}} className='header-select'/>
                    <Select options={orientationOptions} defaultValue={orientation} onChange={(value) => {setOrientation(value)}} className='header-select'/>
                </div>
                <div className='sizes-values' style={{opacity: preSizes ? '0' : '1', pointerEvents: preSizes ? 'none' : 'auto'}}>
                    <span>Height</span>
                    <span>Width</span>
                    <DecimalSlider min={1} max={50} setVal={setBoxesHeight} step={1} default_={boxesHeight}/>
                    <DecimalSlider min={1} max={50} setVal={setBoxesWidth} step={1} default_={boxesWidth}/>
                </div>
            </div>
            
            <span>Select color</span>
            <span>Set width of cross line</span>
                <div className="draw-control">
                    <span>Erase</span><Switch defaultChecked={true} onChange={(checked) => {setDraw(checked)}}/><span>Fill</span>
                </div>
            
            <Input type='color' id='input-color-panel' value={color} onChange={(e) => {setColor(e.target.value as Color); setColor(e.target.value as Color);}} />
            <DecimalSlider min={0.5} max={5} setVal={setLineWidth} step={0.1} default_={2}/>
            <div className='drawing-switches'>
                {isMobile ?
                <div className='mobile-action'>
                    <p>Mobile action</p>
                    <div><span>Move</span><Switch defaultChecked={true} onChange={(checked) => {setMobileAction(checked)}}/><span>Draw</span></div>
                </div>
                :
                <></>}
                <Button id="download-button" onClick={() => {handleDownload()}} type='primary'>Download</Button>
            </div>
            
        </div>
    )
}