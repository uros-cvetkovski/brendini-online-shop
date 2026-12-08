import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useI18n } from '../../i18n/I18nContext.jsx'
import { useCart } from '../../cart/CartContext.jsx'
import { BRAND, SHOP } from '../../config/brand.js'
import { useCatalog } from '../../catalog/CatalogContext.jsx'
import { CATEGORY_GROUPS, MEGA_PROMO } from '../../data/siteContent.js'
import { formatPrice } from '../../utils/format.js'
import ProductImage from '../ProductImage.jsx'
import LanguageToggle from './LanguageToggle.jsx'
import { ArrowIcon, BagIcon, CloseIcon, MenuIcon } from '../Icons.jsx'
import './Header.css'

function CategoryColumns({ onNavigate }) {
  const { t, pick } = useI18n()
  const { categories } = useCatalog()
  return CATEGORY_GROUPS.map((group) => (
    <div key={group} className="menu-group">
      <p className="eyebrow">{t(`groups.${group}`)}</p>
      <ul>
        {categories.filter((c) => c.group === group).map((category) => (
          <li key={category.slug}>
            <Link to={`/shop/${category.slug}`} onClick={onNavigate}>
              {pick(category, 'name')}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  ))
}

export default function Header() {
  const { t } = useI18n()
  const cart = useCart()
  const { productImage } = useCatalog()
  const location = useLocation()
  const [megaOpen, setMegaOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Close menus whenever the route changes.
  useEffect(() => {
    setMegaOpen(false)
    setDrawerOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [drawerOpen])

  useEffect(() => {
    if (!megaOpen && !drawerOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMegaOpen(false)
        setDrawerOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [megaOpen, drawerOpen])

  const closeAll = () => {
    setMegaOpen(false)
    setDrawerOpen(false)
  }

  return (
    <header className="site-header">
      <div className="announcement">
        {t('announcement', { amount: formatPrice(SHOP.freeShippingFromRsd) })}
      </div>

      <div className="header-bar" onMouseLeave={() => setMegaOpen(false)}>
        <div className="container header-bar__inner">
          <nav className="header-nav" aria-label="Main">
            <button
              type="button"
              className="icon-btn header-burger"
              onClick={() => setDrawerOpen(true)}
              aria-label={t('nav.menu')}
              aria-expanded={drawerOpen}
            >
              <MenuIcon />
            </button>
            <ul className="header-links">
              <li onMouseEnter={() => setMegaOpen(true)}>
                <button
                  type="button"
                  className={`nav-link${megaOpen ? ' is-open' : ''}`}
                  aria-expanded={megaOpen}
                  onClick={() => setMegaOpen(true)}
                >
                  {t('nav.shop')}
                </button>
              </li>
              <li onMouseEnter={() => setMegaOpen(false)}>
                <NavLink to="/shop?filter=new" className="nav-link">
                  {t('nav.newIn')}
                </NavLink>
              </li>
            </ul>
          </nav>

          <Link to="/" className="logo" aria-label={BRAND.name}>
            {BRAND.name}
          </Link>

          <div className="header-actions">
            <LanguageToggle className="header-lang" />
            <button
              type="button"
              className="icon-btn cart-btn"
              onClick={() => {
                closeAll()
                cart.openDrawer()
              }}
              aria-label={`${t('nav.cart')} (${cart.count})`}
            >
              <BagIcon />
              {cart.count > 0 && <span className="cart-btn__count">{cart.count}</span>}
            </button>
          </div>
        </div>

        <div className={`mega-menu${megaOpen ? ' is-open' : ''}`} aria-hidden={!megaOpen}>
          <div className="container mega-menu__inner">
            <div className="mega-menu__columns">
              <div className="menu-group">
                <p className="eyebrow">{t('nav.shop')}</p>
                <ul>
                  <li>
                    <Link to="/shop" onClick={closeAll}>{t('nav.all')}</Link>
                  </li>
                  <li>
                    <Link to="/shop?filter=new" onClick={closeAll}>{t('nav.newIn')}</Link>
                  </li>
                </ul>
              </div>
              <CategoryColumns onNavigate={closeAll} />
            </div>
            <Link to={MEGA_PROMO.to} className="mega-promo" onClick={closeAll}>
              <div className="mega-promo__art">
                <ProductImage src={productImage(MEGA_PROMO.product, MEGA_PROMO.color)} />
              </div>
              <div>
                <p className="eyebrow">{t('megaMenu.promoEyebrow')}</p>
                <p className="mega-promo__title">{t('megaMenu.promoTitle')}</p>
                <span className="link-underline">{t('megaMenu.promoCta')}</span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div
        className={`drawer-backdrop${drawerOpen ? ' is-open' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside className={`drawer${drawerOpen ? ' is-open' : ''}`} aria-hidden={!drawerOpen}>
        <div className="drawer__head">
          <span className="logo logo--small">{BRAND.name}</span>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setDrawerOpen(false)}
            aria-label={t('nav.close')}
          >
            <CloseIcon />
          </button>
        </div>
        <div className="drawer__body">
          <Link to="/shop" className="drawer__primary" onClick={closeAll}>
            {t('nav.all')} <ArrowIcon />
          </Link>
          <Link to="/shop?filter=new" className="drawer__primary" onClick={closeAll}>
            {t('nav.newIn')} <ArrowIcon />
          </Link>
          <CategoryColumns onNavigate={closeAll} />
        </div>
        <div className="drawer__foot">
          <span className="eyebrow">{t('nav.language')}</span>
          <LanguageToggle />
        </div>
      </aside>
    </header>
  )
}
