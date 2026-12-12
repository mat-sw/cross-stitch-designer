import { Brush, Eraser, Hand, Pipette } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';
import SegmentedControl from '../ui/SegmentedControl';

type Tool = 'draw' | 'erase' | 'pick' | 'move';

/**
 * Rysuj / Gumka / Pipeta (/ Przesuń on touch layouts). Maps onto the existing flags:
 * `draw` = brush vs eraser, `picking` = pipette, `mobileAction` = paint vs pan with a finger.
 */
export default function ToolSwitch({ withMove = false, vertical = false }: { withMove?: boolean; vertical?: boolean }) {
    const { t } = useTranslation();
    const { state, actions } = useCanvas();
    const tool: Tool = withMove && !state.mobileAction ? 'move' : state.picking ? 'pick' : state.draw ? 'draw' : 'erase';

    const pick = (next: Tool) => {
        if (next === 'move') {
            actions.setMobileAction(false);
            return;
        }
        actions.setMobileAction(true);
        if (next === 'pick') actions.setPicking(true);
        else actions.setDraw(next === 'draw');
    };

    const icon = (I: typeof Brush) => <I size={vertical ? 18 : 16} strokeWidth={1.5} aria-hidden="true" />;
    return (
        <SegmentedControl<Tool>
            value={tool}
            onChange={pick}
            vertical={vertical}
            stacked={vertical}
            className={vertical ? 'seg--rail' : undefined}
            ariaLabel={t('tool.label')}
            options={[
                { value: 'draw', label: t('tool.draw'), icon: icon(Brush) },
                { value: 'erase', label: t('tool.erase'), icon: icon(Eraser) },
                { value: 'pick', label: t('tool.pick'), icon: icon(Pipette), title: t('tool.pickHint') },
                ...(withMove ? [{ value: 'move' as const, label: t('tool.move'), icon: icon(Hand) }] : []),
            ]}
        />
    );
}
