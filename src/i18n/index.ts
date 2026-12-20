import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

import en from './locales/en.json'
import am from './locales/am.json'
import ar from './locales/ar.json'
import om from './locales/om.json'

// Set page direction + lang attribute whenever the language changes (Arabic is RTL)
const applyDirection = (lng: string) => {
  const base = (lng || 'en').split('-')[0]
  document.documentElement.lang = base
  document.documentElement.dir = base === 'ar' ? 'rtl' : 'ltr'
}

i18n.on('languageChanged', applyDirection)

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      am: { translation: am },
      ar: { translation: ar },
      om: { translation: om },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'am', 'ar', 'om'],
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'lang',
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
  })

export default i18n