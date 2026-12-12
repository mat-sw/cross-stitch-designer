import { PointerEvent, ReactNode, useMemo, useRef, useState } from 'react';
import { Magnet, Pipette } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCanvas } from '../../context/CanvasContext';
import { Color } from '../../func/types';
import { toHex } from '../../func/colors';
import { Catalogue, isExact, threadText, useCatalogue, useLang, useNearestThread, useThreadLabel } from '../../colors/catalogue';
import SegmentedControl from '../ui/SegmentedControl';
import IconButton from '../ui/IconButton';

type Tab = 'palette' | 'custom';

// Chromium only (no Firefox/Safari, no phones): the button is simply not shown elsewhere. The canvas pipette covers those.
type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };
const EyeDropper = (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;

// "Łososiowy" -> "lososiowy": search ignores case and Polish diacritics
const norm = (s: string) => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/\p{M}/gu, '');

/** Content of the colour popover: thread catalogue grid, or antd's free picker (`custom`), plus the screen pipette. */
export default function ColorPanel({ custom }: { custom: ReactNode }) {
    const { t } = useTranslation();
    const { state, actions } = useCanvas();
    const catalogue = useCatalogue();
    const threadLabel = useThreadLabel();
    const near = useNearestThread()(toHex(state.color));
    const [tab, setTab] = useState<Tab>('palette');
    const hex = toHex(state.color);

    const pickFromScreen = async () => {
        try {
            const { sRGBHex } = await new EyeDropper!().open();
            actions.setColor(sRGBHex as Color);
            actions.setDraw(true);
        } catch { /* Esc: the user cancelled */ }
    };

    return (
        <div className="cpanel">
            <div className="cpanel__current">
                <span className="cpanel__swatch" style={{ background: hex }} />
                <span className="cpanel__text">
                    <span className="cpanel__name">{threadLabel(hex) ?? hex}</span>
                    <span className="cpanel__hex mono">{hex}</span>
                </span>
                {catalogue && near && !isExact(near, hex) && (
                    <IconButton
                        label={t('thread.snap', { thread: `${catalogue.brand} ${near.code}` })}
                        icon={<Magnet size={16} strokeWidth={1.5} />}
                        look="outline"
                        onClick={() => actions.setColor(near.hex.toLowerCase() as Color)}
                    />
                )}
                {EyeDropper && <IconButton label={t('thread.screenPipette')} icon={<Pipette size={16} strokeWidth={1.5} />} look="outline" onClick={pickFromScreen} />}
            </div>
            <SegmentedControl<Tab>
                size="sm"
                value={tab}
                onChange={setTab}
                ariaLabel={t('thread.source')}
                options={[
                    { value: 'palette', label: catalogue?.brand ?? 'DMC' },
                    { value: 'custom', label: t('thread.custom') },
                ]}
            />
            {tab === 'custom' ? custom : catalogue ? <ThreadGrid catalogue={catalogue} selected={hex} /> : <p className="cpanel__hint">{t('thread.loading')}</p>}
        </div>
    );
}

function ThreadGrid({ catalogue, selected }: { catalogue: Catalogue; selected: string }) {
    const { t } = useTranslation();
    const { actions } = useCanvas();
    const lang = useLang();
    const [query, setQuery] = useState('');
    // One shared tooltip instead of `title` (the browser waits about a second) or 489 antd Tooltips
    const wrap = useRef<HTMLDivElement>(null);
    const timer = useRef(0);
    const [tip, setTip] = useState<{ text: string; top: number; side: 'left' | 'right'; offset: number } | null>(null);

    const hideTip = () => { clearTimeout(timer.current); setTip(null); };
    const showTip = (e: PointerEvent | React.FocusEvent) => {
        clearTimeout(timer.current);
        const el = (e.target as HTMLElement).closest<HTMLElement>('[data-tip]');
        if (!el || !wrap.current || ('pointerType' in e && e.pointerType === 'touch')) return setTip(null);
        timer.current = window.setTimeout(() => {
            const w = wrap.current!.getBoundingClientRect(), b = el.getBoundingClientRect();
            const leftHalf = b.left + b.width / 2 < w.left + w.width / 2;
            setTip({
                text: el.dataset.tip!,
                top: b.top - w.top - 8, // drawn above the swatch (CSS translates it up by its own height)
                side: leftHalf ? 'left' : 'right',
                offset: leftHalf ? b.left - w.left : w.right - b.right,
            });
        }, 150);
    };

    const threads = useMemo(() => {
        const q = norm(query.trim());
        if (!q) return catalogue.threads;
        if (q[0] === '#') return catalogue.threads.filter(th => th.hex.toLowerCase().includes(q));
        return catalogue.threads.filter(th =>
            th.code.toLowerCase().startsWith(q) || norm(th.name.en).includes(q) || norm(th.name.pl).includes(q));
    }, [catalogue, query]);

    const pick = (hex: string) => {
        actions.setColor(hex.toLowerCase() as Color);
        actions.setDraw(true);
        actions.setMobileAction(true);
    };

    return (
        <>
            <input
                type="search"
                className="cpanel__search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={t('thread.search')}
                aria-label={t('thread.search')}
            />
            {threads.length === 0 ? <p className="cpanel__hint">{t('thread.noResults')}</p> : (
                <div className="cpanel__gridwrap" ref={wrap} onPointerOver={showTip} onPointerLeave={hideTip} onFocus={showTip} onBlur={hideTip}>
                <div className="cpanel__grid" onScroll={hideTip}>
                    {threads.map(th => {
                        const text = threadText(catalogue, th, lang);
                        return (
                            <button
                                key={th.code}
                                type="button"
                                className="cpanel__sw"
                                style={{ background: th.hex }}
                                data-tip={text}
                                aria-label={text}
                                aria-pressed={th.hex.toLowerCase() === selected}
                                onClick={() => pick(th.hex)}
                            />
                        );
                    })}
                </div>
                {tip && <div className="cpanel__tip" role="presentation" style={{ top: tip.top, [tip.side]: tip.offset }}>{tip.text}</div>}
                </div>
            )}
        </>
    );
}
