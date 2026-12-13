import { useState } from 'react';
import { Drawer } from 'antd';
import { SlidersHorizontal, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ToolSwitch from '../controls/ToolSwitch';
import ColorField from '../controls/ColorField';
import CanvasSettings, { CanvasInfo } from '../controls/CanvasSettings';
import FabricField from '../controls/FabricField';
import NumbersField from '../controls/NumbersField';
import PhotoDrop, { PhotoInfo } from '../controls/PhotoDrop';
import ClearCanvas from '../controls/ClearCanvas';
import LanguageSwitch from '../controls/LanguageSwitch';
import ThemeSwitch from '../controls/ThemeSwitch';
import HelpButton from '../controls/HelpButton';
import IconButton from '../ui/IconButton';
import Section from '../ui/Section';
import LegendColumn from './LegendColumn';
import WidthPopover from './WidthPopover';

/** Phone bottom dock: tool switch, colour chip, width chip, "More" (a sheet with everything else). */
export default function Dock() {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);

    return (
        <>
            <div className="dock">
                <ToolSwitch withMove />
                <div className="dock__row">
                    <ColorField variant="chip" />
                    <WidthPopover variant="chip" />
                    <IconButton
                        label={t('more.aria')}
                        look="outline"
                        aria-expanded={open}
                        aria-controls="more-sheet"
                        icon={<SlidersHorizontal size={18} strokeWidth={1.5} />}
                        onClick={() => setOpen(true)}
                        tooltip={false}
                    />
                </div>
            </div>
            <Drawer
                open={open}
                onClose={() => setOpen(false)}
                placement="bottom"
                closable={false}
                rootClassName="sheet"
                styles={{ wrapper: { height: 'auto', maxHeight: '88dvh' }, body: { padding: 0 } }}
                aria-labelledby="more-title"
            >
                <div id="more-sheet" className="sheet__body">
                    <div className="help__head">
                        <h2 id="more-title" className="help__title">{t('more.title')}</h2>
                        <IconButton label={t('more.close')} icon={<X size={18} strokeWidth={1.5} />} onClick={() => setOpen(false)} tooltip={false} />
                    </div>
                    <Section label={t('canvas.label')} info={<CanvasInfo />}><CanvasSettings /></Section>
                    <Section label={t('fabric.label')} info={t('fabric.hint')}><FabricField /></Section>
                    <Section label={t('numbers.label')} info={t('numbers.hint')}><NumbersField /></Section>
                    <Section label={t('photo.label')} info={<PhotoInfo />}><PhotoDrop /></Section>
                    <LegendColumn short />
                    <div className="sheet__prefs">
                        <LanguageSwitch />
                        <ThemeSwitch />
                        <HelpButton />
                    </div>
                    <ClearCanvas />
                </div>
            </Drawer>
        </>
    );
}
