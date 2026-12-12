import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';

/** Sun/moon switch: the knob slides, the two icons cross-fade and turn. Antd's Switch can't hold icons like this. */
export default function ThemeSwitch() {
    const { t } = useTranslation();
    const { theme, toggleTheme } = useTheme();
    const dark = theme === 'dark';
    return (
        <button type="button" role="switch" aria-checked={dark} aria-label={t('header.darkMode')} title={t('header.darkMode')}
            className="themeswitch" onClick={toggleTheme}>
            <span className="themeswitch__knob">
                <Sun size={14} strokeWidth={1.75} aria-hidden="true" className="themeswitch__icon themeswitch__sun" />
                <Moon size={14} strokeWidth={1.75} aria-hidden="true" className="themeswitch__icon themeswitch__moon" />
            </span>
        </button>
    );
}
