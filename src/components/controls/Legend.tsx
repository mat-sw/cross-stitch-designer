import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';
import { useLayout } from '../../hooks/useMedia';
import { toHex } from '../../func/colors';
import { Color } from '../../func/types';
import { useLegend } from '../../hooks/useLegend';
import { useThreadLabel } from '../../colors/catalogue';
import LegendRow from '../ui/LegendRow';
import PaletteTools from './PaletteTools';

/** One row per colour on the board, most used first. Clicking a row picks that colour and the Draw tool. */
export default function Legend() {
    const { t } = useTranslation();
    const { touch } = useLayout();
    const { state, actions } = useCanvas();
    const threadLabel = useThreadLabel();
    // deferred: the list may have hundreds of rows after a photo import, drawing must not wait for it
    const rows = useLegend(useDeferredValue(state.board));
    const total = rows.reduce((n, r) => n + r.count, 0);
    const current = toHex(state.color);

    return (
        <section className="legend" aria-labelledby="legend-title">
            <div className="sec__head">
                <h2 id="legend-title" className="sec__label">{t('legend.title')}</h2>
                <span className="sec__readout mono">{t('legend.colors', { count: rows.length })}</span>
            </div>
            {rows.length === 0 ? (
                <p className="sec__hint">{t('legend.empty')}</p>
            ) : (
                <>
                    <div className="legend__list">
                        {rows.map(r => (
                            <LegendRow
                                key={r.hex}
                                hex={r.hex}
                                name={threadLabel(r.hex)}
                                count={r.count}
                                selected={r.hex === current}
                                label={`${t('legend.pick', { color: threadLabel(r.hex) ?? r.hex })}, ${t('legend.stitches', { count: r.count })}`}
                                onPick={() => {
                                    actions.setColor(r.hex as Color);
                                    actions.setDraw(true);
                                    actions.setMobileAction(true);
                                }}
                            />
                        ))}
                    </div>
                    <div className="legend__total">
                        <span>{t('legend.total')}</span>
                        <span className="mono">{t('legend.stitches', { count: total })}</span>
                    </div>
                    <PaletteTools rows={rows} />
                </>
            )}
            <p className="sec__hint">{t(touch ? 'legend.hintTouch' : 'legend.hint')}</p>
            {rows.length > 0 && threadLabel(rows[0].hex) && <p className="sec__hint">{t('legend.nearestNote')}</p>}
        </section>
    );
}
