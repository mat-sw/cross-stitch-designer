import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Modal, Slider, Switch } from 'antd';
import { Link2, Link2Off, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { compressImage, scaleImage } from '../../canvas-func/ImageScaling';
import { useCatalogue } from '../../colors/catalogue';
import { applyPalette, PaletteOptions } from '../../colors/palette';
import { drawCross } from '../../canvas-func/DrawX';
import { fabrics } from '../../Exports';
import { PixelType } from '../../func/types';
import { isMac, useLayout } from '../../hooks/useMedia';
import { useNumberFormat } from '../../hooks/useNumberFormat';
import Stepper from '../ui/Stepper';

const MAX_BOXES = 50; // same cap as the canvas steppers: 25 mm per box keeps canvas memory bounded
const SOURCE_SIDE = 320; // the preview works on a downscaled copy; the final pattern still uses the full image
const PREVIEW_W = 280;
const PREVIEW_H = 360;

type Size = { width: number; height: number };

type Props = {
    open: boolean;
    image: HTMLImageElement | null;
    file: { name: string; width: number; height: number } | null;
    selected: Size;
    recommended: Size;
    palette: PaletteOptions;
    onPalette: (palette: PaletteOptions) => void;
    onChange: (size: Size) => void;
    onCancel: () => void;
    onConfirm: () => void;
};

const clampBoxes = (n: number) => Math.min(MAX_BOXES, Math.max(1, Math.round(n)));

/** The photo, drawn small. A component of its own so it paints whenever the modal content mounts. */
function Thumb({ source }: { source: HTMLCanvasElement }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const el = ref.current!;
        el.width = source.width;
        el.height = source.height;
        el.getContext('2d')!.drawImage(source, 0, 0);
    }, [source]);
    return <canvas ref={ref} className="import__photo" />;
}

/** The pattern as it will look: crosses on ecru aida, a heavier grid line every 5th cell. */
function PatternPreview({ pixels, label }: { pixels: PixelType[][]; label: string }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const el = ref.current!;
        const rows = pixels.length, cols = pixels[0]?.length ?? 0;
        const cell = Math.min(12, Math.max(2, Math.floor(Math.min(PREVIEW_W / cols, PREVIEW_H / rows))));
        el.width = cols * cell;
        el.height = rows * cell;
        const ctx = el.getContext('2d')!;
        ctx.fillStyle = fabrics.ecru.bg;
        ctx.fillRect(0, 0, el.width, el.height);
        ctx.lineWidth = 1;
        for (const major of [false, true]) {
            ctx.strokeStyle = major ? 'rgba(96,78,52,.28)' : 'rgba(96,78,52,.09)';
            ctx.beginPath();
            for (let i = 1; i < Math.max(cols, rows); i++) {
                if ((i % 5 === 0) !== major) continue;
                if (i < cols) { ctx.moveTo(i * cell + .5, 0); ctx.lineTo(i * cell + .5, el.height); }
                if (i < rows) { ctx.moveTo(0, i * cell + .5); ctx.lineTo(el.width, i * cell + .5); }
            }
            ctx.stroke();
        }
        pixels.forEach((row, y) => row.forEach((p, x) => {
            if (p.a === 0) return;
            const color = `rgba(${p.r}, ${p.g}, ${p.b}, ${p.a / 255})`;
            if (cell < 5) { // too small for strokes: a dot of thread colour
                ctx.fillStyle = color;
                ctx.fillRect(x * cell, y * cell, cell, cell);
            } else {
                drawCross(ctx, color, x * cell + cell / 2, y * cell + cell / 2, cell * 0.3, Math.max(1, cell * 0.2));
            }
        }));
    }, [pixels]);
    return <canvas ref={ref} className="import__preview" role="img" aria-label={label} />;
}

