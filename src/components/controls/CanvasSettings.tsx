import { RectangleHorizontal, RectangleVertical } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';
import { useLayout, isMac } from '../../hooks/useMedia';
import { OrientationValues, SizeValues } from '../../func/types';
import SegmentedControl from '../ui/SegmentedControl';
import ChoiceButtons from '../ui/ChoiceButtons';
import Stepper from '../ui/Stepper';

/** Paper format / custom size. Every change goes through setSizing, so it clears the canvas and is undoable. */
export default function CanvasSettings() {
    const { t } = useTranslation();
    const { touch } = useLayout();
    const { state, actions } = useCanvas();
    const { preSizes, size, orientation, boxesWidth, boxesHeight } = state;
    const shortcut = isMac ? '⌘Z' : 'Ctrl+Z';

    return (
        <div className="canvasset">
            <SegmentedControl<'paper' | 'custom'>
                size="sm"
                ariaLabel={t('canvas.mode')}
                value={preSizes ? 'paper' : 'custom'}
                onChange={(v) => actions.setSizing({ preSizes: v === 'paper' })}
                options={[
                    { value: 'paper', label: t('canvas.paper') },
                    { value: 'custom', label: t('canvas.custom') },
                ]}
            />
            {preSizes ? (
                <div className="canvasset__row">
                    <ChoiceButtons<SizeValues>
                        className="choices--grow"
                        ariaLabel={t('canvas.format')}
                        value={size}
                        onChange={(v) => actions.setSizing({ size: v })}
                        options={(['a4', 'a5', 'a6'] as const).map(v => ({ value: v, label: v.toUpperCase() }))}
                    />
                    <ChoiceButtons<OrientationValues>
                        ariaLabel={t('canvas.orientation')}
                        value={orientation}
                        onChange={(v) => actions.setSizing({ orientation: v })}
                        options={[
                            { value: 'portrait', ariaLabel: t('canvas.portrait'), label: <RectangleVertical size={16} strokeWidth={1.5} aria-hidden="true" /> },
                            { value: 'landscape', ariaLabel: t('canvas.landscape'), label: <RectangleHorizontal size={16} strokeWidth={1.5} aria-hidden="true" /> },
                        ]}
                    />
                </div>
            ) : (
                <>
                    <div className="canvasset__steppers">
                        <Stepper
                            label={t('canvas.width')} inputLabel={t('canvas.widthBoxes')}
                            decreaseLabel={t('canvas.decreaseWidth')} increaseLabel={t('canvas.increaseWidth')}
                            value={boxesWidth} onChange={(boxesWidth) => actions.setSizing({ boxesWidth })}
                        />
                        <Stepper
                            label={t('canvas.height')} inputLabel={t('canvas.heightBoxes')}
                            decreaseLabel={t('canvas.decreaseHeight')} increaseLabel={t('canvas.increaseHeight')}
                            value={boxesHeight} onChange={(boxesHeight) => actions.setSizing({ boxesHeight })}
                        />
                    </div>
                    <p className="sec__hint">{t('canvas.boxesHint')}</p>
                </>
            )}
            <p className="sec__hint">{touch ? t('canvas.clearsHintTouch') : t('canvas.clearsHint', { shortcut })}</p>
        </div>
    );
}
