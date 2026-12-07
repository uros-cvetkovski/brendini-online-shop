// Temporary mock data (Phase 1–2). Shape follows the planned database model
// (categories, products, product_colors, product_images, product_variants) so the API
// in Phase 3 can return the same structure.
//
// Product photos live in public/images/products/{slug}-{colorKey}.webp.
// In Phase 5 they move to Azure Blob Storage and are uploaded through the admin panel.

export const CATEGORIES = [
  { id: 1, slug: 't-shirts', group: 'tops', garment: 'tshirt', name_sr: 'Majice', name_en: 'T-Shirts' },
  { id: 2, slug: 'polo', group: 'tops', garment: 'polo', name_sr: 'Polo majice', name_en: 'Polo Shirts' },
  { id: 3, slug: 'shirts', group: 'tops', garment: 'shirt', name_sr: 'Košulje', name_en: 'Shirts' },
  { id: 4, slug: 'turtlenecks', group: 'tops', garment: 'turtleneck', name_sr: 'Rolke', name_en: 'Turtlenecks' },
  { id: 5, slug: 'quarter-zips', group: 'tops', garment: 'quarterzip', name_sr: 'Quarter-zip', name_en: 'Quarter-Zips' },
  { id: 6, slug: 'sweaters', group: 'tops', garment: 'sweater', name_sr: 'Džemperi', name_en: 'Sweaters' },
  { id: 10, slug: 'hoodies', group: 'tops', garment: 'sweater', name_sr: 'Duksevi', name_en: 'Hoodies' },
  { id: 7, slug: 'trousers', group: 'bottoms', garment: 'trousers', name_sr: 'Pantalone', name_en: 'Trousers' },
  { id: 8, slug: 'jeans', group: 'bottoms', garment: 'jeans', name_sr: 'Farmerke', name_en: 'Jeans' },
  { id: 9, slug: 'belts', group: 'accessories', garment: 'belt', name_sr: 'Kaiševi', name_en: 'Belts' },
]

export const CATEGORY_GROUPS = ['tops', 'bottoms', 'accessories']

export const COLORS = {
  white: { name_sr: 'Bela', name_en: 'White', hex: '#f4f2ee' },
  stone: { name_sr: 'Kamen', name_en: 'Stone', hex: '#d6d1c4' },
  beige: { name_sr: 'Bež', name_en: 'Beige', hex: '#cdb898' },
  chocolate: { name_sr: 'Čokoladna', name_en: 'Chocolate', hex: '#4a2f24' },
  red: { name_sr: 'Crvena', name_en: 'Red', hex: '#9b2433' },
  burgundy: { name_sr: 'Bordo', name_en: 'Burgundy', hex: '#5e1f2b' },
  olive: { name_sr: 'Maslinasta', name_en: 'Olive', hex: '#5b5e3f' },
  green: { name_sr: 'Tamnozelena', name_en: 'Forest Green', hex: '#2e4a3c' },
  indigo: { name_sr: 'Indigo', name_en: 'Indigo', hex: '#2c3a5a' },
  washed: { name_sr: 'Isprana plava', name_en: 'Washed Blue', hex: '#8aa5bf' },
  washedblack: { name_sr: 'Isprana crna', name_en: 'Washed Black', hex: '#3d3d40' },
  navy: { name_sr: 'Teget', name_en: 'Navy', hex: '#1f2a44' },
  grey: { name_sr: 'Siva', name_en: 'Grey', hex: '#8f8e8b' },
  charcoal: { name_sr: 'Antracit', name_en: 'Charcoal', hex: '#3b3b3d' },
  black: { name_sr: 'Crna', name_en: 'Black', hex: '#1c1c1c' },
}

const SIZES = {
  tops: ['S', 'M', 'L', 'XL', 'XXL'],
  bottoms: ['30', '31', '32', '33', '34', '36', '38'],
  belts: ['85', '90', '95', '100', '105'],
}

