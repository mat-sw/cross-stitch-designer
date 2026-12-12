/** Red cross on an ecru tile: two shades of red, the bottom stroke darker. */
export default function Logo({ size = 24 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="logo">
            <rect x="0.5" y="0.5" width="23" height="23" rx="6" fill="#fbf9f3" stroke="rgba(28,26,23,.10)" />
            <path d="M7 17 17 7" stroke="#8f1d24" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M7 7l10 10" stroke="#b8262f" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
    );
}
