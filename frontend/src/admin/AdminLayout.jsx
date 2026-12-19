import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Auth0Provider, useAuth0 } from '@auth0/auth0-react'
import { admin, getAdminKey, setAdminKey, setTokenGetter } from '../api/admin.js'
import { useCatalog } from '../catalog/CatalogContext.jsx'
import { BRAND } from '../config/brand.js'
import { ADMIN_URL, AUTH0, AUTH0_ENABLED } from '../config/auth.js'
import LanguageToggle from '../components/layout/LanguageToggle.jsx'
import { useAdminText } from './labels.js'
import './admin.css'

// Admin area (/admin). Logs the admin in — with Auth0, or with the admin key when Auth0 is not
// configured (local development) — then loads the lists the forms need and shows the admin pages.
export default function AdminLayout() {
  return AUTH0_ENABLED ? <Auth0Admin /> : <KeyAdmin />
}

// ---------- Auth0 ----------

function Auth0Admin() {
  const navigate = useNavigate()
  return (
    <Auth0Provider
      domain={AUTH0.domain}
      clientId={AUTH0.clientId}
      authorizationParams={{ redirect_uri: ADMIN_URL, audience: AUTH0.audience }}
      // Refresh tokens instead of a hidden iframe: works in browsers that block third-party
      // cookies (Safari, Brave) and keeps the admin logged in after a page reload.
      useRefreshTokens
      cacheLocation="localstorage"
      onRedirectCallback={(appState) => navigate(appState?.returnTo ?? '/admin', { replace: true })}
    >
      <Auth0Gate />
    </Auth0Provider>
  )
}

function Auth0Gate() {
  const { isLoading, isAuthenticated, error, user, loginWithRedirect, logout, getAccessTokenSilently } =
    useAuth0()
  const location = useLocation()
  const { a } = useAdminText()

  // API calls take the access token from the SDK (it renews it when it expires). Set during render,
  // before any admin page sends a request; cleared only on logout (an effect cleanup would also run
  // in React's development double-mount and leave requests without a token).
  if (isAuthenticated) setTokenGetter(getAccessTokenSilently)

  const signOut = useCallback(() => {
    setTokenGetter(null)
    logout({ logoutParams: { returnTo: ADMIN_URL } })
  }, [logout])

  const signIn = useCallback(
    () => loginWithRedirect({ appState: { returnTo: location.pathname } }),
    [loginWithRedirect, location.pathname],
  )

  if (isLoading) {
    return (
      <div className="admin admin-login">
        <p className="admin-empty">{a('common.loading')}</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <LoginCard>
        <p className="admin-login__text">{a('login.auth0')}</p>
        {error && <p className="admin-error">{a('login.failed', { message: error.message })}</p>}
        <button type="button" className="admin-btn admin-btn--primary" onClick={signIn}>
          {a('login.signIn')}
        </button>
      </LoginCard>
    )
  }

  // A rejected token is shown as an error with a button — never an automatic redirect,
  // which could loop between the site and Auth0.
  return <AdminShell user={user?.email ?? user?.name} onLogout={signOut} onSignIn={signIn} />
}

// ---------- Admin key (local development without Auth0) ----------

function KeyAdmin() {
  const [authed, setAuthed] = useState(() => Boolean(getAdminKey()))

  const logout = useCallback(() => {
    setAdminKey('')
    setAuthed(false)
  }, [])

  if (!authed) return <KeyLogin onLogin={() => setAuthed(true)} />
  return <AdminShell onLogout={logout} onUnauthorized={logout} />
}

function KeyLogin({ onLogin }) {
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const { a, errorMessage } = useAdminText()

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
    <LoginCard onSubmit={submit}>
      <label className="admin-field">
        <span>{a('login.key')}</span>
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
        {busy ? a('login.checking') : a('login.signIn')}
      </button>
    </LoginCard>
  )
}

// ---------- Shared ----------

function LoginCard({ onSubmit, children }) {
  const { a } = useAdminText()
  return (
    <div className="admin admin-login">
      <form className="admin-card admin-login__card" onSubmit={onSubmit ?? ((e) => e.preventDefault())}>
        <div className="admin-login__top">
          <p className="admin-eyebrow">{BRAND.name}</p>
          <LanguageToggle className="admin-lang" />
        </div>
        <h1>{a('login.title')}</h1>
        {children}
        <Link to="/" className="admin-login__back">{a('login.back')}</Link>
      </form>
    </div>
  )
}

function AdminShell({ user, onLogout, onUnauthorized, onSignIn }) {
  const catalog = useCatalog()
  const { a, errorMessage } = useAdminText()
  const [meta, setMeta] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    admin
      .meta()
      .then((data) => active && setMeta(data))
      .catch((e) => {
        if (!active) return
        if (e.status === 401 && onUnauthorized) onUnauthorized()
        else setError(e)
      })
    return () => {
      active = false
    }
  }, [onUnauthorized])

  // Changes made here should be visible when going back to the shop.
  const { reload } = catalog
  useEffect(() => () => void reload(), [reload])

  return (
    <div className="admin">
      <header className="admin-bar">
        <div className="admin-bar__inner">
          <Link to="/admin" className="admin-bar__brand">
            {BRAND.name} <span>admin</span>
          </Link>
          <nav className="admin-bar__nav">
            <NavLink to="/admin" end>{a('nav.products')}</NavLink>
            <NavLink to="/admin/orders">{a('nav.orders')}</NavLink>
          </nav>
          <div className="admin-bar__end">
            {user && <span className="admin-bar__user">{user}</span>}
            <LanguageToggle className="admin-lang" />
            <Link to="/">{a('nav.shop')}</Link>
            <button type="button" onClick={onLogout}>{a('common.logout')}</button>
          </div>
        </div>
      </header>
      <main className="admin-main">
        {meta ? (
          <Outlet context={{ meta }} />
        ) : error ? (
          <div className="admin-empty">
            <p className="admin-error">{errorMessage(error)}</p>
            {error.status === 403 ? (
              <button type="button" className="admin-btn" onClick={onLogout}>
                {a('common.logout')}
              </button>
            ) : error.status === 401 && onSignIn ? (
              <button type="button" className="admin-btn admin-btn--primary" onClick={onSignIn}>
                {a('login.signInAgain')}
              </button>
            ) : (
              <button type="button" className="admin-btn" onClick={() => window.location.reload()}>
                {a('common.retry')}
              </button>
            )}
          </div>
        ) : (
          <p className="admin-empty">{a('common.loading')}</p>
        )}
      </main>
    </div>
  )
}
