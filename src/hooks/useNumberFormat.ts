import { useTranslation } from 'react-i18next';

/** Locale number formatting (2,0 in Polish, 2.0 in English). */
export function useNumberFormat() {
    const { i18n } = useTranslation();
    return (n: number, digits = 1, min = 0) =>
        new Intl.NumberFormat(i18n.resolvedLanguage, { minimumFractionDigits: min, maximumFractionDigits: digits }).format(n);
}
