import { useState } from 'react';
import { Popover } from 'antd';
import { CircleHelp, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import IconButton from '../ui/IconButton';
import Keycap from '../ui/Keycap';

function HelpContent({ onClose }: { onClose: () => void }) {
    const { t } = useTranslation();
    const items = ['drawing', 'color', 'canvas', 'photo', 'download'] as const;
    return (
        <div id="help-popover" className="help" role="dialog" aria-labelledby="help-title">
            <div className="help__head">
                <h2 id="help-title" className="help__title">{t('help.title')}</h2>
                <IconButton label={t('header.closeHelp')} icon={<X size={16} strokeWidth={1.5} />} onClick={onClose} tooltip={false} className="iconbtn--small" />
            </div>
            <dl className="help__list">
                {items.map(k => (
                    <div key={k} className="help__item">
                        <dt>{t(`help.${k}`)}</dt>
                        <dd>{t(`help.${k}Text`)}</dd>
                    </div>
                ))}
            </dl>
            <div className="help__foot">
                <Keycap>⌘ Z</Keycap><span className="help__or">{t('help.or')}</span><Keycap>Ctrl Z</Keycap>
                <span>{t('help.undoText')}</span>
            </div>
        </div>
    );
}

export default function HelpButton() {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    return (
        <Popover
            open={open}
            onOpenChange={setOpen}
            trigger="click"
            placement="bottomRight"
            arrow={false}
            motion={{ motionName: "pop" }}
            rootClassName="help-root"
            styles={{ container: { padding: 0 } }}
            content={<HelpContent onClose={() => setOpen(false)} />}
        >
            <IconButton label={t('header.help')} aria-expanded={open} aria-controls="help-popover" icon={<CircleHelp size={16} strokeWidth={1.5} />} className={open ? 'is-on' : ''} tooltip={false} />
        </Popover>
    );
}
