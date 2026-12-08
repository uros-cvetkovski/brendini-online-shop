import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n/I18nContext.jsx'
import { BRAND, SHOP } from '../../config/brand.js'
import { useCatalog } from '../../catalog/CatalogContext.jsx'
import { formatPrice } from '../../utils/format.js'
import LanguageToggle from './LanguageToggle.jsx'
import './Footer.css'

export default function Footer() {
  const { t, pick } = useI18n()
  const { categories } = useCatalog()
  const serviceVars = { amount: formatPrice(SHOP.freeShippingFromRsd), days: SHOP.returnDays }

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">{BRAND.name}</Link>
          <p>{t('footer.aboutText')}</p>
          <p className="footer-city">{pick(BRAND, 'city')}</p>
        </div>

        <div>
          <p className="footer-title">{t('footer.shop')}</p>
          <ul className="footer-list footer-list--cols">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link to={`/shop/${category.slug}`}>{pick(category, 'name')}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="footer-title">{t('footer.service')}</p>
          <ul className="footer-list">
            {t('footer.serviceItems').map((item) => (
              <li key={item}>{item.replace(/\{(\w+)\}/g, (_, k) => serviceVars[k])}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>
          © {BRAND.founded} {BRAND.name}. {t('footer.rights')}
        </span>
        <LanguageToggle className="footer-lang" />
      </div>
    </footer>
  )
}
