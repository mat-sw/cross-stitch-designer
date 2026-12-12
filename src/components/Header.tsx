import { Button, Dropdown, Tooltip } from 'antd';
import { Download, FoldHorizontal, Fullscreen, Minimize, UnfoldHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { canvasFrontID, canvasBackID } from "../Exports";
import { useCanvas } from '../context/CanvasContext';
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
    const { state } = useCanvas();
    const { afterDownload } = useSponsorReminder();
    const phone = layout === 'phone';

    async function handleDownload(kind: 'png' | 'pdf' | 'svg') {
        let blob: Blob | null;
        if (kind === 'png') {
            const canvasB = document.getElementById(canvasBackID) as HTMLCanvasElement;
            const canvasF = document.getElementById(canvasFrontID) as HTMLCanvasElement;
            // Merge grid + crosses on a temporary canvas; drawing onto canvasB would bake erased crosses into the grid
            const out = document.createElement('canvas');
            out.width = canvasB.width;
            out.height = canvasB.height;
            const ctx = out.getContext('2d')!;
            ctx.drawImage(canvasB, 0, 0);
            ctx.drawImage(canvasF, 0, 0);
            blob = await new Promise<Blob | null>(resolve => out.toBlob(resolve, 'image/png'));
        } else {
            // the vector writers are only needed here
            const { exportPattern } = await import('../canvas-func/exportPattern');
            blob = exportPattern(kind, state);
        }
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Canvas.${kind}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url));
        afterDownload();
    }

    const menu = {
        items: (['png', 'pdf', 'svg'] as const).map(k => ({ key: k, label: t(`header.download${k[0].toUpperCase()}${k.slice(1)}`) })),
        onClick: ({ key }: { key: string }) => { void handleDownload(key as 'png' | 'pdf' | 'svg'); },
    };

    return (
        <header className="header">
            <div className="header__brand">
                <Logo />
                <h1 className="header__name">{t('app.name')}</h1>
            </div>
            {phone ? (
                <>
                    <UndoButton iconOnly />
                    <Dropdown menu={menu} trigger={['click']} placement="bottomRight">
                        <IconButton label={t('header.download')} look="linen" icon={<Download size={18} strokeWidth={1.5} />} tooltip={false} />
                    </Dropdown>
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
                        <Dropdown menu={menu} trigger={['click']} placement="bottomRight">
                            <Button type="primary" className="downloadbtn" icon={<Download size={layout === 'desktop' ? 16 : 18} strokeWidth={1.5} aria-hidden="true" />}>
                                <StableLabel k="header.download" />
                            </Button>
                        </Dropdown>
                    </Tooltip>
                </>
            )}
        </header>
    );
}
