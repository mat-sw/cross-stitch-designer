import { ReactNode } from 'react';
import { Segmented } from 'antd';

export type SegOption<T extends string | number> = {
    value: T;
    label: ReactNode;
    icon?: ReactNode;
    swatch?: string;
    title?: string;
};

type Props<T extends string | number> = {
    value: T;
    onChange: (value: T) => void;
    options: SegOption<T>[];
    ariaLabel?: string;
    /** Size of the track: xs 32 px, sm 36 px, md 40 px (44 px on touch layouts). */
    size?: 'xs' | 'sm' | 'md';
    vertical?: boolean;
    /** Icon above the label (tablet rail). */
    stacked?: boolean;
    className?: string;
};

/**
 * antd Segmented with icon/swatch options. antd gives the sliding thumb and the radio semantics;
 * sizes and easing come from the `.seg` rules in controls.scss.
 */
export default function SegmentedControl<T extends string | number>({
    value, onChange, options, ariaLabel, size = 'md', vertical, stacked, className,
}: Props<T>) {
    return (
        <Segmented<T>
            className={`seg seg--${size} ${stacked ? 'seg--stacked' : ''} ${className ?? ''}`}
            value={value}
            onChange={onChange}
            vertical={vertical}
            block
            aria-label={ariaLabel}
            options={options.map(o => ({
                value: o.value,
                title: o.title,
                label: (
                    <span className="seg__opt">
                        {o.icon}
                        {o.swatch && <span className="seg__swatch" style={{ background: o.swatch }} />}
                        <span>{o.label}</span>
                    </span>
                ),
            }))}
        />
    );
}
