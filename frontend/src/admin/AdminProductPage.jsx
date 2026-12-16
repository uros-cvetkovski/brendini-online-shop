import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { admin } from '../api/admin.js'
import { errorMessage, fieldError, slugify } from './labels.js'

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
        <Link to="/admin" className="admin-btn">← Proizvodi</Link>
      </div>
    )
  }
  if (!isNew && !product) return <p className="admin-empty">Učitavanje…</p>

  return (
    <div className="admin-page">
      <Link to="/admin" className="admin-back">← Proizvodi</Link>
      <div className="admin-page__head">
        <h1>{isNew ? 'Novi proizvod' : product.name_sr}</h1>
        {!isNew && product.active && (
          <a className="admin-btn" href={`/product/${product.slug}`} target="_blank" rel="noreferrer">
            Vidi u prodavnici ↗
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
        <p className="admin-muted admin-note">Boje, slike i lager dodaješ posle prvog čuvanja.</p>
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
      <h2>Osnovni podaci</h2>
      <div className="admin-grid">
        {input('name_sr', 'Naziv (SR)', { required: true })}
        {input('name_en', 'Naziv (EN)', { required: true })}
        {input('slug', 'Slug (adresa: /product/…)', { required: true })}
        <label className="admin-field">
          <span>Kategorija</span>
          <select value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)} required>
            <option value="">— izaberi —</option>
            {meta.categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name_sr}</option>
            ))}
          </select>
          {fields.categoryId && <em className="admin-field__error">{fieldError(fields.categoryId)}</em>}
        </label>
        {input('price_rsd', 'Cena (RSD)', { type: 'number', min: 1, required: true, inputMode: 'numeric' })}
        <div className="admin-field admin-checks">
          <span>Prikaz</span>
          <label><input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} /> U prodavnici</label>
          <label><input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} /> Izdvojen na početnoj</label>
          <label><input type="checkbox" checked={form.isNew} onChange={(e) => set('isNew', e.target.checked)} /> Novo</label>
        </div>
        {input('description_sr', 'Opis (SR)', { textarea: true, wide: true })}
        {input('description_en', 'Opis (EN)', { textarea: true, wide: true })}
      </div>
      {error && error.status !== 400 && <p className="admin-error">{errorMessage(error)}</p>}
      <div className="admin-actions">
        <button type="submit" className="admin-btn admin-btn--primary" disabled={busy}>
          {busy ? 'Čuvanje…' : product ? 'Sačuvaj izmene' : 'Napravi proizvod'}
        </button>
        {saved && <span className="admin-ok">Sačuvano ✓</span>}
      </div>
    </form>
  )
}

// ------------------------------------------------------------------------- colours

function Colors({ product, meta, onChange }) {
  const [colorId, setColorId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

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
      <h2>Boje, slike i lager</h2>
      <p className="admin-muted">
        Svaka boja ima svoje slike (čuvaju se u Azure Blob Storage) i svoj lager po veličini. Prva slika je
        glavna. U prodavnici se vide samo boje koje proizvod ima.
      </p>

      {product.colors.map((color) => (
        <ColorCard key={color.id} color={color} sizes={sizes} onChange={onChange} />
      ))}
      {!product.colors.length && <p className="admin-empty">Proizvod još nema boja — neće se videti u prodavnici.</p>}

      <div className="admin-add-color">
        <select value={colorId} onChange={(e) => setColorId(e.target.value)}>
          <option value="">— dodaj boju —</option>
          {available.map((c) => (
            <option key={c.id} value={c.id}>{c.name_sr}</option>
          ))}
        </select>
        <button type="button" className="admin-btn" disabled={!colorId || busy} onClick={add}>
          {busy ? 'Dodavanje…' : 'Dodaj boju'}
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
    const ok = window.confirm(
      `Ukloniti boju „${color.name_sr}“? Brišu se i njene slike (iz Blob Storage-a) i lager.`,
    )
    if (ok) run('remove', () => admin.removeColor(color.id))
  }

  return (
    <div className="admin-color">
      <div className="admin-color__head">
        <span className="admin-swatch admin-swatch--big" style={{ background: color.hex }} />
        <h3>{color.name_sr} <span className="admin-muted">/ {color.name_en}</span></h3>
        <button type="button" className="admin-btn admin-btn--small admin-btn--danger" onClick={remove} disabled={Boolean(busy)}>
          Ukloni boju
        </button>
      </div>

      <div className="admin-color__body">
        <div>
          <h4>Slike</h4>
          <div className="admin-images">
            {color.images.map((image, i) => (
              <figure key={image.id} className="admin-image">
                <img src={image.url} alt="" loading="lazy" />
                {i === 0 && <span className="admin-image__badge">Glavna</span>}
                <figcaption>
                  {i > 0 && (
                    <button type="button" disabled={Boolean(busy)} onClick={() => run('image', () => admin.makeImageFirst(image.id))}>
                      Postavi kao glavnu
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={() => window.confirm('Obrisati sliku?') && run('image', () => admin.deleteImage(image.id))}
                  >
                    Obriši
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
              <span>{busy === 'upload' ? `Otpremanje ${progress}…` : '+ Dodaj slike'}</span>
              <small>JPG, PNG, WebP · do 5 MB</small>
            </label>
          </div>
        </div>

        <div>
          <h4>Lager po veličini</h4>
          <table className="admin-stock">
            <thead>
              <tr>
                <th>Veličina</th>
                <th>U ponudi</th>
                <th className="num">Komada</th>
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
              {busy === 'stock' ? 'Čuvanje…' : 'Sačuvaj lager'}
            </button>
            {savedStock && <span className="admin-ok">Sačuvano ✓</span>}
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

  async function remove() {
    const ok = window.confirm(
      `Trajno obrisati „${product.name_sr}“ sa svim bojama, slikama i lagerom? Ovo ne može da se vrati.\n\n` +
        'Ako želiš samo da ga skloniš iz prodavnice, isključi „U prodavnici“.',
    )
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
      <h2>Brisanje</h2>
      <p className="admin-muted">Stare porudžbine ostaju netaknute (čuvaju kopiju naziva i cene).</p>
      <button type="button" className="admin-btn admin-btn--danger" onClick={remove} disabled={busy}>
        {busy ? 'Brisanje…' : 'Obriši proizvod'}
      </button>
      {error && <p className="admin-error">{errorMessage(error)}</p>}
    </section>
  )
}
