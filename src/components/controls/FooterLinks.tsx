import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const REPO_URL = 'https://github.com/mat-sw/frontend-crossed-sewing';
export const SPONSOR_URL = 'https://github.com/sponsors/mat-sw';

export default function FooterLinks({ short = false }: { short?: boolean }) {
    const { t } = useTranslation();
    return (
        <footer className="footlinks">
            <span>{t('footer.author')}</span>
            <span className="footlinks__links">
                <a href={REPO_URL} target="_blank" rel="noopener noreferrer">{t(short ? 'footer.codeShort' : 'footer.code')}</a>
                <a href={SPONSOR_URL} target="_blank" rel="noopener noreferrer" className="footlinks__sponsor">
                    <Heart size={12} strokeWidth={1.5} aria-hidden="true" />
                    {t('footer.sponsor')}
                </a>
            </span>
        </footer>
    );
}
