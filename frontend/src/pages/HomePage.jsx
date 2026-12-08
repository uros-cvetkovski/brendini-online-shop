import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { SHOP } from '../config/brand.js'
import { useCatalog } from '../catalog/CatalogContext.jsx'
import { CATEGORY_COVERS, EDITORIAL } from '../data/siteContent.js'
import ProductImage from '../components/ProductImage.jsx'
import HeroLookbook from '../components/HeroLookbook.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import './HomePage.css'

export default function HomePage() {
  const { t, pick } = useI18n()
  const { categories, colors, products, productImage, usedColorKeys } = useCatalog()
  const featured = products.filter((p) => p.featured).slice(0, 8)
  const editorial = t('home.editorial')

  return (
    <div className="home">
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">{t('home.heroEyebrow')}</p>
            <h1 className="hero__title">{t('home.heroTitle')}</h1>
            <p className="hero__text">{t('home.heroText')}</p>
            <div className="hero__actions">
              <Link to="/shop" className="btn btn-dark">
                {t('home.heroCta')}
              </Link>
              <Link to="/shop?filter=new" className="link-underline">
                {t('home.heroSecondary')}
              </Link>
            </div>
          </div>

          <HeroLookbook />
        </div>
      </section>

      <section className="section categories">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">{t('home.categoriesEyebrow')}</p>
              <h2 className="section-title">{t('home.categoriesTitle')}</h2>
            </div>
            <Link to="/shop" className="link-underline">{t('home.viewAll')}</Link>
          </div>
          <ul className="category-strip">
            {categories.map((category) => {
              const [slug, colorKey] = CATEGORY_COVERS[category.slug] ?? []
              return (
              <li key={category.slug}>
                <Link to={`/shop/${category.slug}`} className="category-tile">
                  <span className="category-tile__art">
                    <ProductImage
                      src={productImage(slug, colorKey)}
                      garment={category.garment}
                      color={colors[colorKey]?.hex}
                    />
                  </span>
                  <span className="category-tile__name">{pick(category, 'name')}</span>
                </Link>
              </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="editorial">
        <div className="container editorial__grid">
          {EDITORIAL.map((item, index) => (
            <Link key={item.to} to={item.to} className="editorial-card">
              <div className="editorial-card__art">
                <ProductImage src={productImage(item.product, item.color)} />
              </div>
              <div className="editorial-card__copy">
                <p className="eyebrow">{editorial[index].eyebrow}</p>
                <h3 className="editorial-card__title">{editorial[index].title}</h3>
                <span className="link-underline">
                  {editorial[index].cta}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">{t('home.featuredEyebrow')}</p>
              <h2 className="section-title">{t('home.featuredTitle')}</h2>
            </div>
            <Link to="/shop" className="link-underline">{t('home.viewAll')}</Link>
          </div>
          <div className="product-grid">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="palette">
        <div className="container palette__inner">
          <div className="palette__copy">
            <p className="eyebrow">{t('home.paletteEyebrow')}</p>
            <h2 className="section-title">{t('home.paletteTitle')}</h2>
            <p className="palette__text">{t('home.paletteText')}</p>
            <Link to="/shop" className="btn btn-light">
              {t('home.paletteCta')} <ArrowIcon />
            </Link>
          </div>
          <ul className="palette__grid">
            {usedColorKeys.map((key) => (
              <li key={key}>
                <Link to={`/shop?color=${key}`} className="palette__item">
                  <span className="palette__chip" style={{ background: colors[key].hex }} />
                  <span className="palette__name">{pick(colors[key], 'name')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="values">
        <div className="container values__grid">
          {t('home.values').map((value, index) => (
            <div key={index} className="value">
              <span className="value__index">0{index + 1}</span>
              <h3 className="value__title">{value.title.replace('{days}', SHOP.returnDays)}</h3>
              <p className="value__text">{value.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
