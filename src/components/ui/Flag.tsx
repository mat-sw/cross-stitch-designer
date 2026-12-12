export default function Flag({ lang }: { lang: 'pl' | 'en' }) {
    if (lang === 'pl') {
        return <span className="flag flag--pl" aria-hidden="true" />;
    }
    return (
        <span className="flag" aria-hidden="true">
            <svg width="18" height="12" viewBox="0 0 60 30" preserveAspectRatio="none">
                <rect width="60" height="30" fill="#012169" />
                <path d="M0 0 60 30M60 0 0 30" stroke="#ffffff" strokeWidth="6" />
                <path d="M0 0 60 30M60 0 0 30" stroke="#c8102e" strokeWidth="2" />
                <path d="M30 0v30M0 15h60" stroke="#ffffff" strokeWidth="10" />
                <path d="M30 0v30M0 15h60" stroke="#c8102e" strokeWidth="6" />
            </svg>
        </span>
    );
}
