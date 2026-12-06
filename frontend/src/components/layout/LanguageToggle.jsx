import { LANGUAGES, useI18n } from '../../i18n/I18nContext.jsx'

export default function LanguageToggle({ className = '' }) {
  const { lang, setLang, t } = useI18n()

  return (
    <div className={`lang-toggle ${className}`} role="group" aria-label={t('nav.language')}>
      {LANGUAGES.map((code, index) => (
        <span key={code} className="lang-toggle__item">
          {index > 0 && <span className="lang-toggle__sep" aria-hidden="true">/</span>}
          <button
            type="button"
            className={code === lang ? 'is-active' : ''}
            aria-pressed={code === lang}
            onClick={() => setLang(code)}
          >
            {code.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  )
}
