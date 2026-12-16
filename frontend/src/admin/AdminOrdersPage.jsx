import { Fragment, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { admin } from '../api/admin.js'
import { getOrder } from '../api/orders.js'
import { formatPrice } from '../utils/format.js'
import { STATUS_LABELS, errorMessage } from './labels.js'

const dateFormat = new Intl.DateTimeFormat('sr-Latn-RS', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

// /admin/orders — orders from the shop, newest first; the status is changed here.
export default function AdminOrdersPage() {
  const { meta } = useOutletContext()
  const [status, setStatus] = useState('')
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [openId, setOpenId] = useState(null)

  useEffect(() => {
    let active = true
    admin
      .orders(status)
      .then((list) => {
        if (!active) return
        setOrders(list)
        setError(null)
      })
      .catch((e) => active && setError(e))
    return () => {
      active = false
    }
  }, [status])

  async function changeStatus(order, next) {
    if (next === order.status) return
    if (next === 'cancelled') {
      const ok = window.confirm(
        `Otkazati porudžbinu ${order.number}? Komadi se vraćaju na lager, a otkazana porudžbina ne može da se vrati.`,
      )
      if (!ok) return
    }
    setBusyId(order.id)
    setError(null)
    try {
      await admin.setOrderStatus(order.id, next)
      setOrders((list) =>
        list
          .map((o) => (o.id === order.id ? { ...o, status: next } : o))
          .filter((o) => !status || o.status === status),
      )
    } catch (e) {
      setError(e)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page__head">
        <h1>Porudžbine</h1>
      </div>

      <div className="admin-toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Svi statusi</option>
          {meta.statuses.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
        {orders && <span className="admin-muted">{orders.length} porudžbina</span>}
      </div>

      {error && <p className="admin-error">{errorMessage(error)}</p>}
      {!orders && !error && <p className="admin-empty">Učitavanje…</p>}

      {orders && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Broj</th>
                <th>Datum</th>
                <th>Kupac</th>
                <th className="num">Komada</th>
                <th className="num">Ukupno</th>
                <th>Status</th>
                <th aria-label="Detalji" />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <Fragment key={o.id}>
                  <tr className={o.status === 'cancelled' ? 'is-muted' : ''}>
                    <td className="admin-strong">{o.number}</td>
                    <td>{dateFormat.format(new Date(o.createdAt))}</td>
                    <td>
                      {o.customer}
                      <div className="admin-muted">{o.city}</div>
                    </td>
                    <td className="num">{o.pieces}</td>
                    <td className="num">{formatPrice(o.total)}</td>
                    <td>
                      <select
                        className={`admin-status admin-status--${o.status}`}
                        value={o.status}
                        disabled={busyId === o.id || o.status === 'cancelled'}
                        onChange={(e) => changeStatus(o, e.target.value)}
                      >
                        {meta.statuses.map((s) => (
                          <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                        ))}
                      </select>
                    </td>
                    <td className="end">
                      <button
                        type="button"
                        className="admin-btn admin-btn--small"
                        onClick={() => setOpenId(openId === o.id ? null : o.id)}
                      >
                        {openId === o.id ? 'Zatvori' : 'Detalji'}
                      </button>
                    </td>
                  </tr>
                  {openId === o.id && (
                    <tr className="admin-detail-row">
                      <td colSpan="7">
                        <OrderDetails publicId={o.publicId} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {!orders.length && (
                <tr>
                  <td colSpan="7" className="admin-empty">Nema porudžbina.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// Details come from the same endpoint the customer's confirmation page uses.
function OrderDetails({ publicId }) {
  const [order, setOrder] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    getOrder(publicId)
      .then((o) => active && setOrder(o))
      .catch((e) => active && setError(e))
    return () => {
      active = false
    }
  }, [publicId])

  if (error) return <p className="admin-error">{errorMessage(error)}</p>
  if (!order) return <p className="admin-muted">Učitavanje…</p>

  const c = order.customer
  return (
    <div className="admin-order">
      <ul className="admin-order__items">
        {order.items.map((item) => (
          <li key={`${item.slug}|${item.colorKey}|${item.size}`}>
            <div className="admin-thumb">
              {item.image && <img src={item.image} alt="" onError={(e) => e.currentTarget.remove()} />}
            </div>
            <span>
              {item.name_sr} · {item.color_sr} · {item.size}
            </span>
            <span className="num">
              {item.qty} × {formatPrice(item.unitPrice)}
            </span>
          </li>
        ))}
      </ul>
      <div className="admin-order__info">
        <p>
          <strong>{c.fullName}</strong>
          <br />
          {c.address}, {c.postalCode} {c.city}
          <br />
          {c.phone} · <a href={`mailto:${c.email}`}>{c.email}</a>
        </p>
        {c.note && <p className="admin-muted">Napomena: {c.note}</p>}
        <p className="admin-muted">
          Međuzbir {formatPrice(order.subtotal)} · dostava {formatPrice(order.shipping)} · plaćanje pouzećem
        </p>
        <a href={`/order/${order.id}`} target="_blank" rel="noreferrer">Strana potvrde kupca ↗</a>
      </div>
    </div>
  )
}
