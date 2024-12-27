import React, { useState } from 'react';
import { Col, InputNumber, Row, Slider } from 'antd';

type DecimalStepArgType = {
    default_ : number,
    setVal : Function,
    min : number,
    max : number,
    step : number
}

export default function DecimalStep({ default_, setVal, min, max, step} : Readonly<DecimalStepArgType>) {
    const [inputValue, setInputValue] = useState<number>(default_);

    const onChange = (value : number | null) => {
        if (isNaN(value!)) {
            return;
        }
        setVal(value);
        setInputValue(value!);
    };
    return (
        <div className='decimal-slider-combined'>
            <Row>
                <Col span={12}>
                    <Slider
                        min={min} max={max}
                        onChange={onChange} step={step}
                        value={typeof(inputValue) === 'number' ? inputValue : min}
                    />
                </Col>
                <Col >
                    <InputNumber
                        min={min} max={max}
                        style={{ margin: '0 1em', }}
                        step={step} onChange={onChange}
                        value={typeof(inputValue) === 'number' ? inputValue : min}
                    />
                </Col>
            </Row>
        </div>
    );
};