import { Button } from 'antd';
import { Hash } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';

/** Ruler numbers every 10 crosses: on the canvas and in the PDF / SVG download. */
export default function NumbersField() {
    const { t } = useTranslation();
    const { state, actions } = useCanvas();
    return (
        <div className="fabricset">
            <Button block aria-pressed={state.numbers} icon={<Hash size={16} strokeWidth={1.5} aria-hidden="true" />} onClick={() => actions.setNumbers(!state.numbers)}>
                {t(state.numbers ? 'numbers.remove' : 'numbers.add')}
            </Button>
            <p className="sec__hint">{t('numbers.hint')}</p>
        </div>
    );
}
