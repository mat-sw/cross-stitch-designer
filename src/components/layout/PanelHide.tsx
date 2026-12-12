import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import IconButton from '../ui/IconButton';

type Props = { side: 'left' | 'right'; hidden: boolean; onToggle: () => void; className?: string };

/** Collapses a side panel (inside the panel) or brings it back (floating on the stage edge). */
export default function PanelHide({ side, hidden, onToggle, className }: Props) {
    const { t } = useTranslation();
    const Icon = side === 'left' ? (hidden ? PanelLeftOpen : PanelLeftClose) : (hidden ? PanelRightOpen : PanelRightClose);
    return (
        <IconButton
            className={className}
            label={t(hidden ? `panels.show.${side}` : `panels.hide.${side}`)}
            icon={<Icon size={18} strokeWidth={1.5} aria-hidden="true" />}
            onClick={onToggle}
        />
    );
}
