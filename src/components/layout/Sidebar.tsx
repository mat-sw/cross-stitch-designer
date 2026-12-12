import { useTranslation } from 'react-i18next';
import Section from '../ui/Section';
import PanelHide from './PanelHide';
import ToolSwitch from '../controls/ToolSwitch';
import ColorField from '../controls/ColorField';
import WidthField from '../controls/WidthField';
import CanvasSettings from '../controls/CanvasSettings';
import FabricField from '../controls/FabricField';
import NumbersField from '../controls/NumbersField';
import PhotoDrop from '../controls/PhotoDrop';
import ClearCanvas from '../controls/ClearCanvas';

/** Desktop left column: every control, top to bottom. */
export default function Sidebar({ onHide }: { onHide: () => void }) {
    const { t } = useTranslation();
    return (
        <aside className="side side--left" aria-label={t('app.name')}>
            <div className="side__head"><PanelHide side="left" hidden={false} onToggle={onHide} /></div>
            <Section label={t('tool.label')}><ToolSwitch /></Section>
            <Section label={t('thread.colorLabel')}><ColorField /></Section>
            <WidthField />
            <Section label={t('canvas.label')}><CanvasSettings /></Section>
            <Section label={t('fabric.label')}><FabricField /></Section>
            <Section label={t('numbers.label')}><NumbersField /></Section>
            <Section label={t('photo.label')}><PhotoDrop /></Section>
            <div className="side__bottom"><ClearCanvas /></div>
        </aside>
    );
}