// All sizes in display order (used by the shop size filter).
export const SIZE_ORDER = [...SIZES.tops, ...SIZES.bottoms, ...SIZES.belts]

// Deterministic "random" stock so the data looks realistic but never changes.
function buildVariants(productId, colorIndex, sizes) {
  return sizes.map((size, i) => ({
    size,
    stock: (productId * 7 + colorIndex * 5 + i * 3) % 9,
  }))
}

// colors: list of colour keys; withPhotos: false for products that have no photos yet
// (they fall back to the SVG illustration).
function product({ id, slug, category, sizes, colors, withPhotos = true, ...rest }) {
  return {
    id,
    slug,
    categorySlug: category,
    sizeType: sizes,
    ...rest,
    colors: colors.map((key, index) => ({
      id: `${id}-${key}`,
      key,
      ...COLORS[key],
      images: withPhotos ? [`/images/products/${slug}-${key}.webp`] : [],
      variants: buildVariants(id, index, SIZES[sizes]),
    })),
  }
}

export const PRODUCTS = [
  product({
    id: 1, slug: 'essential-cotton-tee', category: 't-shirts', sizes: 'tops',
    name_sr: 'Pamučna majica Essential', name_en: 'Essential Cotton T-Shirt',
    description_sr: 'Majica od češljanog pamuka, srednje debljine, ravnog kroja sa okruglim izrezom.',
    description_en: 'Combed cotton T-shirt, mid-weight, regular fit with a crew neck.',
    price_rsd: 3490, featured: true, isNew: false,
    colors: ['white', 'black', 'navy', 'olive'],
  }),
  product({
    id: 2, slug: 'pique-polo', category: 'polo', sizes: 'tops',
    name_sr: 'Piqué polo majica', name_en: 'Piqué Polo Shirt',
    description_sr: 'Klasična polo majica od pamučnog piqué materijala sa dva dugmeta.',
    description_en: 'Classic cotton piqué polo with a two-button placket.',
    price_rsd: 5490, featured: true, isNew: false,
    colors: ['navy', 'white', 'burgundy', 'black'],
  }),
  product({
    id: 3, slug: 'oxford-shirt', category: 'shirts', sizes: 'tops',
    name_sr: 'Oksford košulja', name_en: 'Oxford Shirt',
    description_sr: 'Košulja od oksford pamuka sa button-down kragnom.',
    description_en: 'Cotton Oxford shirt with a button-down collar.',
    price_rsd: 6990, featured: true, isNew: false,
    colors: ['white', 'navy', 'black', 'red'],
  }),
  product({
    id: 4, slug: 'chino-trousers', category: 'trousers', sizes: 'bottoms',
    name_sr: 'Čino pantalone', name_en: 'Chino Trousers',
    description_sr: 'Pamučne čino pantalone sa malo elastina, suženog kroja.',
    description_en: 'Cotton chinos with a touch of stretch, tapered fit.',
    price_rsd: 7990, featured: true, isNew: false,
    colors: ['stone', 'black', 'grey'],
  }),
  product({
    id: 5, slug: 'slim-jeans', category: 'jeans', sizes: 'bottoms',
    name_sr: 'Slim farmerke', name_en: 'Slim Jeans',
    description_sr: 'Farmerke sa pet džepova od kvalitetnog denima, uskog kroja.',
    description_en: 'Five-pocket jeans in quality denim with a slim fit.',
    price_rsd: 8990, featured: false, isNew: true,
    colors: ['indigo', 'washed', 'washedblack'],
  }),
  product({
    id: 6, slug: 'cotton-turtleneck', category: 'turtlenecks', sizes: 'tops',
    name_sr: 'Pamučna rolka', name_en: 'Cotton Turtleneck',
    description_sr: 'Rolka od gustog, mekanog pamuka, malo opuštenijeg kroja.',
    description_en: 'Turtleneck in dense, soft cotton with a relaxed fit.',
    price_rsd: 6490, featured: true, isNew: true,
    colors: ['black', 'grey', 'white'],
  }),
  product({
    id: 7, slug: 'merino-quarter-zip', category: 'quarter-zips', sizes: 'tops',
    name_sr: 'Merino quarter-zip', name_en: 'Merino Quarter-Zip',
    description_sr: 'Rebrasto pleteni džemper od merino vune sa kraćim rajsferšlusom.',
    description_en: 'Rib-knit merino wool sweater with a quarter-length zip.',
    price_rsd: 10990, featured: true, isNew: true,
    colors: ['navy', 'grey', 'black', 'burgundy'],
  }),
  product({
    id: 8, slug: 'cotton-crewneck', category: 'sweaters', sizes: 'tops',
    name_sr: 'Pamučni džemper', name_en: 'Cotton Crewneck',
    description_sr: 'Džemper od mekanog pamuka sa okruglim izrezom i rebrastim završecima.',
    description_en: 'Soft cotton crewneck sweater with ribbed trims.',
    price_rsd: 7490, featured: true, isNew: false,
    colors: ['beige', 'green', 'charcoal', 'black'],
  }),
  product({
    id: 9, slug: 'cotton-hoodie', category: 'hoodies', sizes: 'tops',
    name_sr: 'Duks sa kapuljačom', name_en: 'Cotton Hoodie',
    description_sr: 'Duks od teškog pamuka sa kapuljačom i kengur džepom.',
    description_en: 'Heavyweight cotton hoodie with a kangaroo pocket.',
    price_rsd: 7990, featured: true, isNew: true,
    colors: ['grey', 'navy', 'olive', 'black'],
  }),
  product({
    id: 10, slug: 'leather-belt', category: 'belts', sizes: 'belts',
    name_sr: 'Kožni kaiš', name_en: 'Leather Belt',
    description_sr: 'Kaiš od prirodne kože sa mesinganom kopčom, širina 3,5 cm.',
    description_en: 'Full-grain leather belt with a brass buckle, 3.5 cm wide.',
    price_rsd: 4990, featured: false, isNew: false,
    colors: ['chocolate', 'black'],
  }),
]

