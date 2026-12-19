import { useMemo } from 'react'
import { useI18n } from '../i18n/I18nContext.jsx'
import { ADMIN_TEXTS } from './texts.js'

// Admin texts in the language chosen with the shop's SR / EN switch.
//   a('products.title'), a('orders.count', { count: 3 })
//   status('shipped'), fieldError('slug'), errorMessage(apiError), formatDate(isoString)
//   pick(product, 'name') -> name_sr or name_en (from the shop's i18n)
export function useAdminText() {
  const { lang, pick } = useI18n()

  return useMemo(() => {
    const dict = ADMIN_TEXTS[lang] ?? ADMIN_TEXTS.sr

    const a = (key, vars) => {
      const text = key.split('.').reduce((node, part) => node?.[part], dict) ?? key
      if (!vars) return text
      return text.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`))
    }

    const fieldError = (code) => dict.fieldErrors[code] ?? dict.fieldErrors.invalid

    // Turns an ApiError into one readable sentence.
    const errorMessage = (error) => {
      if (!error) return ''
      if (error.status === 0) return dict.errors.network
      if (error.status === 401) {
        return error.data?.error === 'loginRequired' ? dict.errors.loginRequired : dict.errors.invalidLogin
      }
      if (error.status === 403) return dict.errors.forbidden
      if (error.status === 503) return dict.errors.disabled
      if (error.status === 404) return dict.errors.notFound
      if (error.status === 400 && error.data?.fields) {
        return Object.values(error.data.fields).map(fieldError).join(' ')
      }
      return dict.errors.server
    }

    const dateFormat = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'sr-Latn-RS', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

    return {
      a,
      lang,
      pick,
      fieldError,
      errorMessage,
      status: (code) => dict.status[code] ?? code,
      formatDate: (value) => dateFormat.format(new Date(value)),
    }
  }, [lang, pick])
}

// "Oxford Shirt" -> "oxford-shirt"
export function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'dj')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}
