import { CSSProperties, ReactNode, useLayoutEffect, useState } from 'react';
import { Button } from 'antd';
import { Minus, PanelRight, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLayout } from '../../hooks/useMedia';
import Header from '../Header';
import MyCanvas from '../MyCanvas';
import SizeReadout from '../controls/SizeReadout';
import { useLegend } from '../../hooks/useLegend';
import { useCanvas } from '../../context/CanvasContext';
import Sidebar from './Sidebar';
import ToolRail from './ToolRail';
import Dock from './Dock';
import PanelHide from './PanelHide';
import LegendColumn from './LegendColumn';

const ZOOMS = [0.75, 1, 1.25];

/** Panel that stays mounted and animates its width; hidden content is inert (no focus, no screen reader). */
function Collapse({ side, hidden, width, children }: { side: 'left' | 'right'; hidden: boolean; width: number; children: ReactNode }) {
    return (
        <div
            className={`collapse collapse--${side} ${hidden ? 'is-hidden' : ''}`}
            style={{ '--w': `${width}px` } as CSSProperties}
            aria-hidden={hidden || undefined}
            {...({ inert: hidden ? '' : undefined } as object)}
        >
            {children}
        </div>
    );
}

/** One component tree; `layout` only decides which of the shared pieces are mounted around the canvas. */
export default function AppShell() {
    const { t } = useTranslation();
    const { layout } = useLayout();
    const { state } = useCanvas();
    const colorCount = useLegend(state.board).length;
    const [legendOpen, setLegendOpen] = useState(false);
    const [zoom, setZoom] = useState(1);
    const [fit, setFit] = useState(false);
    const [leftHidden, setLeftHidden] = useState(false);
    const [rightHidden, setRightHidden] = useState(false);
    const zi = ZOOMS.indexOf(zoom);

    // tablet: the right panel is the legend overlay, which is "hidden" while closed
    const rightGone = layout === 'tablet' ? !legendOpen : rightHidden;
    const allHidden = leftHidden && rightGone;
    function setRight(hide: boolean) { layout === 'tablet' ? setLegendOpen(!hide) : setRightHidden(hide); }
    // a panel that closes takes keyboard focus with it: hand it to whatever brings the panel back
    function hide(side: 'left' | 'right') {
        if (side === 'left') setLeftHidden(true);
        else setRight(true);
        const target = side === 'left' ? '.stage__reopen--left' : layout === 'tablet' ? '.legendbtn' : '.stage__reopen--right';
        requestAnimationFrame(() => document.querySelector<HTMLElement>(target)?.focus());
    }
    function toggleAll() { setLeftHidden(!allHidden); setRight(!allHidden); }

    // CSS (and antd popups, which live outside .app) key off html[data-layout]
    useLayoutEffect(() => { document.documentElement.dataset.layout = layout; }, [layout]);

    return (
        <div className="app">
            <Header panelsHidden={allHidden} onTogglePanels={toggleAll} fit={fit} onToggleFit={layout === 'desktop' ? () => setFit(!fit) : undefined} />
            <div className="body">
                {layout === 'desktop' && <Collapse side="left" hidden={leftHidden} width={288}><Sidebar onHide={() => hide('left')} /></Collapse>}
                {layout === 'tablet' && <Collapse side="left" hidden={leftHidden} width={96}><ToolRail onHide={() => hide('left')} /></Collapse>}

                <main className={`stage ${layout === 'tablet' && leftHidden ? 'has-reopen' : ''}`}>
                    {layout !== 'phone' && leftHidden && <PanelHide className="stage__reopen stage__reopen--left" side="left" hidden onToggle={() => setLeftHidden(false)} />}
                    {layout === 'desktop' && rightHidden && <PanelHide className="stage__reopen stage__reopen--right" side="right" hidden onToggle={() => setRightHidden(false)} />}
                    {layout === 'tablet' && (
                        <div className="stage__bar">
                            <SizeReadout />
                            <Button
                                className="legendbtn"
                                aria-expanded={legendOpen}
                                aria-controls="legend-panel"
                                icon={<PanelRight size={16} strokeWidth={1.5} aria-hidden="true" />}
                                onClick={() => setLegendOpen(!legendOpen)}
                            >
                                {t('legend.button')} <span className="mono muted">{colorCount}</span>
                            </Button>
                        </div>
                    )}
                    {layout === 'phone' && <div className="stage__bar"><SizeReadout compact /></div>}

                    <div className={`stage__scroll ${layout === 'tablet' && legendOpen ? 'has-panel' : ''}`}>
                        <div className="stage__inner">
                            {layout === 'desktop' && <SizeReadout />}
                            <MyCanvas zoom={layout === 'tablet' ? zoom : 1} fit={fit && layout === 'desktop'} />
                        </div>
                    </div>

                    {layout === 'tablet' && (
                        <>
                            <div role="group" aria-label={t('stage.zoom')} className="zoomctl">
                                <button type="button" className="step" aria-label={t('stage.zoomOut')} disabled={zi <= 0} onClick={() => setZoom(ZOOMS[zi - 1])}>
                                    <Minus size={16} strokeWidth={1.5} aria-hidden="true" />
                                </button>
                                <span className="zoomctl__value mono">{Math.round(zoom * 100)}%</span>
                                <button type="button" className="step" aria-label={t('stage.zoomIn')} disabled={zi >= ZOOMS.length - 1} onClick={() => setZoom(ZOOMS[zi + 1])}>
                                    <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
                                </button>
                            </div>
                            <aside
                                id="legend-panel"
                                className={`legendpanel ${legendOpen ? 'is-open' : ''}`}
                                aria-hidden={!legendOpen}
                                {...({ inert: legendOpen ? undefined : '' } as object)}
                            >
                                <LegendColumn short onHide={() => hide('right')} />
                            </aside>
                        </>
                    )}
                </main>

                {layout === 'desktop' && <Collapse side="right" hidden={rightHidden} width={272}><aside className="side side--right"><LegendColumn onHide={() => hide('right')} /></aside></Collapse>}
            </div>
            {layout === 'phone' && <Dock />}
        </div>
    );
}
