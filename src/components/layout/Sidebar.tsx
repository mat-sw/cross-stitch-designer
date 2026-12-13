import { useTranslation } from 'react-i18next';
import Section from '../ui/Section';
import PanelHide from './PanelHide';
import ToolSwitch from '../controls/ToolSwitch';
import ColorField from '../controls/ColorField';
import WidthField from '../controls/WidthField';
import CanvasSettings, { CanvasInfo } from '../controls/CanvasSettings';
import FabricField from '../controls/FabricField';
import NumbersField from '../controls/NumbersField';
import PhotoDrop, { PhotoInfo } from '../controls/PhotoDrop';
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
            <Section label={t('canvas.label')} info={<CanvasInfo />}><CanvasSettings /></Section>
            <Section label={t('fabric.label')} info={t('fabric.hint')}><FabricField /></Section>
            <Section label={t('numbers.label')} info={t('numbers.hint')}><NumbersField /></Section>
            <Section label={t('photo.label')} info={<PhotoInfo />}><PhotoDrop /></Section>
            <div className="side__bottom"><ClearCanvas /></div>
        </aside>
    );
}
