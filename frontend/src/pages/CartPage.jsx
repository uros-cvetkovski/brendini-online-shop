import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { useCart } from '../cart/CartContext.jsx'
import { CartLine, CartTotals, FreeShippingNote } from '../cart/CartParts.jsx'
import './CartPage.css'

export default function CartPage() {
  const { t } = useI18n()
  const cart = useCart()

  return (
    <section className="cart-page">
      <div className="container">
        <header className="cart-page__head">
          <h1 className="cart-page__title">{t('cart.title')}</h1>
          {cart.count > 0 && <p className="eyebrow">{t('cart.items', { count: cart.count })}</p>}
        </header>

        {cart.lines.length === 0 ? (
          <div className="cart-page__empty">
            <p className="cart-empty__title">{t('cart.empty')}</p>
            <p>{t('cart.emptyText')}</p>
            <Link to="/shop" className="btn btn-dark">
              {t('cart.continue')}
            </Link>
          </div>
        ) : (
          <div className="cart-page__layout">
            <ul className="cart-page__lines">
              {cart.lines.map((line) => (
                <CartLine key={line.key} line={line} />
              ))}
            </ul>

            <aside className="cart-summary">
              <FreeShippingNote />
              <CartTotals />
              <Link to="/checkout" className="btn btn-dark">
                {t('cart.checkout')}
              </Link>
              <Link to="/shop" className="link-underline cart-summary__continue">
                {t('cart.continue')}
              </Link>
            </aside>
          </div>
        )}
      </div>
    </section>
  )
}
