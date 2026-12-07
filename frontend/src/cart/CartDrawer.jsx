import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { useCart } from './CartContext.jsx'
import { CartLine, FreeShippingNote } from './CartParts.jsx'
import { formatPrice } from '../utils/format.js'
import { CloseIcon } from '../components/Icons.jsx'

// Side panel that slides in from the right after "Add to bag" or a click on the bag icon.
export default function CartDrawer() {
  const { t } = useI18n()
  const cart = useCart()
  const { drawerOpen: open, closeDrawer } = cart
  const { pathname } = useLocation()

  useEffect(() => {
    closeDrawer()
  }, [pathname, closeDrawer])

  useEffect(() => {
    if (!open) return undefined
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') closeDrawer()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, closeDrawer])

  return (
    <>
      <div className={`cart-backdrop${open ? ' is-open' : ''}`} onClick={closeDrawer} aria-hidden="true" />
      <aside
        className={`cart-drawer${open ? ' is-open' : ''}`}
        aria-hidden={!open}
        aria-label={t('cart.title')}
        role="dialog"
        aria-modal="true"
      >
        <div className="cart-drawer__head">
          <p className="cart-drawer__title">
            {t('cart.title')}
            {cart.count > 0 && <span> · {t('cart.items', { count: cart.count })}</span>}
          </p>
          <button type="button" className="icon-btn" onClick={closeDrawer} aria-label={t('nav.close')}>
            <CloseIcon />
          </button>
        </div>

        {cart.lines.length === 0 ? (
          <div className="cart-drawer__empty">
            <p className="cart-empty__title">{t('cart.empty')}</p>
            <p>{t('cart.emptyText')}</p>
            <Link to="/shop" className="btn btn-dark" onClick={closeDrawer}>
              {t('cart.continue')}
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-drawer__ship">
              <FreeShippingNote />
            </div>
            <ul className="cart-drawer__lines">
              {cart.lines.map((line) => (
                <CartLine key={line.key} line={line} onNavigate={closeDrawer} />
              ))}
            </ul>
            <div className="cart-drawer__foot">
              <p className="cart-drawer__subtotal">
                <span>{t('cart.subtotal')}</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </p>
              <Link to="/checkout" className="btn btn-dark" onClick={closeDrawer}>
                {t('cart.checkout')}
              </Link>
              <Link to="/cart" className="btn btn-outline" onClick={closeDrawer}>
                {t('cart.viewCart')}
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
