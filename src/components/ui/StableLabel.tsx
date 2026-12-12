import { useTranslation } from 'react-i18next';

const LANGS = ['pl', 'en'] as const;

/** Text that keeps the width of its longest translation, so switching language never shifts neighbouring controls. */
export default function StableLabel({ k }: { k: string }) {
    const { i18n } = useTranslation();
    return (
        <span className="stablelabel">
            {LANGS.map((l) => {
                const active = l === (i18n.resolvedLanguage === 'pl' ? 'pl' : 'en');
                return <span key={l} aria-hidden={!active} className={active ? undefined : 'stablelabel__ghost'}>{i18n.getFixedT(l)(k)}</span>;
            })}
        </span>
    );
}
