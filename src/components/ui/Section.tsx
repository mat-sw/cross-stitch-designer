import { ReactNode, useId } from 'react';

type Props = { label: string; readout?: ReactNode; hint?: ReactNode; children: ReactNode; className?: string };

/** One labelled block of a sidebar: label (+ mono readout), controls, muted hint. */
export default function Section({ label, readout, hint, children, className }: Props) {
    const id = useId();
    return (
        <section className={`sec ${className ?? ''}`} aria-labelledby={id}>
            <div className="sec__head">
                <span id={id} className="sec__label">{label}</span>
                {readout !== undefined && <span className="sec__readout mono">{readout}</span>}
            </div>
            {children}
            {hint && <p className="sec__hint">{hint}</p>}
        </section>
    );
}
