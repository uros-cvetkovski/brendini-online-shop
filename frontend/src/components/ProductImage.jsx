import GarmentIllustration from './GarmentIllustration.jsx'
import './ProductImage.css'

// Shows the product photo when there is one, otherwise the SVG illustration.
export default function ProductImage({ src, garment, color, alt = '', className = '', eager = false }) {
  if (src) {
    return (
      <img
        className={`product-image ${className}`}
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        width="900"
        height="1200"
      />
    )
  }
  return (
    <span className={`product-image product-image--art ${className}`}>
      <GarmentIllustration garment={garment} color={color} title={alt || undefined} />
    </span>
  )
}
