import { createContext, useContext, useCallback, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const { i18n } = useTranslation()
  const lang = i18n.language

  const setLang = useCallback(
    (l) => {
      i18n.changeLanguage(l)
      // Sync the whole document <html lang> so we can switch font stacks
      // (Plus Jakarta Sans ↔ Hind Siliguri) purely via CSS.
      document.documentElement.lang = l
    },
    [i18n]
  )

  const toggle = useCallback(() => setLang(lang === 'bn' ? 'en' : 'bn'), [lang, setLang])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo(
    () => ({ lang, setLang, toggle, t: i18n.t }),
    [lang, setLang, toggle, i18n]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export const useLang = () => useContext(LanguageContext)
