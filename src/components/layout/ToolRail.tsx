import { useState } from 'react';
import { Popover } from 'antd';
import { Grid3x3, ImagePlus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ToolSwitch from '../controls/ToolSwitch';
import ColorField from '../controls/ColorField';
import CanvasSettings, { CanvasInfo } from '../controls/CanvasSettings';
import FabricField from '../controls/FabricField';
import NumbersField from '../controls/NumbersField';
import ClearCanvas from '../controls/ClearCanvas';
import { usePhotoImport } from '../import/PhotoImport';
import IconButton from '../ui/IconButton';
import Section from '../ui/Section';
import InfoTip from '../ui/InfoTip';
import PanelHide from './PanelHide';
import WidthPopover from './WidthPopover';

/** Tablet left rail, 96 px: tool switch, colour, width, canvas popover, photo, clear. */
export default function ToolRail({ onHide }: { onHide: () => void }) {
    const { t } = useTranslation();
    const { pick } = usePhotoImport();
    const [canvasOpen, setCanvasOpen] = useState(false);

    return (
        <nav className="rail-col" aria-label={t('tool.label')}>
            <PanelHide side="left" hidden={false} onToggle={onHide} />
            <ToolSwitch withMove vertical />
            <hr className="rail-col__rule" />
            <ColorField variant="tile" />
            <WidthPopover variant="tile" />
            <Popover
                open={canvasOpen}
                onOpenChange={setCanvasOpen}
                trigger="click"
                placement="rightTop"
                arrow={false}
                motion={{ motionName: "pop" }}
                rootClassName="pop-side"
                content={
                    <div id="canvas-popover" className="railpop" role="dialog" aria-labelledby="canvas-popover-title">
                        <div className="help__head">
                            <div className="sec__title">
                                <h2 id="canvas-popover-title" className="help__title">{t('canvas.label')}</h2>
                                <InfoTip><CanvasInfo /></InfoTip>
                            </div>
                            <IconButton label={t('more.close')} icon={<X size={18} strokeWidth={1.5} />} onClick={() => setCanvasOpen(false)} tooltip={false} />
                        </div>
                        <CanvasSettings />
                        <Section label={t('fabric.label')} info={t('fabric.hint')}><FabricField /></Section>
                        <Section label={t('numbers.label')} info={t('numbers.hint')}><NumbersField /></Section>
                    </div>
                }
            >
                <button type="button" className={`rail ${canvasOpen ? 'is-on' : ''}`} aria-expanded={canvasOpen} aria-controls="canvas-popover">
                    <Grid3x3 size={18} strokeWidth={1.5} aria-hidden="true" />
                    <span>{t('canvas.label')}</span>
                </button>
            </Popover>
            <button type="button" className="rail" onClick={pick}>
                <ImagePlus size={18} strokeWidth={1.5} aria-hidden="true" />
                <span>{t('photo.short')}</span>
            </button>
            <div className="side__bottom"><ClearCanvas variant="rail" /></div>
        </nav>
    );
}
