import { Link, NavLink, useParams, useSearchParams } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { useCatalog } from '../catalog/CatalogContext.jsx'
import { SIZE_ORDER } from '../data/siteContent.js'
import ProductCard from '../components/ProductCard.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import './ShopPage.css'

// Price buckets (RSD) for the price filter.
const PRICE_BUCKETS = {
  'under-5000': (p) => p < 5000,
  '5000-8000': (p) => p >= 5000 && p <= 8000,
  'over-8000': (p) => p > 8000,
}

const SORTS = {
  featured: (a, b) => Number(b.featured) - Number(a.featured),
  new: (a, b) => Number(b.isNew) - Number(a.isNew),
  'price-asc': (a, b) => a.price_rsd - b.price_rsd,
  'price-desc': (a, b) => b.price_rsd - a.price_rsd,
}

// Filters live in the URL so a filtered page can be shared or bookmarked:
// /shop/:category?color=navy&size=M&price=5000-8000&sort=price-asc  (and ?filter=new)
const FILTER_PARAMS = ['color', 'size', 'price', 'sort']

// Sizes of a product that are in stock (only in the chosen colour, when one is chosen).
function sizesInStock(product, colorKey) {
  const colors = colorKey ? product.colors.filter((c) => c.key === colorKey) : product.colors
  return new Set(colors.flatMap((c) => c.variants.filter((v) => v.stock > 0).map((v) => v.size)))
}

export default function ShopPage() {
  const { category: categorySlug } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { t, pick } = useI18n()
  const { categories, colors, products, getCategory, usedColorKeys } = useCatalog()

  const category = categorySlug ? getCategory(categorySlug) : null
  if (categorySlug && !category) return <NotFoundPage />

  const colorKey = colors[searchParams.get('color')] ? searchParams.get('color') : null
  const color = colorKey ? colors[colorKey] : null
  const onlyNew = !category && searchParams.get('filter') === 'new'
  const price = PRICE_BUCKETS[searchParams.get('price')] ? searchParams.get('price') : null
  const sort = SORTS[searchParams.get('sort')] ? searchParams.get('sort') : 'featured'

  // Products of the current category / "new" / colour — the base for the size list.
  const base = products.filter((p) => {
    if (category && p.categorySlug !== category.slug) return false
    if (onlyNew && !p.isNew) return false
    if (colorKey && !p.colors.some((c) => c.key === colorKey)) return false
    return true
  })

  const availableSizes = new Set(base.flatMap((p) => [...sizesInStock(p, colorKey)]))
  const sizeOptions = SIZE_ORDER.filter((s) => availableSizes.has(s))
  const size = sizeOptions.includes(searchParams.get('size')) ? searchParams.get('size') : null

  const shown = base
    .filter((p) => !size || sizesInStock(p, colorKey).has(size))
    .filter((p) => !price || PRICE_BUCKETS[price](p.price_rsd))
    .sort(SORTS[sort]) // Array.prototype.sort is stable, so ties keep catalogue order

  const baseTitle = category ? pick(category, 'name') : onlyNew ? t('shop.newTitle') : t('shop.title')
  const title = color && !category && !onlyNew ? t('shop.colorTitle', { color: pick(color, 'name') }) : baseTitle

  // Builds a link that keeps the current filters (colour, size, price, sort) with some changes.
  const withFilters = (path, changes = {}) => {
    const params = new URLSearchParams()
    for (const name of FILTER_PARAMS) {
      const value = name in changes ? changes[name] : searchParams.get(name)
      if (value) params.set(name, value)
    }
    const query = params.toString()
    return query ? `${path}?${query}` : path
  }
  const categoryPath = category ? `/shop/${category.slug}` : '/shop'
  const currentPath = onlyNew ? '/shop?filter=new' : categoryPath

  const setFilter = (name, value) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(name, value)
        else next.delete(name)
        return next
      },
      { replace: true },
    )
  }

  const hasFilters = Boolean(colorKey || size || price || sort !== 'featured')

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
            {t('shop.count', { count: shown.length })}
            {color && category && ` · ${pick(color, 'name')}`}
          </p>
        </header>

        <ul className="shop__chips">
          <li>
            <NavLink
              to={withFilters('/shop')}
              end
              className={({ isActive }) => `chip${isActive && !onlyNew ? ' is-active' : ''}`}
            >
              {t('shop.all')}
            </NavLink>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <NavLink
                to={withFilters(`/shop/${c.slug}`)}
                className={({ isActive }) => `chip${isActive ? ' is-active' : ''}`}
              >
                {pick(c, 'name')}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="shop__filters">
          <div className="shop__colors">
            <span className="shop__filter-label">{t('shop.filters.color')}</span>
            <ul className="swatches swatches--filter">
              {usedColorKeys.map((key) => (
                <li key={key}>
                  <button
                    type="button"
                    className={`swatch${key === colorKey ? ' is-active' : ''}`}
                    style={{ '--swatch': colors[key].hex }}
                    onClick={() => setFilter('color', key === colorKey ? null : key)}
                    aria-label={pick(colors[key], 'name')}
                    aria-pressed={key === colorKey}
                    title={pick(colors[key], 'name')}
                  />
                </li>
              ))}
            </ul>
          </div>

          <div className="shop__selects">
            <label className="select">
              <span>{t('shop.filters.size')}</span>
              <select value={size ?? ''} onChange={(e) => setFilter('size', e.target.value)}>
                <option value="">{t('shop.all')}</option>
                {sizeOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="select">
              <span>{t('shop.filters.price')}</span>
              <select value={price ?? ''} onChange={(e) => setFilter('price', e.target.value)}>
                <option value="">{t('shop.all')}</option>
                {Object.keys(PRICE_BUCKETS).map((key) => (
                  <option key={key} value={key}>
                    {t(`shop.priceBuckets.${key}`)}
                  </option>
                ))}
              </select>
            </label>

            <label className="select">
              <span>{t('shop.filters.sort')}</span>
              <select
                value={sort}
                onChange={(e) => setFilter('sort', e.target.value === 'featured' ? null : e.target.value)}
              >
                {Object.keys(SORTS).map((key) => (
                  <option key={key} value={key}>
                    {t(`shop.sortOptions.${key}`)}
                  </option>
                ))}
              </select>
            </label>

            {hasFilters && (
              <Link to={currentPath} className="shop__clear" replace>
                {t('shop.filters.clear')} ×
              </Link>
            )}
          </div>
        </div>

        {shown.length > 0 ? (
          <div className="product-grid">
            {shown.map((product) => (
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
