import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import './PlaceholderPage.css'

// Simple page used for sections that are built in later phases (cart, admin) and for 404.
export default function PlaceholderPage({ titleKey, textKey, eyebrow }) {
  const { t } = useI18n()
  return (
    <section className="placeholder">
      <div className="container placeholder__inner">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="placeholder__title">{t(titleKey)}</h1>
        <p className="placeholder__text">{t(textKey)}</p>
        <Link to="/" className="btn btn-outline">{t('notFound.cta')}</Link>
      </div>
    </section>
  )
}