// Campaign photos with models for the home page hero. Each look links to the main
// product the model is wearing.
export const LOOKS = [
  { id: 'burgundy-quarter-zip', image: '/images/looks/look-burgundy-quarter-zip.webp', product: 'merino-quarter-zip', color: 'burgundy' },
  { id: 'navy-polo', image: '/images/looks/look-navy-polo.webp', product: 'pique-polo', color: 'navy' },
  { id: 'black-quarter-zip', image: '/images/looks/look-black-quarter-zip.webp', product: 'merino-quarter-zip', color: 'black' },
  { id: 'burgundy-polo', image: '/images/looks/look-burgundy-polo.webp', product: 'pique-polo', color: 'burgundy' },
  { id: 'black-oxford', image: '/images/looks/look-black-oxford.webp', product: 'oxford-shirt', color: 'black' },
  { id: 'black-turtleneck', image: '/images/looks/look-black-turtleneck.webp', product: 'cotton-turtleneck', color: 'black' },
]

// Colours that at least one product comes in, in palette order.
export function usedColorKeys() {
  const used = new Set(PRODUCTS.flatMap((p) => p.colors.map((c) => c.key)))
  return Object.keys(COLORS).filter((key) => used.has(key))
}

export function getCategory(slug) {
  return CATEGORIES.find((c) => c.slug === slug)
}

export function getProduct(slug) {
  return PRODUCTS.find((p) => p.slug === slug)
}

export function garmentFor(product) {
  return getCategory(product.categorySlug)?.garment ?? 'tshirt'
}

// Image for a given product slug + colour key (used for home page visuals).
export function productImage(slug, colorKey) {
  return getProduct(slug)?.colors.find((c) => c.key === colorKey)?.images[0] ?? null
}
