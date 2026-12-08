import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { useCart } from '../cart/CartContext.jsx'
import { useCatalog } from '../catalog/CatalogContext.jsx'
import { CartLine, CartTotals } from '../cart/CartParts.jsx'
import { createOrder } from '../api/orders.js'
import { formatPrice } from '../utils/format.js'
import './CheckoutPage.css'

const EMPTY_FORM = { fullName: '', email: '', phone: '', address: '', city: '', postalCode: '', note: '' }
const REQUIRED = ['fullName', 'email', 'phone', 'address', 'city', 'postalCode']

function validate(form) {
  const errors = {}
  for (const field of REQUIRED) {
    if (!form[field].trim()) errors[field] = 'required'
  }
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'email'
  if (!errors.phone && (!/^[+\d\s()/-]+$/.test(form.phone) || form.phone.replace(/\D/g, '').length < 8)) {
    errors.phone = 'phone'
  }
  if (!errors.postalCode && !/^\d{5}$/.test(form.postalCode.trim())) errors.postalCode = 'postalCode'
  return errors
}

export default function CheckoutPage() {
  const { t } = useI18n()
  const cart = useCart()
  const catalog = useCatalog()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [placing, setPlacing] = useState(false)
  const [placed, setPlaced] = useState(false)

  // Nothing to buy → back to the bag (but not right after the order was placed).
  if (cart.lines.length === 0 && !placed) return <Navigate to="/cart" replace />

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    if (errors[field]) setErrors((errs) => ({ ...errs, [field]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) {
      document.getElementById(`checkout-${Object.keys(found)[0]}`)?.focus()
      return
    }
    // Quick stock check in the browser; the server checks again (and lowers the stock) when saving.
    if (cart.lines.some((l) => l.qty > l.variant.stock)) {
      setFormError(t('checkout.errors.stock'))
      return
    }

    setPlacing(true)
    try {
      const customer = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]))
      // Prices are not sent: the server reads them from the database.
      const order = await createOrder({
        customer,
        paymentMethod: 'cod',
        items: cart.lines.map((l) => ({ slug: l.slug, colorKey: l.colorKey, size: l.size, qty: l.qty })),
      })
      setPlaced(true)
      cart.clear()
      navigate(`/order/${order.id}`, { replace: true })
      catalog.reload() // stock changed
    } catch (error) {
      setPlacing(false)
      if (error.status === 409) {
        // someone bought the last pieces meanwhile — refresh stock so the bag shows the limits
        setFormError(t('checkout.errors.stock'))
        catalog.reload()
      } else if (error.status === 400 && error.data.fields) {
        const known = Object.keys(EMPTY_FORM)
        const fieldErrors = Object.fromEntries(
          Object.entries(error.data.fields).filter(([k]) => known.includes(k)),
        )
        setErrors(fieldErrors)
        setFormError(t('checkout.errors.generic'))
      } else if (error.status === 0) {
        setFormError(t('checkout.errors.network'))
      } else {
        setFormError(t('checkout.errors.generic'))
      }
    }
  }

  const field = (name, props = {}) => (
    <div className={`field${props.wide ? ' field--wide' : ''}`}>
      <label htmlFor={`checkout-${name}`}>{t(`checkout.fields.${name}`)}</label>
      <input
        id={`checkout-${name}`}
        name={name}
        value={form[name]}
        onChange={update(name)}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `checkout-${name}-error` : undefined}
        type={props.type ?? 'text'}
        autoComplete={props.autoComplete}
        inputMode={props.inputMode}
      />
      {errors[name] && (
        <p className="field__error" id={`checkout-${name}-error`}>
          {t(`checkout.errors.${errors[name]}`)}
        </p>
      )}
    </div>
  )

  return (
    <section className="checkout">
      <div className="container">
        <h1 className="checkout__title">{t('checkout.title')}</h1>

        <div className="checkout__layout">
          <form className="checkout__form" onSubmit={submit} noValidate>
            <fieldset>
              <legend>{t('checkout.contact')}</legend>
              <div className="field-grid">
                {field('fullName', { wide: true, autoComplete: 'name' })}
                {field('email', { type: 'email', autoComplete: 'email' })}
                {field('phone', { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
              </div>
            </fieldset>

            <fieldset>
              <legend>{t('checkout.delivery')}</legend>
              <div className="field-grid">
                {field('address', { wide: true, autoComplete: 'street-address' })}
                {field('city', { autoComplete: 'address-level2' })}
                {field('postalCode', { autoComplete: 'postal-code', inputMode: 'numeric' })}
                <div className="field field--wide">
                  <label htmlFor="checkout-note">{t('checkout.fields.note')}</label>
                  <textarea id="checkout-note" rows={3} value={form.note} onChange={update('note')} />
                </div>
              </div>
            </fieldset>

            <fieldset>
              <legend>{t('checkout.payment')}</legend>
              <label className="pay-option">
                <input type="radio" name="payment" value="cod" checked readOnly />
                <span>
                  <strong>{t('checkout.cod')}</strong>
                  <small>{t('checkout.codText')}</small>
                </span>
              </label>
            </fieldset>

            {formError && (
              <p className="checkout__error" role="alert">
                {formError}
              </p>
            )}

            <button type="submit" className="btn btn-dark checkout__submit" disabled={placing}>
              {placing ? t('checkout.placing') : t('checkout.placeOrder', { total: formatPrice(cart.total) })}
            </button>
            <p className="checkout__terms">{t('checkout.terms')}</p>
            <Link to="/cart" className="link-underline checkout__back">
              {t('checkout.backToCart')}
            </Link>
          </form>

          <aside className="checkout__summary">
            <p className="checkout__summary-title">{t('checkout.summary')}</p>
            <ul>
              {cart.lines.map((line) => (
                <CartLine key={line.key} line={line} editable={false} />
              ))}
            </ul>
            <CartTotals />
          </aside>
        </div>
      </div>
    </section>
  )
}
