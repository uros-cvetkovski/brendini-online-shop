const priceFormatter = new Intl.NumberFormat('sr-RS', { maximumFractionDigits: 0 })

export function formatPrice(amountRsd) {
  return `${priceFormatter.format(amountRsd)} RSD`
}

// Relative luminance of a #rrggbb colour, 0 (black) .. 1 (white).
export function luminance(hex) {
  const value = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(value.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function isLightColor(hex) {
  return luminance(hex) > 0.45
}
