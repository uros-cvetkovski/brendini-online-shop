import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { getOrder } from '../api/orders.js'
import { formatPrice } from '../utils/format.js'
import ProductImage from '../components/ProductImage.jsx'
import './CheckoutPage.css'

export default function OrderPage() {
  const { id } = useParams()
  const { t, pick, lang } = useI18n()
  const [state, setState] = useState({ id: null, order: null, failed: false })

  useEffect(() => {
    let active = true
    getOrder(id)
      .then((order) => {
        if (active) setState({ id, order, failed: false })
      })
      .catch(() => {
        if (active) setState({ id, order: null, failed: true })
      })
    return () => {
      active = false
    }
  }, [id])

  if (state.id !== id) return <section className="order" aria-busy="true" />

  const { order } = state
  if (!order) {
    return (
      <section className="order">
        <div className="container order__inner">
          <h1 className="order__title">{state.failed ? t('status.error') : t('order.notFound')}</h1>
          <Link to="/shop" className="btn btn-outline">
            {t('cart.continue')}
          </Link>
        </div>
      </section>
    )
  }

  const c = order.customer
  const date = new Date(order.createdAt).toLocaleDateString(lang === 'sr' ? 'sr-Latn-RS' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <section className="order">
      <div className="container order__inner">
        <p className="eyebrow">{t(`order.status.${order.status}`)} · {date}</p>
        <h1 className="order__title">{t('order.title')}</h1>
        <p className="order__number">
          {t('order.number')}: <strong>{order.number}</strong>
        </p>
        <p className="order__text">{t('order.text')}</p>

        <div className="order__card">
          <ul className="order__items">
            {order.items.map((item) => (
              <li key={`${item.slug}|${item.colorKey}|${item.size}`} className="order__item">
                <div className="order__thumb">
                  <ProductImage src={item.image} alt="" />
                </div>
                <div>
                  <p className="order__item-name">{pick(item, 'name')}</p>
                  <p className="order__item-meta">
                    {pick(item, 'color')} · {item.size} · {item.qty} × {formatPrice(item.unitPrice)}
                  </p>
                </div>
                <span>{formatPrice(item.unitPrice * item.qty)}</span>
              </li>
            ))}
          </ul>

          <dl className="totals">
            <div>
              <dt>{t('cart.subtotal')}</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            <div>
              <dt>{t('cart.shipping')}</dt>
              <dd>{order.shipping === 0 ? t('cart.free') : formatPrice(order.shipping)}</dd>
            </div>
            <div className="totals__total">
              <dt>{t('cart.total')}</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>

          <div className="order__address">
            <p className="eyebrow">{t('order.deliverTo')}</p>
            <p>
              {c.fullName}
              <br />
              {c.address}, {c.postalCode} {c.city}
              <br />
              {c.phone} · {c.email}
            </p>
            <p className="eyebrow order__pay">{t('checkout.cod')}</p>
          </div>
        </div>

        <Link to="/shop" className="btn btn-dark">
          {t('cart.continue')}
        </Link>
      </div>
    </section>
  )
}
