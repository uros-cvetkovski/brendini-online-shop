import { useEffect, useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { admin } from '../api/admin.js'
import { formatPrice } from '../utils/format.js'
import { useAdminText } from './labels.js'

// /admin — all products (also hidden ones), with a quick "show / hide in the shop" switch.
export default function AdminProductsPage() {
  const { meta } = useOutletContext()
  const { a, pick, errorMessage } = useAdminText()
  const [products, setProducts] = useState(null)
  const [error, setError] = useState(null)
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    let active = true
    admin
      .products()
      .then((list) => active && setProducts(list))
      .catch((e) => active && setError(e))
    return () => {
      active = false
    }
  }, [])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (products ?? []).filter(
      (p) =>
        (!category || p.categoryId === Number(category)) &&
        (!q || p.name_sr.toLowerCase().includes(q) || p.name_en.toLowerCase().includes(q) || p.slug.includes(q)),
    )
  }, [products, category, query])

  async function toggleActive(product) {
    setBusyId(product.id)
    setError(null)
    try {
      const updated = await admin.updateProduct(product.id, { active: !product.active })
      setProducts((list) => list.map((p) => (p.id === updated.id ? updated : p)))
    } catch (e) {
      setError(e)
    } finally {
      setBusyId(null)
    }
  }

  const categoryName = (id) => pick(meta.categories.find((c) => c.id === id), 'name')

  return (
    <div className="admin-page">
      <div className="admin-page__head">
        <h1>{a('products.title')}</h1>
        <Link to="/admin/products/new" className="admin-btn admin-btn--primary">{a('products.new')}</Link>
      </div>

      <div className="admin-toolbar">
        <input
          type="search"
          placeholder={a('products.search')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">{a('products.allCategories')}</option>
          {meta.categories.map((c) => (
            <option key={c.id} value={c.id}>{pick(c, 'name')}</option>
          ))}
        </select>
        {products && <span className="admin-muted">{a('products.count', { shown: shown.length, total: products.length })}</span>}
      </div>

      {error && <p className="admin-error">{errorMessage(error)}</p>}
      {!products && !error && <p className="admin-empty">{a('common.loading')}</p>}

      {products && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th aria-label={a('products.image')} />
                <th>{a('products.name')}</th>
                <th>{a('products.category')}</th>
                <th className="num">{a('products.price')}</th>
                <th>{a('products.colors')}</th>
                <th className="num">{a('products.stock')}</th>
                <th>{a('products.inShop')}</th>
                <th aria-label={a('products.actions')} />
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => {
                const image = p.colors.find((c) => c.images.length)?.images[0]?.url
                const stock = p.colors.reduce((sum, c) => sum + c.variants.reduce((s, v) => s + v.stock, 0), 0)
                return (
                  <tr key={p.id} className={p.active ? '' : 'is-muted'}>
                    <td>
                      <div className="admin-thumb">{image && <img src={image} alt="" loading="lazy" />}</div>
                    </td>
                    <td>
                      <Link to={`/admin/products/${p.id}`} className="admin-strong">{pick(p, 'name')}</Link>
                      <div className="admin-muted">{p.slug}</div>
                      <div className="admin-tags">
                        {p.featured && <span className="admin-tag">{a('products.featured')}</span>}
                        {p.isNew && <span className="admin-tag">{a('products.isNew')}</span>}
                        {!p.colors.length && <span className="admin-tag admin-tag--warn">{a('products.noColors')}</span>}
                      </div>
                    </td>
                    <td>{categoryName(p.categoryId)}</td>
                    <td className="num">{formatPrice(p.price_rsd)}</td>
                    <td>
                      <div className="admin-swatches">
                        {p.colors.map((c) => (
                          <span key={c.id} className="admin-swatch" style={{ background: c.hex }} title={pick(c, 'name')} />
                        ))}
                      </div>
                    </td>
                    <td className="num">{stock}</td>
                    <td>
                      <label className="admin-switch">
                        <input
                          type="checkbox"
                          checked={p.active}
                          disabled={busyId === p.id}
                          onChange={() => toggleActive(p)}
                        />
                        <span>{p.active ? a('products.visible') : a('products.hidden')}</span>
                      </label>
                    </td>
                    <td className="end">
                      <Link to={`/admin/products/${p.id}`} className="admin-btn admin-btn--small">{a('products.edit')}</Link>
                    </td>
                  </tr>
                )
              })}
              {!shown.length && (
                <tr>
                  <td colSpan="8" className="admin-empty">{a('products.empty')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
