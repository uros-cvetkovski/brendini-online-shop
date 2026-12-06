import { Link, NavLink, useParams, useSearchParams } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { CATEGORIES, PRODUCTS, getCategory } from '../data/mockData.js'
import ProductCard from '../components/ProductCard.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import './ShopPage.css'

// Basic catalogue for Phase 1. Filters (colour, size, price) and sorting come in Phase 2.
export default function ShopPage() {
  const { category: categorySlug } = useParams()
  const [searchParams] = useSearchParams()
  const { t, pick } = useI18n()

  const category = categorySlug ? getCategory(categorySlug) : null
  if (categorySlug && !category) return <NotFoundPage />

  const onlyNew = !category && searchParams.get('filter') === 'new'
  const products = PRODUCTS.filter((p) => {
    if (category) return p.categorySlug === category.slug
    if (onlyNew) return p.isNew
    return true
  })

  const title = category ? pick(category, 'name') : onlyNew ? t('shop.newTitle') : t('shop.title')

  return (
    <div className="shop">
      <div className="container">
        <header className="shop__head">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">{t('nav.home')}</Link>
            <span aria-hidden="true">/</span>
            {category ? <Link to="/shop">{t('shop.title')}</Link> : <span>{t('shop.title')}</span>}
          </nav>
          <h1 className="shop__title">{title}</h1>
          <p className="shop__count">{t('shop.count', { count: products.length })}</p>
        </header>

        <ul className="shop__chips">
          <li>
            <NavLink to="/shop" end className={({ isActive }) => `chip${isActive && !onlyNew ? ' is-active' : ''}`}>
              {t('shop.all')}
            </NavLink>
          </li>
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <NavLink to={`/shop/${c.slug}`} className={({ isActive }) => `chip${isActive ? ' is-active' : ''}`}>
                {pick(c, 'name')}
              </NavLink>
            </li>
          ))}
        </ul>

        <p className="shop__note">{t('shop.filtersSoon')}</p>

        {products.length > 0 ? (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="shop__empty">{t('shop.empty')}</p>
        )}
      </div>
    </div>
  )
}
