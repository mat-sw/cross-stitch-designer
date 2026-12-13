import { ReactNode } from 'react';
import { Tooltip } from 'antd';
import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/** An "i" button next to a label: the explanation opens on click (works on touch, unlike hover) and closes on the next click elsewhere. */
export default function InfoTip({ children }: { children: ReactNode }) {
    const { t } = useTranslation();
    return (
        <Tooltip trigger="click" title={children} placement="bottomLeft" arrow={false} rootClassName="infotip">
            <button type="button" className="infobtn" aria-label={t('info.label')}>
                <Info size={14} strokeWidth={1.5} aria-hidden="true" />
            </button>
        </Tooltip>
    );
}
