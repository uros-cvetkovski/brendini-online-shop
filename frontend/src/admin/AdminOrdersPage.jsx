import { Fragment, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { admin } from '../api/admin.js'
import { getOrder } from '../api/orders.js'
import { formatPrice } from '../utils/format.js'
import { useAdminText } from './labels.js'

// /admin/orders — orders from the shop, newest first; the status is changed here.
export default function AdminOrdersPage() {
  const { meta } = useOutletContext()
  const { a, errorMessage, formatDate, status: statusLabel } = useAdminText()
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
      const ok = window.confirm(a('orders.cancelConfirm', { number: order.number }))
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
        <h1>{a('orders.title')}</h1>
      </div>

      <div className="admin-toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">{a('orders.allStatuses')}</option>
          {meta.statuses.map((s) => (
            <option key={s} value={s}>{statusLabel(s)}</option>
          ))}
        </select>
        {orders && <span className="admin-muted">{a('orders.count', { count: orders.length })}</span>}
      </div>

      {error && <p className="admin-error">{errorMessage(error)}</p>}
      {!orders && !error && <p className="admin-empty">{a('common.loading')}</p>}

      {orders && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{a('orders.number')}</th>
                <th>{a('orders.date')}</th>
                <th>{a('orders.customer')}</th>
                <th className="num">{a('orders.pieces')}</th>
                <th className="num">{a('orders.total')}</th>
                <th>{a('orders.status')}</th>
                <th aria-label={a('orders.details')} />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <Fragment key={o.id}>
                  <tr className={o.status === 'cancelled' ? 'is-muted' : ''}>
                    <td className="admin-strong">{o.number}</td>
                    <td>{formatDate(o.createdAt)}</td>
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
                          <option key={s} value={s}>{statusLabel(s)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="end">
                      <button
                        type="button"
                        className="admin-btn admin-btn--small"
                        onClick={() => setOpenId(openId === o.id ? null : o.id)}
                      >
                        {openId === o.id ? a('orders.close') : a('orders.details')}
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
                  <td colSpan="7" className="admin-empty">{a('orders.empty')}</td>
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
  const { a, pick, errorMessage } = useAdminText()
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
  if (!order) return <p className="admin-muted">{a('common.loading')}</p>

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
              {pick(item, 'name')} · {pick(item, 'color')} · {item.size}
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
        {c.note && <p className="admin-muted">{a('orders.note', { note: c.note })}</p>}
        <p className="admin-muted">
          {a('orders.summary', { subtotal: formatPrice(order.subtotal), shipping: formatPrice(order.shipping) })}
        </p>
        <a href={`/order/${order.id}`} target="_blank" rel="noreferrer">{a('orders.confirmationPage')}</a>
      </div>
    </div>
  )
}
