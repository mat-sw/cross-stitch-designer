import { Popover } from 'antd';
import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';
import { useNumberFormat } from '../../hooks/useNumberFormat';
import WidthField from '../controls/WidthField';

/** Thread width on touch layouts: a rail tile (tablet) or a chip in the dock (phone) that opens the slider. */
export default function WidthPopover({ variant }: { variant: 'tile' | 'chip' }) {
    const { t } = useTranslation();
    const fmt = useNumberFormat();
    const { state } = useCanvas();
    const value = fmt(state.lineWidth, 1, 1);
    const tile = variant === 'tile';

    return (
        <Popover
            trigger="click"
            placement={tile ? 'rightTop' : 'top'}
            arrow={false}
            motion={{ motionName: "pop" }}
            rootClassName={tile ? 'pop-side' : 'pop-up'}
            content={<WidthField inSection={false} />}
        >
            <button type="button" className={tile ? 'rail' : 'chip chip--mono'} aria-label={`${t('thread.widthLabel')}: ${t('thread.widthValue', { value })}`}>
                {tile ? (
                    <>
                        <span className="rail__value mono">{value}</span>
                        <span>{t('thread.widthShort')}</span>
                    </>
                ) : t('thread.widthValue', { value })}
            </button>
        </Popover>
    );
}
