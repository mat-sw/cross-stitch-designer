import { shade } from '../../func/colors';

/** A single cross on a bit of ecru fabric: how a thread colour looks in the legend. */
export default function CrossSwatch({ color }: { color: string }) {
    return (
        <span className="xswatch" aria-hidden="true">
            <svg viewBox="0 0 13 13">
                <path d="M2.6 10.4 10.4 2.6" stroke={shade(color)} strokeWidth="2.6" strokeLinecap="round" />
                <path d="M2.6 2.6l7.8 7.8" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
            </svg>
        </span>
    );
}
