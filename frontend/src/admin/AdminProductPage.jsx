import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { admin } from '../api/admin.js'
import { slugify, useAdminText } from './labels.js'

const EMPTY = {
  name_sr: '',
  name_en: '',
  slug: '',
  categoryId: '',
  price_rsd: '',
  description_sr: '',
  description_en: '',
  active: true,
  featured: false,
  isNew: false,
}

const NO_SIZES = []

function toForm(product) {
  return {
    name_sr: product.name_sr,
    name_en: product.name_en,
    slug: product.slug,
    categoryId: String(product.categoryId),
    price_rsd: String(product.price_rsd),
    description_sr: product.description_sr,
    description_en: product.description_en,
    active: product.active,
    featured: product.featured,
    isNew: product.isNew,
  }
}

// /admin/products/new and /admin/products/:id — product details, colours, photos and stock.
export default function AdminProductPage() {
  const { id } = useParams()
  const isNew = id === undefined
  const navigate = useNavigate()
  const { meta } = useOutletContext()
  const { a, pick, errorMessage } = useAdminText()

  const [product, setProduct] = useState(null)
  const [loadError, setLoadError] = useState(null)

  useEffect(() => {
    if (isNew) return
    let active = true
    admin
      .product(id)
      .then((p) => active && setProduct(p))
      .catch((e) => active && setLoadError(e))
    return () => {
      active = false
    }
  }, [id, isNew])

  if (!isNew && loadError) {
    return (
      <div className="admin-page">
        <p className="admin-error">{errorMessage(loadError)}</p>
        <Link to="/admin" className="admin-btn">{a('product.back')}</Link>
      </div>
    )
  }
  if (!isNew && !product) return <p className="admin-empty">{a('common.loading')}</p>

  return (
    <div className="admin-page">
      <Link to="/admin" className="admin-back">{a('product.back')}</Link>
      <div className="admin-page__head">
        <h1>{isNew ? a('product.newTitle') : pick(product, 'name')}</h1>
        {!isNew && product.active && (
          <a className="admin-btn" href={`/product/${product.slug}`} target="_blank" rel="noreferrer">
            {a('product.viewInShop')}
          </a>
        )}
      </div>

      <DetailsForm
        key={product?.id ?? 'new'}
        product={product}
        meta={meta}
        onSaved={(saved) => {
          if (isNew) navigate(`/admin/products/${saved.id}`, { replace: true })
          else setProduct(saved)
        }}
      />

      {isNew ? (
        <p className="admin-muted admin-note">{a('product.afterFirstSave')}</p>
      ) : (
        <>
          <Colors product={product} meta={meta} onChange={setProduct} />
          <DangerZone product={product} onDeleted={() => navigate('/admin', { replace: true })} />
        </>
      )}
    </div>
  )
}

// ------------------------------------------------------------------------- details

