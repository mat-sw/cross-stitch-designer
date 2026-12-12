import { useEffect, useRef, useState } from 'react';
import { Button } from 'antd';
import { Heart, X } from 'lucide-react';
import { SPONSOR_URL } from '../components/controls/FooterLinks';

const LIFETIME = 12000;

type Props = {
    text: string;
    labels: { sponsor: string; optOut: string; close: string };
    closeToast?: () => void;
    onOptOut: () => void;
};

/**
 * Small, non-blocking ask for support. Closes itself after ~12 s; the timer is paused while the pointer is over it
 * or keyboard focus is inside it (react-toastify only pauses on hover, so the timer lives here).
 */
export default function SponsorToast({ text, labels, closeToast, onOptOut }: Props) {
    const [hover, setHover] = useState(false);
    const [focus, setFocus] = useState(false);
    const paused = hover || focus;
    const left = useRef(LIFETIME);

    useEffect(() => {
        if (paused) return;
        const startedAt = Date.now();
        const id = setTimeout(() => closeToast?.(), left.current);
        return () => {
            clearTimeout(id);
            left.current -= Date.now() - startedAt;
        };
    }, [paused, closeToast]);

    return (
        <div
            className="sponsor"
            aria-live="polite"
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            onFocus={() => setFocus(true)}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}
        >
            <Heart size={16} strokeWidth={1.5} aria-hidden="true" className="sponsor__icon" />
            <div className="sponsor__body">
                <p className="sponsor__text">{text}</p>
                <div className="sponsor__actions">
                    <Button type="primary" href={SPONSOR_URL} target="_blank" rel="noopener noreferrer" onClick={closeToast}>{labels.sponsor}</Button>
                    <button type="button" className="sponsor__optout" onClick={() => { onOptOut(); closeToast?.(); }}>{labels.optOut}</button>
                </div>
            </div>
            <button type="button" className="sponsor__close" aria-label={labels.close} onClick={closeToast}>
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
        </div>
    );
}
