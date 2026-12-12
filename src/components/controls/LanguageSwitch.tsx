import { useTranslation } from 'react-i18next';
import Flag from '../ui/Flag';
import SegmentedControl from '../ui/SegmentedControl';

export default function LanguageSwitch() {
    const { t, i18n } = useTranslation();
    const lang = i18n.resolvedLanguage === 'pl' ? 'pl' : 'en';
    return (
        <SegmentedControl<'pl' | 'en'>
            size="xs"
            className="seg--lang"
            ariaLabel={t('header.language')}
            value={lang}
            onChange={(l) => { i18n.changeLanguage(l); localStorage.setItem('i18nextLng', l); }}
            options={[
                { value: 'pl', label: 'PL', title: 'Polski', icon: <Flag lang="pl" /> },
                { value: 'en', label: 'EN', title: 'English', icon: <Flag lang="en" /> },
            ]}
        />
    );
}
