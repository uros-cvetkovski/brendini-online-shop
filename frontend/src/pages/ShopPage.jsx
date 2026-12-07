import { Link, NavLink, useParams, useSearchParams } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { CATEGORIES, COLORS, PRODUCTS, getCategory, usedColorKeys } from '../data/mockData.js'
import ProductCard from '../components/ProductCard.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import './ShopPage.css'

// Catalogue with category and colour filters (?color=navy). Size and price filters
// and sorting come in Phase 2.
export default function ShopPage() {
  const { category: categorySlug } = useParams()
  const [searchParams] = useSearchParams()
  const { t, pick } = useI18n()

  const category = categorySlug ? getCategory(categorySlug) : null
  if (categorySlug && !category) return <NotFoundPage />

  const colorKey = COLORS[searchParams.get('color')] ? searchParams.get('color') : null
  const color = colorKey ? COLORS[colorKey] : null
  const onlyNew = !category && searchParams.get('filter') === 'new'

  const products = PRODUCTS.filter((p) => {
    if (category && p.categorySlug !== category.slug) return false
    if (onlyNew && !p.isNew) return false
    if (colorKey && !p.colors.some((c) => c.key === colorKey)) return false
    return true
  })

  const baseTitle = category ? pick(category, 'name') : onlyNew ? t('shop.newTitle') : t('shop.title')
  const title = color && !category && !onlyNew ? t('shop.colorTitle', { color: pick(color, 'name') }) : baseTitle

  // Keeps the current colour when switching category, and the other way round.
  const withColor = (path, key = colorKey) => (key ? `${path}?color=${key}` : path)
  const categoryPath = category ? `/shop/${category.slug}` : '/shop'

  return (
    <div className="shop">
      <div className="container">
        <header className="shop__head">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">{t('nav.home')}</Link>
            <span aria-hidden="true">/</span>
            {category || color ? <Link to="/shop">{t('shop.title')}</Link> : <span>{t('shop.title')}</span>}
          </nav>
          <h1 className="shop__title">{title}</h1>
          <p className="shop__count">
            {t('shop.count', { count: products.length })}
            {color && category && ` · ${pick(color, 'name')}`}
          </p>
        </header>

        <ul className="shop__chips">
          <li>
            <NavLink
              to={withColor('/shop')}
              end
              className={({ isActive }) => `chip${isActive && !onlyNew ? ' is-active' : ''}`}
            >
              {t('shop.all')}
            </NavLink>
          </li>
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <NavLink to={withColor(`/shop/${c.slug}`)} className={({ isActive }) => `chip${isActive ? ' is-active' : ''}`}>
                {pick(c, 'name')}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="shop__colors">
          <span className="shop__colors-label">{t('product.color')}</span>
          <ul className="swatches swatches--filter">
            {usedColorKeys().map((key) => (
              <li key={key}>
                <Link
                  to={withColor(categoryPath, key === colorKey ? null : key)}
                  className={`swatch${key === colorKey ? ' is-active' : ''}`}
                  style={{ '--swatch': COLORS[key].hex }}
                  aria-label={pick(COLORS[key], 'name')}
                  aria-current={key === colorKey ? 'true' : undefined}
                  title={pick(COLORS[key], 'name')}
                />
              </li>
            ))}
          </ul>
          {color && (
            <Link to={categoryPath} className="shop__clear">
              {t('shop.clearColor')} ×
            </Link>
          )}
        </div>

        {products.length > 0 ? (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={`${product.id}-${colorKey ?? ''}`} product={product} colorKey={colorKey} />
            ))}
          </div>
        ) : (
          <p className="shop__empty">{t('shop.empty')}</p>
        )}
      </div>
    </div>
  )
}
