import React, { useState } from 'react';
import { Col, InputNumber, Row, Slider } from 'antd';

export default function DecimalStep(props) {
    const [inputValue, setInputValue] = useState(props.default);

    const onChange = (value) => {
        if (isNaN(value)) {
            return;
        }
        props.setVal(value);
        setInputValue(value);
    };
    return (
        <div className='decimal-slider-combined'>
            <Row>
                <Col span={12}>
                    <Slider
                        min={props.min} max={props.max}
                        onChange={onChange} step={props.step}
                        value={typeof(inputValue) === 'number' ? inputValue : props.min}
                    />
                </Col>
                <Col >
                    <InputNumber
                        min={props.min} max={props.max}
                        style={{ margin: '0 16px', }}
                        step={props.step} onChange={onChange}
                        value={typeof(inputValue) === 'number' ? inputValue : props.min}
                    />
                </Col>
            </Row>
            {/* <Row>
            </Row> */}
        </div>
    );
};