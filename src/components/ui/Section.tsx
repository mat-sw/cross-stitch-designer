import { ReactNode, useId } from 'react';
import InfoTip from './InfoTip';

type Props = { label: string; readout?: ReactNode; hint?: ReactNode; info?: ReactNode; children: ReactNode; className?: string };

/** One labelled block of a sidebar: label (+ "i" with an explanation, + mono readout), controls, muted hint. */
export default function Section({ label, readout, hint, info, children, className }: Props) {
    const id = useId();
    return (
        <section className={`sec ${className ?? ''}`} aria-labelledby={id}>
            <div className="sec__head">
                <span className="sec__title">
                    <span id={id} className="sec__label">{label}</span>
                    {info && <InfoTip>{info}</InfoTip>}
                </span>
                {readout !== undefined && <span className="sec__readout mono">{readout}</span>}
            </div>
            {children}
            {hint && <p className="sec__hint">{hint}</p>}
        </section>
    );
}