export default function ImportDialog({ open, image, file, selected, recommended, palette, onPalette, onChange, onCancel, onConfirm }: Props) {
    const { t } = useTranslation();
    const fmt = useNumberFormat();
    const { touch } = useLayout();
    const [keepRatio, setKeepRatio] = useState(true);
    const catalogue = useCatalogue();

    // One small decoded copy for thumbnail + preview. The photo's own pixels are not read until "Utwórz wzór".
    const small = useMemo(() => {
        if (!open || !image) return null;
        const k = Math.min(1, SOURCE_SIDE / Math.max(image.width, image.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(image.width * k));
        c.height = Math.max(1, Math.round(image.height * k));
        const ctx = c.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(image, 0, 0, c.width, c.height);
        return { canvas: c, data: ctx.getImageData(0, 0, c.width, c.height) };
    }, [open, image]);

    const size = useDeferredValue(selected);
    const scaled = useMemo<PixelType[][] | null>(
        () => (small ? compressImage(scaleImage(small.data, size.width * 5, size.height * 5), 16) : null),
        [small, size],
    );
    // snapping / limiting colours is the costly part: it follows the options a beat behind, so the slider stays smooth
    const options = useDeferredValue(palette);
    const pixels = useMemo(() => (scaled ? applyPalette(scaled, options, catalogue?.threads) : null), [scaled, options, catalogue]);
    const colorCount = useMemo(() => {
        const seen = new Set<number>();
        pixels?.forEach(row => row.forEach(p => { if (p.a !== 0) seen.add((p.r << 16) | (p.g << 8) | p.b); }));
        return seen.size;
    }, [pixels]);

    const ratio = file ? file.height / file.width : 1;
    const setWidth = (width: number) => onChange({ width, height: keepRatio ? clampBoxes(width * ratio) : selected.height });
    const setHeight = (height: number) => onChange({ width: keepRatio ? clampBoxes(height / ratio) : selected.width, height });

    const shortcut = isMac ? '⌘Z' : 'Ctrl+Z';
    const rec = t('import.recommended', { w: recommended.width, h: recommended.height });
    const isRecommended = selected.width === recommended.width && selected.height === recommended.height;

    return (
        <Modal
            open={open}
            onCancel={onCancel}
            footer={null}
            centered
            destroyOnHidden
            width={800}
            rootClassName="import-modal"
            closeIcon={<X size={16} strokeWidth={1.5} aria-label={t('import.close')} />}
            title={
                <span className="import__titles">
                    <span className="import__title">{t('import.title')}</span>
                    {file && <span className="import__file mono">{file.name} · {t('import.pixels', { w: file.width, h: file.height })}</span>}
                </span>
            }
        >
            <div className="import__body">
                <div className="import__col import__col--photo">
                    <span className="sec__label">{t('import.photo')}</span>
                    {small && <Thumb source={small.canvas} />}
                </div>

                <div className="import__col import__col--preview">
                    <div className="sec__head">
                        <span className="sec__label">{t('import.preview')}</span>
                        <span className="sec__readout mono">{selected.width * 5} × {selected.height * 5}</span>
                    </div>
                    <div className="import__fabric">
                        {pixels && <PatternPreview pixels={pixels} label={t('import.preview')} />}
                    </div>
                </div>

                <div className="import__col import__col--size">
                    <div className="import__sizes">
                        <span className="sec__label">{t('import.size')}</span>
                        <div className="import__steppers">
                            <Stepper
                                label={t('import.width')} inputLabel={t('canvas.widthBoxes')} max={MAX_BOXES}
                                decreaseLabel={t('canvas.decreaseWidth')} increaseLabel={t('canvas.increaseWidth')}
                                value={selected.width} onChange={setWidth}
                            />
                            <button type="button" className="import__lock" aria-pressed={keepRatio} aria-label={t('import.keepRatio')}
                                title={t('import.keepRatio')} onClick={() => setKeepRatio(!keepRatio)}>
                                {keepRatio ? <Link2 size={14} strokeWidth={1.5} /> : <Link2Off size={14} strokeWidth={1.5} />}
                            </button>
                            <Stepper
                                label={t('import.height')} inputLabel={t('canvas.heightBoxes')} max={MAX_BOXES}
                                decreaseLabel={t('canvas.decreaseHeight')} increaseLabel={t('canvas.increaseHeight')}
                                value={selected.height} onChange={setHeight}
                            />
                        </div>
                        <button type="button" className="import__recommended" disabled={isRecommended} onClick={() => onChange(recommended)}>{rec}</button>
                    </div>

                    <div className="import__palette">
                        <span className="sec__label">{t('palette.importLabel')}</span>
                        <label className="import__opt">
                            <Switch size="small" checked={palette.snap} disabled={!catalogue} onChange={snap => onPalette({ ...palette, snap })} />
                            <span>{t('palette.importSnap', { brand: catalogue?.brand ?? '' })}</span>
                        </label>
                        <label className="import__opt">
                            <Switch size="small" checked={palette.limit} onChange={limit => onPalette({ ...palette, limit })} />
                            <span>{t('palette.importLimit')}</span>
                        </label>
                        {palette.limit && (
                            <div className="import__limit">
                                <Slider
                                    min={2} max={100}
                                    value={palette.maxColors}
                                    onChange={maxColors => onPalette({ ...palette, maxColors })}
                                    tooltip={{ open: false }}
                                    ariaLabelForHandle={t('palette.mergeLabel')}
                                />
                                <span className="mono">{palette.maxColors}</span>
                            </div>
                        )}
                    </div>

                    <dl className="import__facts">
                        <dt>{t('import.crosses')}</dt>
                        <dd className="mono">{selected.width * 5} × {selected.height * 5}</dd>
                        <dt>{t('import.embroidery')}</dt>
                        <dd className="mono">{t('readout.cm', { w: fmt(selected.width * 2.5), h: fmt(selected.height * 2.5) })}</dd>
                        <dt>{t('import.colors')}</dt>
                        <dd className="mono">{colorCount}</dd>
                    </dl>
                    <p className="sec__hint">{t('import.tip')}</p>
                </div>
            </div>

            <div className="import__foot">
                <span className="import__note">{touch ? t('import.replacesTouch') : t('import.replaces', { shortcut })}</span>
                <Button onClick={onCancel}>{t('import.cancel')}</Button>
                <Button type="primary" onClick={onConfirm}>{t('import.create')}</Button>
            </div>
        </Modal>
    );
}
