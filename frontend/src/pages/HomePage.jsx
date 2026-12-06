import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { SHOP } from '../config/brand.js'
import { CATEGORIES, COLORS, PRODUCTS } from '../data/mockData.js'
import GarmentIllustration from '../components/GarmentIllustration.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import './HomePage.css'

// Neutral tone used for each category tile on the home page.
const CATEGORY_TONES = {
  't-shirts': COLORS.white.hex,
  polo: COLORS.navy.hex,
  shirts: COLORS.lightblue.hex,
  turtlenecks: COLORS.black.hex,
  'quarter-zips': COLORS.camel.hex,
  sweaters: COLORS.grey.hex,
  trousers: COLORS.beige.hex,
  jeans: COLORS.indigo.hex,
  belts: COLORS.chocolate.hex,
}

const EDITORIAL = [
  { to: '/shop/sweaters', garment: 'sweater', color: COLORS.burgundy.hex, tone: 'var(--tile-dark)' },
  { to: '/shop/trousers', garment: 'trousers', color: COLORS.charcoal.hex, tone: 'var(--tile)' },
]

export default function HomePage() {
  const { t, pick } = useI18n()
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 8)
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

          <div className="hero__visual" aria-hidden="true">
            <Link to="/shop/turtlenecks" className="hero__tile hero__tile--main" tabIndex={-1}>
              <GarmentIllustration garment="turtleneck" color={COLORS.camel.hex} />
            </Link>
            <Link to="/shop/shirts" className="hero__tile hero__tile--a" tabIndex={-1}>
              <GarmentIllustration garment="shirt" color={COLORS.lightblue.hex} />
            </Link>
            <Link to="/shop/trousers" className="hero__tile hero__tile--b" tabIndex={-1}>
              <GarmentIllustration garment="trousers" color={COLORS.navy.hex} />
            </Link>
          </div>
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
            {CATEGORIES.map((category) => (
              <li key={category.slug}>
                <Link to={`/shop/${category.slug}`} className="category-tile">
                  <span className="category-tile__art">
                    <GarmentIllustration garment={category.garment} color={CATEGORY_TONES[category.slug]} />
                  </span>
                  <span className="category-tile__name">{pick(category, 'name')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="editorial">
        <div className="container editorial__grid">
          {EDITORIAL.map((item, index) => (
            <Link key={item.to} to={item.to} className="editorial-card" style={{ background: item.tone }}>
              <div className="editorial-card__art">
                <GarmentIllustration garment={item.garment} color={item.color} />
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
            {Object.entries(COLORS).map(([key, color]) => (
              <li key={key} className="palette__item">
                <span className="palette__chip" style={{ background: color.hex }} />
                <span className="palette__name">{pick(color, 'name')}</span>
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
