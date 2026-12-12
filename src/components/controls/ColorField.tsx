import { lazy, Suspense } from 'react';
import { Palette } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';
import { Color } from '../../func/types';
import { useThreadLabel } from '../../colors/catalogue';
import ColorPanel from './ColorPanel';

// antd's picker drags in Select, InputNumber and friends (~100 kB): load it after first paint, the plain button works meanwhile
const ColorPicker = lazy(() => import('antd/es/color-picker'));

/** Current thread colour; opens antd's colour picker. `row` = sidebar, `tile` = tablet rail, `chip` = phone dock. */
export default function ColorField({ variant = 'row' }: { variant?: 'row' | 'tile' | 'chip' }) {
    const { t } = useTranslation();
    const { state, actions } = useCanvas();
    const hex = state.color;
    const name = useThreadLabel()(hex);

    const swatch = (
        <button type="button" className={`colorfield colorfield--${variant} ${variant === 'tile' ? 'rail' : ''}`} aria-label={`${t('thread.colorPick')}: ${hex}`} title={name}>
            <span className="colorfield__swatch" style={{ background: hex }} />
            {variant === 'tile' ? (
                <span className="colorfield__label">{t('thread.colorShort')}</span>
            ) : (
                <>
                    <span className="colorfield__text">
                        {name && <span className="colorfield__name">{name}</span>}
                        <span className="colorfield__hex mono">{hex}</span>
                    </span>
                    {variant === 'row' && <Palette size={16} strokeWidth={1.5} aria-hidden="true" className="colorfield__icon" />}
                </>
            )}
        </button>
    );

    return (
        <Suspense fallback={swatch}>
            <ColorPicker
                value={hex}
                onChange={(c) => actions.setColor(c.toHexString() as Color)}
                disabledAlpha
                format="hex"
                placement={variant === 'tile' ? 'rightTop' : variant === 'chip' ? 'topLeft' : 'bottomLeft'}
                arrow={false}
                panelRender={(panel) => <ColorPanel custom={panel} />}
            >
                {swatch}
            </ColorPicker>
        </Suspense>
    );
}