function DetailsForm({ product, meta, onSaved }) {
  const [form, setForm] = useState(() => (product ? toForm(product) : EMPTY))
  const [slugTouched, setSlugTouched] = useState(Boolean(product))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [saved, setSaved] = useState(false)
  const { a, pick, errorMessage, fieldError } = useAdminText()

  const fields = error?.status === 400 ? error.data?.fields ?? {} : {}

  function set(name, value) {
    setSaved(false)
    setForm((f) => {
      const next = { ...f, [name]: value }
      if (name === 'name_en' && !slugTouched) next.slug = slugify(value)
      return next
    })
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const data = {
      ...form,
      categoryId: Number(form.categoryId) || null,
      price_rsd: Number.parseInt(form.price_rsd, 10) || 0,
    }
    try {
      const result = product ? await admin.updateProduct(product.id, data) : await admin.createProduct(data)
      setSaved(true)
      onSaved(result)
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  const input = (name, label, props = {}) => (
    <label className={`admin-field ${props.wide ? 'admin-field--wide' : ''}`}>
      <span>{label}</span>
      {props.textarea ? (
        <textarea rows="4" value={form[name]} onChange={(e) => set(name, e.target.value)} maxLength={1000} />
      ) : (
        <input
          type={props.type ?? 'text'}
          value={form[name]}
          onChange={(e) => {
            if (name === 'slug') setSlugTouched(true)
            set(name, e.target.value)
          }}
          required={props.required}
          min={props.min}
          inputMode={props.inputMode}
        />
      )}
      {fields[name] && <em className="admin-field__error">{fieldError(fields[name])}</em>}
    </label>
  )

  return (
    <form className="admin-card" onSubmit={submit}>
      <h2>{a('product.details')}</h2>
      <div className="admin-grid">
        {input('name_sr', a('product.nameSr'), { required: true })}
        {input('name_en', a('product.nameEn'), { required: true })}
        {input('slug', a('product.slug'), { required: true })}
        <label className="admin-field">
          <span>{a('product.category')}</span>
          <select value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)} required>
            <option value="">{a('product.choose')}</option>
            {meta.categories.map((c) => (
              <option key={c.id} value={c.id}>{pick(c, 'name')}</option>
            ))}
          </select>
          {fields.categoryId && <em className="admin-field__error">{fieldError(fields.categoryId)}</em>}
        </label>
        {input('price_rsd', a('product.price'), { type: 'number', min: 1, required: true, inputMode: 'numeric' })}
        <div className="admin-field admin-checks">
          <span>{a('product.display')}</span>
          <label><input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} /> {a('product.active')}</label>
          <label><input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} /> {a('product.featured')}</label>
          <label><input type="checkbox" checked={form.isNew} onChange={(e) => set('isNew', e.target.checked)} /> {a('product.isNew')}</label>
        </div>
        {input('description_sr', a('product.descriptionSr'), { textarea: true, wide: true })}
        {input('description_en', a('product.descriptionEn'), { textarea: true, wide: true })}
      </div>
      {error && error.status !== 400 && <p className="admin-error">{errorMessage(error)}</p>}
      <div className="admin-actions">
        <button type="submit" className="admin-btn admin-btn--primary" disabled={busy}>
          {busy ? a('common.saving') : product ? a('product.saveChanges') : a('product.create')}
        </button>
        {saved && <span className="admin-ok">{a('common.saved')}</span>}
      </div>
    </form>
  )
}

// ------------------------------------------------------------------------- colours

