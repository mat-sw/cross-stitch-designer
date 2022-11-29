import React, { useEffect, useState } from "react";
import { Form, Switch, Button } from "antd";
import { canvasFrontID, canvasBackID } from "../Exports";
import DecimalSlider from "./DecimalSlider";
import '../styling/ControlPanel.css';


export default function ControlPanel(props) {
    const [form] = Form.useForm();
    const [color, setColor] = useState('#000000');
    const [lineWidth, setLineWidth] = useState(props.lineWidth);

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

    useEffect(() => {
        props.setLineWidth(lineWidth);
    }, [lineWidth]);

    return (
        <div id="control-panel" className="section">
            <h2>Control Panel</h2>
            <Form form={form} layout={'vertical'}>
                <Form.Item label={<span>Select color</span>}>
                    <input type='color' id='input-color-panel' value={color} onChange={(e) => {props.setColor(e.target.value); setColor(e.target.value);}}></input>
                </Form.Item>
                <Form.Item label={<span>Set width of cross line</span>}>
                    <DecimalSlider min={0.5} max={5} setVal={setLineWidth} step={0.1} default={2}/>
                </Form.Item>
                <Form.Item>
                    <div className="draw-control">
                        <span>Erase</span><Switch defaultChecked={true} onChange={(checked) => {props.setDraw(checked)}}/><span>Fill</span>
                    </div>
                </Form.Item>
                <Form.Item>
                    <Button id="download-button" onClick={() => {handleDownload()}} type='primary'>Download</Button>
                </Form.Item>
            </Form>
        </div>
    )
}