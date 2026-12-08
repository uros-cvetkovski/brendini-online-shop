import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'
import { useCatalog } from '../catalog/CatalogContext.jsx'
import { LOOKS } from '../data/siteContent.js'
import { ArrowIcon } from './Icons.jsx'
import './HeroLookbook.css'

const SLIDE_MS = 5500
// The large tile rotates through these looks; the two small tiles stay fixed.
const SLIDES = LOOKS.slice(0, 4)
const SIDE = LOOKS.slice(4, 6)

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

function LookLink({ look, active = true, eager = false }) {
  const { pick } = useI18n()
  const { getProduct, colors } = useCatalog()
  const product = getProduct(look.product)
  const label = [pick(product, 'name'), pick(colors[look.color], 'name')].filter(Boolean).join(' · ')

  return (
    <Link
      to={`/product/${look.product}?color=${look.color}`}
      className={`look${active ? ' is-active' : ''}`}
      tabIndex={active ? 0 : -1}
      aria-hidden={!active}
    >
      <img
        className="look__img"
        src={look.image}
        alt={label}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      <span className="look__caption">
        {label} <ArrowIcon />
      </span>
    </Link>
  )
}

export default function HeroLookbook() {
  const { t } = useI18n()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || prefersReducedMotion()) return undefined
    const timer = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), SLIDE_MS)
    return () => clearInterval(timer)
  }, [paused])

  return (
    <div className="hero__visual">
      <div
        className="hero__tile hero__tile--main"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {SLIDES.map((look, i) => (
          <LookLink key={look.id} look={look} active={i === index} eager={i === 0} />
        ))}
        <div className="look__dots" role="group" aria-label={t('home.looks')}>
          {SLIDES.map((look, i) => (
            <button
              key={look.id}
              type="button"
              className={i === index ? 'is-active' : ''}
              aria-label={t('home.lookN', { n: i + 1 })}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </div>
      {SIDE.map((look, i) => (
        <div key={look.id} className={`hero__tile hero__tile--${i === 0 ? 'a' : 'b'}`}>
          <LookLink look={look} eager />
        </div>
      ))}
    </div>
  )
}
