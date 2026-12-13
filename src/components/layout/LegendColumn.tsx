import Legend from '../controls/Legend';
import FooterLinks from '../controls/FooterLinks';
import PanelHide from './PanelHide';

/** Legend + footer. Desktop: right column. Tablet: slide-in panel. Phone: inside the "More" sheet. */
export default function LegendColumn({ onHide }: { onHide?: () => void }) {
    return (
        <>
            {onHide && <div className="side__head"><PanelHide side="right" hidden={false} onToggle={onHide} /></div>}
            <Legend />
            <FooterLinks />
        </>
    );
}
