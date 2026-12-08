import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { useCart } from '../cart/CartContext.jsx'
import { useCatalog } from '../catalog/CatalogContext.jsx'
import { SHOP } from '../config/brand.js'
import { formatPrice } from '../utils/format.js'
import ProductImage from '../components/ProductImage.jsx'
import ProductCard from '../components/ProductCard.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import './ProductPage.css'

const LOW_STOCK = 2

export default function ProductPage() {
  const { slug } = useParams()
  const { getProduct } = useCatalog()
  const product = getProduct(slug)
  if (!product) return <NotFoundPage />
  // key resets size selection etc. when navigating to another product
  return <ProductDetails key={product.slug} product={product} />
}

function ProductDetails({ product }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const { t, pick } = useI18n()
  const cart = useCart()
  const { products, garmentFor, getCategory } = useCatalog()
  const [size, setSize] = useState(null)
  const [message, setMessage] = useState(null) // { type: 'error' | 'info', text }

  const category = getCategory(product.categorySlug)
  const color = product.colors.find((c) => c.key === searchParams.get('color')) ?? product.colors[0]
  const variant = color.variants.find((v) => v.size === size) ?? null
  const name = pick(product, 'name')
  const sizeHint = t(`product.sizeHint.${product.sizeType}`)
  const vars = { amount: formatPrice(SHOP.freeShippingFromRsd), days: SHOP.returnDays }

  const related = products.filter(
    (p) => p.slug !== product.slug && getCategory(p.categorySlug)?.group === category?.group,
  ).slice(0, 4)

  const selectColor = (key) => {
    setSearchParams({ color: key }, { replace: true })
    setMessage(null)
    // keep the chosen size only if it is in stock in the new colour
    const next = product.colors.find((c) => c.key === key)
    if (!next.variants.some((v) => v.size === size && v.stock > 0)) setSize(null)
  }

  const selectSize = (value) => {
    setSize(value)
    setMessage(null)
  }

  const addToCart = () => {
    if (!variant) {
      setMessage({ type: 'error', text: t('product.chooseSize') })
      return
    }
    const added = cart.addItem({ slug: product.slug, colorKey: color.key, size: variant.size })
    if (added > 0) {
      setMessage(null)
      cart.openDrawer()
    } else {
      setMessage({ type: 'error', text: t('product.maxInCart') })
    }
  }

  return (
    <div className="pdp">
      <div className="container pdp__inner">
        <div className="pdp__media">
          <ProductImage
            src={color.images[0]}
            garment={garmentFor(product)}
            color={color.hex}
            alt={`${name} — ${pick(color, 'name')}`}
            eager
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

          <div className="pdp__block">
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

          <div className="pdp__block">
            <p className="pdp__label">
              {t('product.size')}
              {sizeHint && <span> · {sizeHint}</span>}
            </p>
            <ul className="size-grid" role="radiogroup" aria-label={t('product.size')}>
              {color.variants.map((v) => {
                const soldOut = v.stock === 0
                return (
                  <li key={v.size}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={v.size === size}
                      className={`size-btn${v.size === size ? ' is-active' : ''}${soldOut ? ' is-soldout' : ''}`}
                      disabled={soldOut}
                      onClick={() => selectSize(v.size)}
                      title={soldOut ? t('product.soldOut') : undefined}
                    >
                      {v.size}
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="pdp__stock" aria-live="polite">
              {variant &&
                (variant.stock <= LOW_STOCK
                  ? t('product.lowStock', { count: variant.stock })
                  : t('product.inStock'))}
            </p>
          </div>

          <button type="button" className="btn btn-dark pdp__add" onClick={addToCart}>
            {t('product.addToCart')} · {formatPrice(product.price_rsd)}
          </button>
          {message && (
            <p className={`pdp__message pdp__message--${message.type}`} role="alert">
              {message.text}
            </p>
          )}

          <ul className="pdp__perks">
            {t('product.info').map((line) => (
              <li key={line}>{line.replace(/\{(\w+)\}/g, (_, k) => vars[k])}</li>
            ))}
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="container pdp__related">
          <h2 className="section-title">{t('product.related')}</h2>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
