// src/i18n/config.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from './locales/en.json';
import pl from './locales/pl.json';

i18n
.use(LanguageDetector)
.use(initReactI18next)
.init({
    resources: {
        en: { translation: en },
        pl: { translation: pl }
    },
    fallbackLng: 'en',
    // anything but Polish (de, fr, ...) gets English
    supportedLngs: ['pl', 'en'],
    nonExplicitSupportedLngs: true,
    detection: {
        // a saved choice wins, otherwise the browser's language list; auto-detected values are not saved,
        // so the app keeps following the browser until the user picks a language (LanguageSwitch saves that)
        order: ['localStorage', 'navigator'],
        caches: [],
    },
    interpolation: {
        escapeValue: false
    }
});

// keep <html lang> in step, for screen readers and hyphenation
const setHtmlLang = (lng: string) => { document.documentElement.lang = lng.split('-')[0]; };
setHtmlLang(i18n.resolvedLanguage ?? 'en'); // the detected language is set during init, before the listener exists
i18n.on('languageChanged', setHtmlLang);

export default i18n;