function Colors({ product, meta, onChange }) {
  const [colorId, setColorId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const { a, pick, errorMessage } = useAdminText()

  const used = new Set(product.colors.map((c) => c.colorId))
  const available = meta.colors.filter((c) => !used.has(c.id))
  const sizes = meta.sizes[product.sizeType] ?? NO_SIZES

  async function add() {
    setBusy(true)
    setError(null)
    try {
      onChange(await admin.addColor(product.id, Number(colorId)))
      setColorId('')
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="admin-card">
      <h2>{a('colors.title')}</h2>
      <p className="admin-muted">{a('colors.help')}</p>

      {product.colors.map((color) => (
        <ColorCard key={color.id} color={color} sizes={sizes} onChange={onChange} />
      ))}
      {!product.colors.length && <p className="admin-empty">{a('colors.none')}</p>}

      <div className="admin-add-color">
        <select value={colorId} onChange={(e) => setColorId(e.target.value)}>
          <option value="">{a('colors.choose')}</option>
          {available.map((c) => (
            <option key={c.id} value={c.id}>{pick(c, 'name')}</option>
          ))}
        </select>
        <button type="button" className="admin-btn" disabled={!colorId || busy} onClick={add}>
          {busy ? a('colors.adding') : a('colors.add')}
        </button>
      </div>
      {error && <p className="admin-error">{errorMessage(error)}</p>}
    </section>
  )
}

function stockDraft(color, sizes) {
  const bySize = Object.fromEntries(color.variants.map((v) => [v.size, v.stock]))
  const all = [...sizes, ...color.variants.map((v) => v.size).filter((s) => !sizes.includes(s))]
  return all.map((size) => ({ size, offered: size in bySize, stock: String(bySize[size] ?? 0) }))
}

function ColorCard({ color, sizes, onChange }) {
  const [rows, setRows] = useState(() => stockDraft(color, sizes))
  const [busy, setBusy] = useState('') // '' | 'stock' | 'upload' | 'remove' | 'image'
  const [progress, setProgress] = useState('')
  const [error, setError] = useState(null)
  const [savedStock, setSavedStock] = useState(false)
  const { a, pick, errorMessage } = useAdminText()

  useEffect(() => {
    setRows(stockDraft(color, sizes))
  }, [color, sizes])

  async function run(kind, action) {
    setBusy(kind)
    setError(null)
    try {
      const product = await action()
      if (product) onChange(product)
      return true
    } catch (e) {
      setError(e)
      return false
    } finally {
      setBusy('')
      setProgress('')
    }
  }

  function setRow(size, patch) {
    setSavedStock(false)
    setRows((list) => list.map((r) => (r.size === size ? { ...r, ...patch } : r)))
  }

  async function saveStock() {
    const variants = rows
      .filter((r) => r.offered)
      .map((r) => ({ size: r.size, stock: Math.max(0, Number.parseInt(r.stock, 10) || 0) }))
    if (await run('stock', () => admin.setVariants(color.id, variants))) setSavedStock(true)
  }

  async function upload(event) {
    const files = [...event.target.files]
    event.target.value = ''
    if (!files.length) return
    await run('upload', async () => {
      let product
      for (const [i, file] of files.entries()) {
        setProgress(`${i + 1}/${files.length}`)
        product = await admin.uploadImage(color.id, file)
      }
      return product
    })
  }

  function remove() {
    const ok = window.confirm(a('colors.removeConfirm', { name: pick(color, 'name') }))
    if (ok) run('remove', () => admin.removeColor(color.id))
  }

  return (
    <div className="admin-color">
      <div className="admin-color__head">
        <span className="admin-swatch admin-swatch--big" style={{ background: color.hex }} />
        <h3>{color.name_sr} <span className="admin-muted">/ {color.name_en}</span></h3>
        <button type="button" className="admin-btn admin-btn--small admin-btn--danger" onClick={remove} disabled={Boolean(busy)}>
          {a('colors.remove')}
        </button>
      </div>

      <div className="admin-color__body">
        <div>
          <h4>{a('colors.photos')}</h4>
          <div className="admin-images">
            {color.images.map((image, i) => (
              <figure key={image.id} className="admin-image">
                <img src={image.url} alt="" loading="lazy" />
                {i === 0 && <span className="admin-image__badge">{a('colors.main')}</span>}
                <figcaption>
                  {i > 0 && (
                    <button type="button" disabled={Boolean(busy)} onClick={() => run('image', () => admin.makeImageFirst(image.id))}>
                      {a('colors.makeMain')}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={() => window.confirm(a('colors.deletePhotoConfirm')) && run('image', () => admin.deleteImage(image.id))}
                  >
                    {a('colors.delete')}
                  </button>
                </figcaption>
              </figure>
            ))}
            <label className={`admin-upload ${busy === 'upload' ? 'is-busy' : ''}`}>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={upload}
                disabled={Boolean(busy)}
              />
              <span>{busy === 'upload' ? a('colors.uploading', { progress }) : a('colors.addPhotos')}</span>
              <small>{a('colors.photoHint')}</small>
            </label>
          </div>
        </div>

        <div>
          <h4>{a('colors.stock')}</h4>
          <table className="admin-stock">
            <thead>
              <tr>
                <th>{a('colors.size')}</th>
                <th>{a('colors.offered')}</th>
                <th className="num">{a('colors.pieces')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.size} className={r.offered ? '' : 'is-muted'}>
                  <td>{r.size}</td>
                  <td>
                    <input type="checkbox" checked={r.offered} onChange={(e) => setRow(r.size, { offered: e.target.checked })} />
                  </td>
                  <td className="num">
                    <input
                      type="number"
                      min="0"
                      inputMode="numeric"
                      value={r.stock}
                      disabled={!r.offered}
                      onChange={(e) => setRow(r.size, { stock: e.target.value })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="admin-actions">
            <button type="button" className="admin-btn" disabled={Boolean(busy)} onClick={saveStock}>
              {busy === 'stock' ? a('common.saving') : a('colors.saveStock')}
            </button>
            {savedStock && <span className="admin-ok">{a('common.saved')}</span>}
          </div>
        </div>
      </div>
      {error && <p className="admin-error">{errorMessage(error)}</p>}
    </div>
  )
}

// ------------------------------------------------------------------------- delete

function DangerZone({ product, onDeleted }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const { a, pick, errorMessage } = useAdminText()

  async function remove() {
    const ok = window.confirm(a('danger.confirm', { name: pick(product, 'name') }))
    if (!ok) return
    setBusy(true)
    setError(null)
    try {
      await admin.deleteProduct(product.id)
      onDeleted()
    } catch (e) {
      setError(e)
      setBusy(false)
    }
  }

  return (
    <section className="admin-card admin-card--danger">
      <h2>{a('danger.title')}</h2>
      <p className="admin-muted">{a('danger.note')}</p>
      <button type="button" className="admin-btn admin-btn--danger" onClick={remove} disabled={busy}>
        {busy ? a('danger.deleting') : a('danger.delete')}
      </button>
      {error && <p className="admin-error">{errorMessage(error)}</p>}
    </section>
  )
}
