import { Button } from 'antd';
import { Undo2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';
import { isMac, useLayout } from '../../hooks/useMedia';
import IconButton from '../ui/IconButton';
import StableLabel from '../ui/StableLabel';
import Keycap from '../ui/Keycap';

/** Visible Undo. A keycap shows the shortcut on devices with a keyboard; touch gets none. */
export default function UndoButton({ iconOnly = false }: { iconOnly?: boolean }) {
    const { t } = useTranslation();
    const { touch } = useLayout();
    const { state, actions } = useCanvas();
    const disabled = state.history.length === 0;
    const icon = <Undo2 size={iconOnly || touch ? 18 : 16} strokeWidth={1.5} aria-hidden="true" />;

    if (iconOnly) return <IconButton label={t('header.undo')} icon={icon} disabled={disabled} onClick={actions.undo} tooltip={false} />;
    return (
        <Button className="undobtn" icon={icon} disabled={disabled} onClick={actions.undo}>
            <StableLabel k="header.undo" />
            {!touch && <Keycap>{isMac ? '⌘Z' : 'Ctrl Z'}</Keycap>}
        </Button>
    );
}
