import { useMemo, useState } from 'react';
import { Button, Popover, Slider } from 'antd';
import { Magnet, Merge } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';
import { useCatalogue, useNearestThread } from '../../colors/catalogue';
import { mergeMap } from '../../colors/palette';
import { LegendEntry } from '../../hooks/useLegend';
import showNotification, { NotificationTypes } from '../../func/showNotification';

// The slider is logarithmic: with hundreds of colours the interesting range (10–60) would be a sliver of a linear one
const toCount = (pos: number, max: number) => Math.round(2 * Math.pow(max / 2, pos / 100));
const toPos = (count: number, max: number) => (max > 2 ? (100 * Math.log(count / 2)) / Math.log(max / 2) : 0);

const uniqueTargets = (map: Map<string, string>) => new Set(map.values()).size;

/**
 * Two ways to tidy the colour list, independent of each other (each is one undo step):
 * the magnet puts every colour on the nearest catalogue thread, "fewer colours" merges rare colours into similar common ones.
 */
export default function PaletteTools({ rows }: { rows: LegendEntry[] }) {
    const { t } = useTranslation();
    const { actions } = useCanvas();
    const catalogue = useCatalogue();
    const nearestOf = useNearestThread(); // memoised per colour: drawing changes the legend often
    const [open, setOpen] = useState(false);
    const [target, setTarget] = useState(2);
    const brand = catalogue?.brand ?? '';
    const maxColors = Math.max(2, rows.length - 1);

    const snapped = useMemo(() => new Map(rows.map(r => [r.hex, nearestOf(r.hex)?.hex.toLowerCase() ?? r.hex])), [rows, nearestOf]);
    const allThreads = rows.every(r => snapped.get(r.hex) === r.hex);

    function snap() {
        actions.recolor(snapped);
        // the count only drops when several colours land on one thread; otherwise just say it is all threads now
        const to = uniqueTargets(snapped);
        const message = to < rows.length ? t('palette.snappedFewer', { brand, from: rows.length, to }) : t('palette.snapped', { brand });
        showNotification({ message, type: NotificationTypes.success });
    }

    function merge() {
        actions.recolor(mergeMap(rows, target));
        setOpen(false);
        showNotification({ message: t('palette.done', { from: rows.length, to: Math.min(target, rows.length) }), type: NotificationTypes.success });
    }

    const content = (
        <div className="palettepop">
            <div className="sec__head">
                <span className="sec__label">{t('palette.mergeTitle')}</span>
                <span className="sec__readout mono">{rows.length} → {target}</span>
            </div>
            <Slider
                min={0} max={100} step={0.5}
                value={toPos(target, maxColors)}
                onChange={pos => setTarget(toCount(pos, maxColors))}
                tooltip={{ open: false }}
                ariaLabelForHandle={t('palette.mergeLabel')}
            />
            <p className="sec__hint">{t('palette.mergeText')}</p>
            <Button type="primary" onClick={merge}>{t('palette.mergeApply')}</Button>
        </div>
    );

    return (
        <div className="palettetools">
            <Button className="palettebtn" icon={<Magnet size={16} strokeWidth={1.5} aria-hidden="true" />} disabled={!catalogue || allThreads} title={t(allThreads ? 'palette.snapNone' : 'palette.snapTip', { brand })} aria-label={t('palette.snapTip', { brand })} onClick={snap}>
                {brand}
            </Button>
            <Popover
                open={open}
                onOpenChange={o => {
                    // start from about half the colours, never above 30: a sensible first try for a busy photo
                    if (o) setTarget(Math.max(2, Math.min(30, Math.ceil(rows.length / 2))));
                    setOpen(o);
                }}
                trigger="click"
                placement="left"
                arrow={false}
                motion={{ motionName: "pop" }}
                content={content}
            >
                <Button className="palettebtn" icon={<Merge size={16} strokeWidth={1.5} aria-hidden="true" />} disabled={rows.length < 3} aria-expanded={open}>
                    {t('palette.merge')}
                </Button>
            </Popover>
        </div>
    );
}
