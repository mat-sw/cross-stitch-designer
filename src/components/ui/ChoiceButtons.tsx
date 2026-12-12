import { KeyboardEvent, ReactNode } from 'react';

type Option<T extends string> = { value: T; label: ReactNode; ariaLabel?: string };

type Props<T extends string> = {
    value: T;
    onChange: (value: T) => void;
    options: Option<T>[];
    ariaLabel: string;
    className?: string;
};

/** A small radio group drawn as outlined buttons (paper format, orientation). Arrow keys move the selection. */
export default function ChoiceButtons<T extends string>({ value, onChange, options, ariaLabel, className }: Props<T>) {
    const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
        const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        const i = options.findIndex(o => o.value === value);
        const next = options[(i + dir + options.length) % options.length];
        onChange(next.value);
        e.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${next.value}"]`)?.focus();
    };
    return (
        <div role="radiogroup" aria-label={ariaLabel} className={`choices ${className ?? ''}`} onKeyDown={onKey}>
            {options.map(o => (
                <button
                    key={o.value}
                    type="button"
                    role="radio"
                    data-value={o.value}
                    aria-checked={o.value === value}
                    aria-label={o.ariaLabel}
                    tabIndex={o.value === value ? 0 : -1}
                    className="choice"
                    onClick={() => onChange(o.value)}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}
