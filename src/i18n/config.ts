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
        detection: {
        order: ['localStorage', 'sessionStorage', 'navigator'],
        caches: ['localStorage', 'sessionStorage']
    },
    interpolation: {
        escapeValue: false
    }
});

export default i18n;
