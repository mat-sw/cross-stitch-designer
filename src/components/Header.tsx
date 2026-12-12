import { Button, Tooltip } from 'antd';
import { Download, FoldHorizontal, Fullscreen, Minimize, UnfoldHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { canvasFrontID, canvasBackID } from "../Exports";
import { useLayout } from '../hooks/useMedia';
import { useSponsorReminder } from '../hooks/useSponsorReminder';
import Logo from './ui/Logo';
import StableLabel from './ui/StableLabel';
import IconButton from './ui/IconButton';
import UndoButton from './controls/UndoButton';
import LanguageSwitch from './controls/LanguageSwitch';
import ThemeSwitch from './controls/ThemeSwitch';
import HelpButton from './controls/HelpButton';

export default function Header({ panelsHidden, onTogglePanels, fit, onToggleFit }: { panelsHidden?: boolean; onTogglePanels?: () => void; fit?: boolean; onToggleFit?: () => void }) {
    const { t } = useTranslation();
    const { layout } = useLayout();
    const { afterDownload } = useSponsorReminder();
    const phone = layout === 'phone';

    function handleDownload() {
        const canvasB = document.getElementById(canvasBackID) as HTMLCanvasElement;
        const canvasF = document.getElementById(canvasFrontID) as HTMLCanvasElement;
        // Merge grid + crosses on a temporary canvas; drawing onto canvasB would bake erased crosses into the grid
        const out = document.createElement('canvas');
        out.width = canvasB.width;
        out.height = canvasB.height;
        const ctx = out.getContext('2d')!;
        ctx.drawImage(canvasB, 0, 0);
        ctx.drawImage(canvasF, 0, 0);
        out.toBlob(blob => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'Canvas.png';
            a.click();
            setTimeout(() => URL.revokeObjectURL(url));
            afterDownload();
        }, 'image/png');
    }

    return (
        <header className="header">
            <div className="header__brand">
                <Logo />
                <h1 className="header__name">{t('app.name')}</h1>
            </div>
            {phone ? (
                <>
                    <UndoButton iconOnly />
                    <IconButton label={t('header.download')} look="linen" icon={<Download size={18} strokeWidth={1.5} />} onClick={handleDownload} tooltip={false} />
                </>
            ) : (
                <>
                    <IconButton
                        label={t(panelsHidden ? 'panels.showAll' : 'panels.hideAll')}
                        icon={panelsHidden ? <FoldHorizontal size={18} strokeWidth={1.5} aria-hidden="true" /> : <UnfoldHorizontal size={18} strokeWidth={1.5} aria-hidden="true" />}
                        aria-pressed={!!panelsHidden}
                        onClick={onTogglePanels}
                    />
                    {onToggleFit && (
                        <IconButton
                            label={t(fit ? 'stage.fitOff' : 'stage.fit')}
                            icon={fit ? <Minimize size={18} strokeWidth={1.5} aria-hidden="true" /> : <Fullscreen size={18} strokeWidth={1.5} aria-hidden="true" />}
                            aria-pressed={!!fit}
                            onClick={onToggleFit}
                        />
                    )}
                    <UndoButton />
                    <span className="header__divider" aria-hidden="true" />
                    <LanguageSwitch />
                    <ThemeSwitch />
                    <HelpButton />
                    <Tooltip title={t('header.downloadTip')} mouseEnterDelay={0.4}>
                        <Button type="primary" className="downloadbtn" icon={<Download size={layout === 'desktop' ? 16 : 18} strokeWidth={1.5} aria-hidden="true" />} onClick={handleDownload}>
                            <StableLabel k="header.download" />
                        </Button>
                    </Tooltip>
                </>
            )}
        </header>
    );
}
