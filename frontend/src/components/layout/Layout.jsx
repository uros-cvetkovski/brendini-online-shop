import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useI18n } from '../../i18n/I18nContext.jsx'
import { useCatalog } from '../../catalog/CatalogContext.jsx'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import CartDrawer from '../../cart/CartDrawer.jsx'
import './Layout.css'

export default function Layout() {
  const { pathname } = useLocation()
  const { t } = useI18n()
  const catalog = useCatalog()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Header />
      <main>
        {catalog.status === 'ready' && <Outlet />}
        {catalog.status === 'loading' && (
          <div className="page-status" role="status">
            <span className="page-status__spinner" aria-hidden="true" />
            <p>{t('status.loading')}</p>
          </div>
        )}
        {catalog.status === 'error' && (
          <div className="page-status" role="alert">
            <p>{t('status.error')}</p>
            <button type="button" className="btn btn-outline" onClick={catalog.reload}>
              {t('status.retry')}
            </button>
          </div>
        )}
      </main>
      <Footer />
      <CartDrawer />
    </>
  )
}
