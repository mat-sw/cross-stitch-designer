import { KeyboardEvent, useId, useState } from 'react';
import { Minus, Plus } from 'lucide-react';

type Props = {
    label: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    decreaseLabel: string;
    increaseLabel: string;
    inputLabel: string;
    className?: string;
};

/** − value + : squares as tall as the field. Typing is allowed; the value is applied on Enter or blur. */
export default function Stepper({
    label, value, onChange, min = 1, max = 50, decreaseLabel, increaseLabel, inputLabel, className,
}: Props) {
    const id = useId();
    const [draft, setDraft] = useState<string | null>(null);

    const set = (n: number) => {
        const next = Math.min(max, Math.max(min, Math.round(n)));
        if (next !== value) onChange(next); // an unchanged size must not clear the canvas
    };
    const commit = () => {
        if (draft !== null && draft.trim() !== '' && Number.isFinite(Number(draft))) set(Number(draft));
        setDraft(null);
    };
    const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') commit();
        else if (e.key === 'Escape') setDraft(null);
        else if (e.key === 'ArrowUp') { e.preventDefault(); set(value + 1); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); set(value - 1); }
    };

    return (
        <div className={`stepper ${className ?? ''}`}>
            <span id={id} className="stepper__label">{label}</span>
            <div role="group" aria-labelledby={id} className="stepper__field">
                <button type="button" className="step" aria-label={decreaseLabel} disabled={value <= min} onClick={() => set(value - 1)}>
                    <Minus size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <input
                    className="stepper__input mono"
                    inputMode="numeric"
                    aria-label={inputLabel}
                    value={draft ?? String(value)}
                    onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    onBlur={commit}
                    onKeyDown={onKey}
                />
                <button type="button" className="step" aria-label={increaseLabel} disabled={value >= max} onClick={() => set(value + 1)}>
                    <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}
