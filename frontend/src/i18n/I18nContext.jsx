import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import sr from './sr.js'
import en from './en.js'

const DICTIONARIES = { sr, en }
export const LANGUAGES = ['sr', 'en']
const STORAGE_KEY = 'brendini.lang'

const I18nContext = createContext(null)

function readInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (LANGUAGES.includes(saved)) return saved
  } catch {
    // storage unavailable (private mode) — fall back to default
  }
  return 'sr'
}

function lookup(dict, key) {
  return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dict)
}

function interpolate(text, vars) {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (_, name) => (vars[name] ?? `{${name}}`))
}

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(readInitialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // ignore
    }
  }, [lang])

  const value = useMemo(() => {
    const dict = DICTIONARIES[lang]
    const plural = new Intl.PluralRules(lang === 'sr' ? 'sr-Latn' : 'en')

    // t('home.heroTitle') or t('footer.serviceItems') — strings get {vars} filled in,
    // other values (arrays, objects) are returned as they are.
    const t = (key, vars) => {
      let entry = lookup(dict, key)
      if (entry === undefined) entry = lookup(DICTIONARIES.sr, key)
      if (entry === undefined) return key
      if (typeof entry === 'string') return interpolate(entry, vars)
      if (entry && typeof entry === 'object' && !Array.isArray(entry) && vars?.count !== undefined) {
        const form = entry[plural.select(vars.count)] ?? entry.other
        return interpolate(form, vars)
      }
      return entry
    }

    // pick(product, 'name') -> product.name_sr or product.name_en
    const pick = (obj, field) => obj?.[`${field}_${lang}`] ?? obj?.[`${field}_sr`] ?? ''

    return { lang, setLang, t, pick }
  }, [lang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}
