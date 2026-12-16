import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { admin, getAdminKey, setAdminKey } from '../api/admin.js'
import { useCatalog } from '../catalog/CatalogContext.jsx'
import { BRAND } from '../config/brand.js'
import { errorMessage } from './labels.js'
import './admin.css'

// Admin area (/admin). Asks for the admin key, loads the lists the forms need (categories,
// colour palette, sizes) and shows the admin pages. Phase 6 replaces the key with an Auth0 login.
export default function AdminLayout() {
  const catalog = useCatalog()
  const [authed, setAuthed] = useState(() => Boolean(getAdminKey()))
  const [meta, setMeta] = useState(null)
  const [error, setError] = useState(null)

  const logout = useCallback(() => {
    setAdminKey('')
    setAuthed(false)
    setMeta(null)
  }, [])

  useEffect(() => {
    if (!authed) return
    let active = true
    admin
      .meta()
      .then((data) => active && setMeta(data))
      .catch((e) => {
        if (!active) return
        if (e.status === 401) logout()
        else setError(e)
      })
    return () => {
      active = false
    }
  }, [authed, logout])

  // Changes made here should be visible when going back to the shop.
  const { reload } = catalog
  useEffect(() => () => void reload(), [reload])

  if (!authed) return <AdminLogin onLogin={() => setAuthed(true)} />

  return (
    <div className="admin">
      <header className="admin-bar">
        <div className="admin-bar__inner">
          <Link to="/admin" className="admin-bar__brand">
            {BRAND.name} <span>admin</span>
          </Link>
          <nav className="admin-bar__nav">
            <NavLink to="/admin" end>Proizvodi</NavLink>
            <NavLink to="/admin/orders">Porudžbine</NavLink>
          </nav>
          <div className="admin-bar__end">
            <Link to="/">Prodavnica ↗</Link>
            <button type="button" onClick={logout}>Odjava</button>
          </div>
        </div>
      </header>
      <main className="admin-main">
        {meta ? (
          <Outlet context={{ meta }} />
        ) : error ? (
          <div className="admin-empty">
            <p className="admin-error">{errorMessage(error)}</p>
            <button type="button" className="admin-btn" onClick={() => window.location.reload()}>
              Pokušaj ponovo
            </button>
          </div>
        ) : (
          <p className="admin-empty">Učitavanje…</p>
        )}
      </main>
    </div>
  )
}

function AdminLogin({ onLogin }) {
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setAdminKey(key.trim())
    try {
      await admin.check()
      onLogin()
    } catch (e) {
      setAdminKey('')
      setError(e)
      setBusy(false)
    }
  }

  return (
    <div className="admin admin-login">
      <form className="admin-card admin-login__card" onSubmit={submit}>
        <p className="admin-eyebrow">{BRAND.name}</p>
        <h1>Admin panel</h1>
        <label className="admin-field">
          <span>Admin ključ</span>
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            autoComplete="current-password"
            autoFocus
            required
          />
        </label>
        {error && <p className="admin-error">{errorMessage(error)}</p>}
        <button type="submit" className="admin-btn admin-btn--primary" disabled={busy || !key.trim()}>
          {busy ? 'Provera…' : 'Prijava'}
        </button>
        <Link to="/" className="admin-login__back">← Nazad u prodavnicu</Link>
      </form>
    </div>
  )
}
