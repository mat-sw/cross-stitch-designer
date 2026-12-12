import CrossSwatch from './CrossSwatch';

type Props = { hex: string; name?: string; count: number; selected: boolean; label: string; onPick: () => void };

export default function LegendRow({ hex, name, count, selected, label, onPick }: Props) {
    return (
        <button type="button" className="legend-row" aria-pressed={selected} aria-label={label} onClick={onPick}>
            <CrossSwatch color={hex} />
            <span className="legend-row__text">
                <span className={name ? 'legend-row__name' : 'legend-row__name mono'}>{name ?? hex}</span>
                {name && <span className="legend-row__hex mono">{hex}</span>}
            </span>
            <span className="legend-row__count mono">{count}</span>
        </button>
    );
}
