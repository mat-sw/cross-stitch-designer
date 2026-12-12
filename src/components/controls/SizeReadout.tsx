import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';
import { gridSize } from '../../func/gridSize';
import { useNumberFormat } from '../../hooks/useNumberFormat';

/** Above the canvas: format and crosses on the left, physical size on the right. */
export default function SizeReadout({ compact = false }: { compact?: boolean }) {
    const { t, i18n } = useTranslation();
    const fmt = useNumberFormat();
    const { state } = useCanvas();
    const { cols, rows, widthMm, heightMm } = gridSize(state);

    const name = state.preSizes
        ? `${state.size.toUpperCase()} ${t(`canvas.${state.orientation}`).toLocaleLowerCase(i18n.resolvedLanguage)}`
        : t('readout.custom');
    const crosses = t(compact ? 'readout.crossesShort' : 'readout.crosses', { w: cols, h: rows });
    const cm = t('readout.cm', { w: fmt(widthMm / 10), h: fmt(heightMm / 10) });

    return (
        <div className="readout">
            <span className="readout__main">{name} <span className="readout__sub">· {crosses}</span></span>
            <span className="readout__size mono">{compact ? cm : `${cm} · ${t('readout.perCross')}`}</span>
        </div>
    );
}
