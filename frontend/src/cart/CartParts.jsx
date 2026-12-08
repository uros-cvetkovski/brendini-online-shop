import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { useCart } from './CartContext.jsx'
import { useCatalog } from '../catalog/CatalogContext.jsx'
import { SHOP } from '../config/brand.js'
import { formatPrice } from '../utils/format.js'
import ProductImage from '../components/ProductImage.jsx'
import { CloseIcon } from '../components/Icons.jsx'
import './Cart.css'

// Shared pieces of the cart UI, used by the side drawer, the cart page and the checkout.

export function QtyStepper({ value, max, onChange }) {
  const { t } = useI18n()
  return (
    <div className="qty" role="group" aria-label={t('cart.quantity')}>
      <button
        type="button"
        className="qty__btn"
        onClick={() => onChange(value - 1)}
        aria-label={t('cart.decrease')}
      >
        −
      </button>
      <span className="qty__value" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="qty__btn"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={t('cart.increase')}
      >
        +
      </button>
    </div>
  )
}

// One cart line. `editable` = false shows a read-only version (checkout summary).
export function CartLine({ line, editable = true, onNavigate }) {
  const { t, pick } = useI18n()
  const cart = useCart()
  const { garmentFor } = useCatalog()
  const { product, color } = line
  const href = `/product/${product.slug}?color=${color.key}`
  const name = pick(product, 'name')

  return (
    <li className={`cart-line${editable ? '' : ' cart-line--compact'}`}>
      <Link to={href} className="cart-line__media" onClick={onNavigate} tabIndex={-1} aria-hidden="true">
        <ProductImage src={color.images[0]} garment={garmentFor(product)} color={color.hex} alt="" />
        {!editable && <span className="cart-line__badge">{line.qty}</span>}
      </Link>

      <div className="cart-line__info">
        <div className="cart-line__top">
          <Link to={href} className="cart-line__name" onClick={onNavigate}>
            {name}
          </Link>
          <span className="cart-line__price">{formatPrice(line.lineTotal)}</span>
        </div>
        <p className="cart-line__meta">
          {pick(color, 'name')} · {line.size}
          {line.qty > 1 && <> · {formatPrice(line.unitPrice)}</>}
        </p>

        {editable && (
          <div className="cart-line__actions">
            <QtyStepper value={line.qty} max={line.maxQty} onChange={(q) => cart.setQty(line.key, q)} />
            <button
              type="button"
              className="cart-line__remove"
              onClick={() => cart.removeItem(line.key)}
              aria-label={`${t('cart.remove')}: ${name}`}
            >
              <CloseIcon />
              <span>{t('cart.remove')}</span>
            </button>
          </div>
        )}
      </div>
    </li>
  )
}

export function FreeShippingNote() {
  const { t } = useI18n()
  const { subtotal } = useCart()
  const left = SHOP.freeShippingFromRsd - subtotal
  const progress = Math.min(1, subtotal / SHOP.freeShippingFromRsd)
  return (
    <div className="free-ship">
      <p>
        {left > 0
          ? t('cart.freeShippingLeft', { amount: formatPrice(left) })
          : t('cart.freeShippingReached')}
      </p>
      <div className="free-ship__bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  )
}

export function CartTotals() {
  const { t } = useI18n()
  const { subtotal, shipping, total } = useCart()
  return (
    <dl className="totals">
      <div>
        <dt>{t('cart.subtotal')}</dt>
        <dd>{formatPrice(subtotal)}</dd>
      </div>
      <div>
        <dt>{t('cart.shipping')}</dt>
        <dd>{shipping === 0 ? t('cart.free') : formatPrice(shipping)}</dd>
      </div>
      <div className="totals__total">
        <dt>{t('cart.total')}</dt>
        <dd>{formatPrice(total)}</dd>
      </div>
    </dl>
  )
}
