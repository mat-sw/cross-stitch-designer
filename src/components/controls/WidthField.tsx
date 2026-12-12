import { useEffect, useState } from 'react';
import { Slider } from 'antd';
import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';
import { useNumberFormat } from '../../hooks/useNumberFormat';
import Section from '../ui/Section';

/** Thread width slider. The readout follows the drag; the app state is updated once, on release. */
export default function WidthField({ inSection = true }: { inSection?: boolean }) {
    const { t } = useTranslation();
    const fmt = useNumberFormat();
    const { state, actions } = useCanvas();
    const [value, setValue] = useState(state.lineWidth);
    useEffect(() => setValue(state.lineWidth), [state.lineWidth]); // undo, import

    const readout = t('thread.widthValue', { value: fmt(value, 1, 1) });
    const slider = (
        <Slider
            min={0.5} max={5} step={0.1}
            value={value}
            onChange={setValue}
            onChangeComplete={actions.setLineWidth}
            tooltip={{ open: false }}
            ariaLabelForHandle={t('thread.widthLabel')}
        />
    );
    if (inSection) return <Section label={t('thread.widthLabel')} readout={readout}>{slider}</Section>;
    return (
        <div className="widthpop">
            <div className="sec__head">
                <span className="sec__label">{t('thread.widthLabel')}</span>
                <span className="sec__readout mono">{readout}</span>
            </div>
            {slider}
        </div>
    );
}
