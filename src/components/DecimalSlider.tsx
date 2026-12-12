import { useEffect, useState } from 'react';
import { InputNumber, Slider } from 'antd';

type DecimalStepArgType = {
    value : number,
    setVal : (value: number) => void,
    min : number,
    max : number,
    step : number
}

export default function DecimalStep({ value, setVal, min, max, step} : Readonly<DecimalStepArgType>) {
    // Local value moves with the slider while dragging; the app state is updated once, on release
    const [inputValue, setInputValue] = useState<number>(value);
    // Follow outside changes (undo, image import)
    useEffect(() => setInputValue(value), [value]);

    return (
        <div className='decimal-slider-combined' style={{ display: 'flex', flexWrap: 'wrap' }}>
            <Slider
                min={min} max={max} step={step}
                value={inputValue}
                onChange={setInputValue}
                onChangeComplete={setVal}
                style={{ width : '100%' }}
            />
            <InputNumber
                min={min} max={max}
                style={{ margin: '0 1em', }}
                step={step}
                onChange={(v) => { if (v !== null) setVal(v); }}
                value={inputValue}
            />
        </div>
    );
};
