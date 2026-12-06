import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { garmentFor, getCategory, getProduct } from '../data/mockData.js'
import { formatPrice } from '../utils/format.js'
import GarmentIllustration from '../components/GarmentIllustration.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import './ProductPage.css'

// Phase 1 version: product info and colour switch. Sizes and add-to-bag come in Phase 2.
export default function ProductPage() {
  const { slug } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { t, pick } = useI18n()

  const product = getProduct(slug)
  if (!product) return <NotFoundPage />

  const category = getCategory(product.categorySlug)
  const color = product.colors.find((c) => c.key === searchParams.get('color')) ?? product.colors[0]
  const name = pick(product, 'name')

  const selectColor = (key) => setSearchParams({ color: key }, { replace: true })

  return (
    <div className="pdp">
      <div className="container pdp__inner">
        <div className="pdp__media">
          <GarmentIllustration
            className="pdp__art"
            garment={garmentFor(product)}
            color={color.hex}
            title={`${name} — ${pick(color, 'name')}`}
          />
        </div>

        <div className="pdp__info">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/shop">{t('shop.title')}</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/shop/${category.slug}`}>{pick(category, 'name')}</Link>
          </nav>

          {product.isNew && <p className="eyebrow pdp__new">{t('product.new')}</p>}
          <h1 className="pdp__title">{name}</h1>
          <p className="pdp__price">{formatPrice(product.price_rsd)}</p>
          <p className="pdp__desc">{pick(product, 'description')}</p>

          <div className="pdp__colors">
            <p className="pdp__label">
              {t('product.color')}: <span>{pick(color, 'name')}</span>
            </p>
            <ul className="swatches swatches--lg">
              {product.colors.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className={`swatch${c.key === color.key ? ' is-active' : ''}`}
                    style={{ '--swatch': c.hex }}
                    onClick={() => selectColor(c.key)}
                    aria-label={pick(c, 'name')}
                    aria-pressed={c.key === color.key}
                    title={pick(c, 'name')}
                  />
                </li>
              ))}
            </ul>
          </div>

          <p className="pdp__soon">{t('product.comingSoon')}</p>
          <Link to="/shop" className="link-underline">{t('product.back')}</Link>
        </div>
      </div>
    </div>
  )
}
