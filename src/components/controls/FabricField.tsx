import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';
import { fabrics } from '../../Exports';
import { Fabric } from '../../func/types';
import SegmentedControl from '../ui/SegmentedControl';

/** Aida colour. A setting of its own, independent of the light/dark theme; the export uses the same background. */
export default function FabricField() {
    const { t } = useTranslation();
    const { state, actions } = useCanvas();
    return (
        <div className="fabricset">
            <SegmentedControl<Fabric>
                size="sm"
                ariaLabel={t('fabric.label')}
                value={state.fabric}
                onChange={actions.setFabric}
                options={(['white', 'ecru', 'black'] as const).map(f => ({ value: f, label: t(`fabric.${f}`), swatch: fabrics[f].bg }))}
            />
            <p className="sec__hint">{t('fabric.hint')}</p>
        </div>
    );
}
