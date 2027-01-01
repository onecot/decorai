import { createContext, useContext } from 'react'

export type Lang = 'en' | 'vi'

interface LanguageContextValue {
  lang: Lang
  setLang: (l: Lang) => void
}

export const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
})

export function useLanguage() {
  return useContext(LanguageContext)
}
