import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { useCatalog } from '../catalog/CatalogContext.jsx'
import { formatPrice } from '../utils/format.js'
import ProductImage from './ProductImage.jsx'
import './ProductCard.css'

const MAX_SWATCHES = 5

// colorKey: colour to show first (e.g. when the shop is filtered by colour).
export default function ProductCard({ product, colorKey }) {
  const { t, pick } = useI18n()
  const { garmentFor } = useCatalog()
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, product.colors.findIndex((c) => c.key === colorKey)),
  )
  const active = product.colors[activeIndex]
  const name = pick(product, 'name')
  const extra = product.colors.length - MAX_SWATCHES

  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}?color=${active.key}`} className="product-card__media">
        {product.isNew && <span className="product-card__badge">{t('product.new')}</span>}
        <ProductImage
          className="product-card__art"
          src={active.images[0]}
          garment={garmentFor(product)}
          color={active.hex}
          alt={`${name} — ${pick(active, 'name')}`}
        />
      </Link>

      <div className="product-card__info">
        <Link to={`/product/${product.slug}?color=${active.key}`} className="product-card__name">
          {name}
        </Link>
        <p className="product-card__price">{formatPrice(product.price_rsd)}</p>
        <div className="product-card__colors">
          <ul className="swatches" aria-label={t('product.color')}>
            {product.colors.slice(0, MAX_SWATCHES).map((color, index) => (
              <li key={color.id}>
                <button
                  type="button"
                  className={`swatch${index === activeIndex ? ' is-active' : ''}`}
                  style={{ '--swatch': color.hex }}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                  aria-label={pick(color, 'name')}
                  aria-pressed={index === activeIndex}
                  title={pick(color, 'name')}
                />
              </li>
            ))}
          </ul>
          {extra > 0 && <span className="product-card__more">+{extra}</span>}
          <span className="product-card__count">
            {t('product.colors', { count: product.colors.length })}
          </span>
        </div>
      </div>
    </article>
  )
}
