// Temporary mock data (Phase 1–2). Shape follows the planned database model
// (categories, products, product_colors, product_variants) so the API in Phase 3
// can return the same structure.

export const CATEGORIES = [
  { id: 1, slug: 't-shirts', group: 'tops', garment: 'tshirt', name_sr: 'Majice', name_en: 'T-Shirts' },
  { id: 2, slug: 'polo', group: 'tops', garment: 'polo', name_sr: 'Polo majice', name_en: 'Polo Shirts' },
  { id: 3, slug: 'shirts', group: 'tops', garment: 'shirt', name_sr: 'Košulje', name_en: 'Shirts' },
  { id: 4, slug: 'turtlenecks', group: 'tops', garment: 'turtleneck', name_sr: 'Rolke', name_en: 'Turtlenecks' },
  { id: 5, slug: 'quarter-zips', group: 'tops', garment: 'quarterzip', name_sr: 'Quarter-zip', name_en: 'Quarter-Zips' },
  { id: 6, slug: 'sweaters', group: 'tops', garment: 'sweater', name_sr: 'Džemperi', name_en: 'Sweaters' },
  { id: 7, slug: 'trousers', group: 'bottoms', garment: 'trousers', name_sr: 'Pantalone', name_en: 'Trousers' },
  { id: 8, slug: 'jeans', group: 'bottoms', garment: 'jeans', name_sr: 'Farmerke', name_en: 'Jeans' },
  { id: 9, slug: 'belts', group: 'accessories', garment: 'belt', name_sr: 'Kaiševi', name_en: 'Belts' },
]

export const CATEGORY_GROUPS = ['tops', 'bottoms', 'accessories']

export const COLORS = {
  white: { name_sr: 'Bela', name_en: 'White', hex: '#f4f2ee' },
  ecru: { name_sr: 'Ekru', name_en: 'Ecru', hex: '#e8dfcc' },
  beige: { name_sr: 'Bež', name_en: 'Beige', hex: '#d3c4ab' },
  camel: { name_sr: 'Kamel', name_en: 'Camel', hex: '#b08655' },
  chocolate: { name_sr: 'Čokoladna', name_en: 'Chocolate', hex: '#4a3326' },
  burgundy: { name_sr: 'Bordo', name_en: 'Burgundy', hex: '#5e1f2b' },
  olive: { name_sr: 'Maslinasta', name_en: 'Olive', hex: '#5b5e3f' },
  lightblue: { name_sr: 'Svetloplava', name_en: 'Light Blue', hex: '#b9cbe0' },
  washed: { name_sr: 'Isprana plava', name_en: 'Washed Blue', hex: '#6d84a6' },
  indigo: { name_sr: 'Indigo', name_en: 'Indigo', hex: '#2c3a5a' },
  navy: { name_sr: 'Teget', name_en: 'Navy', hex: '#1f2a44' },
  grey: { name_sr: 'Sivi melanž', name_en: 'Grey Melange', hex: '#9b9a97' },
  charcoal: { name_sr: 'Antracit', name_en: 'Charcoal', hex: '#3b3b3d' },
  black: { name_sr: 'Crna', name_en: 'Black', hex: '#1c1c1c' },
}

const SIZES = {
  tops: ['S', 'M', 'L', 'XL', 'XXL'],
  bottoms: ['30', '31', '32', '33', '34', '36', '38'],
  belts: ['85', '90', '95', '100', '105'],
}

// Deterministic "random" stock so the data looks realistic but never changes.
function buildVariants(productId, colorIndex, sizes) {
  return sizes.map((size, i) => ({
    size,
    stock: (productId * 7 + colorIndex * 5 + i * 3) % 9,
  }))
}

function product({ id, slug, category, sizes, colors, ...rest }) {
  return {
    id,
    slug,
    categorySlug: category,
    ...rest,
    colors: colors.map((key, index) => ({
      id: `${id}-${key}`,
      key,
      ...COLORS[key],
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
    colors: ['white', 'black', 'navy', 'grey', 'olive'],
  }),
  product({
    id: 2, slug: 'heavyweight-tee', category: 't-shirts', sizes: 'tops',
    name_sr: 'Majica od teškog pamuka', name_en: 'Heavyweight T-Shirt',
    description_sr: 'Gust pamučni džersej koji drži formu, malo širi kroj.',
    description_en: 'Dense cotton jersey that holds its shape, relaxed fit.',
    price_rsd: 3990, featured: false, isNew: true,
    colors: ['ecru', 'chocolate', 'black'],
  }),
  product({
    id: 3, slug: 'pique-polo', category: 'polo', sizes: 'tops',
    name_sr: 'Piqué polo majica', name_en: 'Piqué Polo Shirt',
    description_sr: 'Klasična polo majica od pamučnog piqué materijala sa dva dugmeta.',
    description_en: 'Classic cotton piqué polo with a two-button placket.',
    price_rsd: 5490, featured: true, isNew: false,
    colors: ['navy', 'white', 'burgundy', 'beige'],
  }),
  product({
    id: 4, slug: 'knitted-polo', category: 'polo', sizes: 'tops',
    name_sr: 'Pletena polo majica', name_en: 'Knitted Polo',
    description_sr: 'Fino pletena polo majica od pamuka i svile, mekana i lagana.',
    description_en: 'Fine-knit cotton and silk polo, soft and lightweight.',
    price_rsd: 8990, featured: false, isNew: true,
    colors: ['camel', 'ecru', 'navy'],
  }),
  product({
    id: 5, slug: 'oxford-shirt', category: 'shirts', sizes: 'tops',
    name_sr: 'Oksford košulja', name_en: 'Oxford Shirt',
    description_sr: 'Košulja od oksford pamuka sa button-down kragnom.',
    description_en: 'Cotton Oxford shirt with a button-down collar.',
    price_rsd: 6990, featured: true, isNew: false,
    colors: ['lightblue', 'white'],
  }),
  product({
    id: 6, slug: 'poplin-shirt', category: 'shirts', sizes: 'tops',
    name_sr: 'Poplin košulja', name_en: 'Poplin Shirt',
    description_sr: 'Glatka poplin košulja sa klasičnom kragnom, za posao i svečane prilike.',
    description_en: 'Crisp poplin shirt with a classic collar, for work and occasions.',
    price_rsd: 6490, featured: false, isNew: false,
    colors: ['white', 'lightblue', 'black'],
  }),
  product({
    id: 7, slug: 'chino-trousers', category: 'trousers', sizes: 'bottoms',
    name_sr: 'Čino pantalone', name_en: 'Chino Trousers',
    description_sr: 'Pamučne čino pantalone sa malo elastina, suženog kroja.',
    description_en: 'Cotton chinos with a touch of stretch, tapered fit.',
    price_rsd: 7990, featured: true, isNew: false,
    colors: ['beige', 'navy', 'olive'],
  }),
  product({
    id: 8, slug: 'wool-trousers', category: 'trousers', sizes: 'bottoms',
    name_sr: 'Vunene pantalone', name_en: 'Wool Trousers',
    description_sr: 'Pantalone od vunenog flanela sa peglom, ravnog kroja.',
    description_en: 'Wool flannel trousers with a pressed crease, straight fit.',
    price_rsd: 12990, featured: false, isNew: false,
    colors: ['charcoal', 'camel', 'grey'],
  }),
  product({
    id: 9, slug: 'slim-jeans', category: 'jeans', sizes: 'bottoms',
    name_sr: 'Slim farmerke', name_en: 'Slim Jeans',
    description_sr: 'Farmerke od japanskog denima, uskog kroja.',
    description_en: 'Japanese denim jeans with a slim fit.',
    price_rsd: 8990, featured: false, isNew: false,
    colors: ['indigo', 'black'],
  }),
  product({
    id: 10, slug: 'straight-jeans', category: 'jeans', sizes: 'bottoms',
    name_sr: 'Straight farmerke', name_en: 'Straight Jeans',
    description_sr: 'Klasične farmerke ravnog kroja od čvrstog denima.',
    description_en: 'Classic straight-leg jeans in rigid denim.',
    price_rsd: 8990, featured: false, isNew: true,
    colors: ['washed', 'indigo', 'ecru'],
  }),
  product({
    id: 11, slug: 'merino-turtleneck', category: 'turtlenecks', sizes: 'tops',
    name_sr: 'Rolka od merino vune', name_en: 'Merino Turtleneck',
    description_sr: 'Fino pletena rolka od ekstra fine merino vune.',
    description_en: 'Fine-gauge turtleneck in extra-fine merino wool.',
    price_rsd: 9990, featured: true, isNew: true,
    colors: ['black', 'camel', 'ecru', 'navy'],
  }),
  product({
    id: 12, slug: 'merino-quarter-zip', category: 'quarter-zips', sizes: 'tops',
    name_sr: 'Merino quarter-zip', name_en: 'Merino Quarter-Zip',
    description_sr: 'Džemper sa kraćim rajsferšlusom od merino vune.',
    description_en: 'Merino wool sweater with a quarter-length zip.',
    price_rsd: 10990, featured: true, isNew: true,
    colors: ['navy', 'grey', 'chocolate', 'camel'],
  }),
  product({
    id: 13, slug: 'cotton-quarter-zip', category: 'quarter-zips', sizes: 'tops',
    name_sr: 'Pamučni quarter-zip', name_en: 'Cotton Quarter-Zip',
    description_sr: 'Pleteni pamučni quarter-zip za svaki dan.',
    description_en: 'Knitted cotton quarter-zip for every day.',
    price_rsd: 7990, featured: false, isNew: false,
    colors: ['olive', 'ecru', 'navy'],
  }),
  product({
    id: 14, slug: 'cashmere-blend-crewneck', category: 'sweaters', sizes: 'tops',
    name_sr: 'Džemper od kašmira', name_en: 'Cashmere-Blend Crewneck',
    description_sr: 'Džemper sa okruglim izrezom od mešavine vune i kašmira.',
    description_en: 'Crewneck sweater in a wool and cashmere blend.',
    price_rsd: 14990, featured: true, isNew: false,
    colors: ['grey', 'beige', 'burgundy', 'navy'],
  }),
  product({
    id: 15, slug: 'cable-knit-sweater', category: 'sweaters', sizes: 'tops',
    name_sr: 'Pleteni džemper', name_en: 'Cable-Knit Sweater',
    description_sr: 'Topli džemper sa pletenicama od jagnjeće vune.',
    description_en: 'Warm cable-knit sweater in lambswool.',
    price_rsd: 11990, featured: false, isNew: false,
    colors: ['ecru', 'olive'],
  }),
  product({
    id: 16, slug: 'leather-belt', category: 'belts', sizes: 'belts',
    name_sr: 'Kožni kaiš', name_en: 'Leather Belt',
    description_sr: 'Kaiš od prirodne kože sa mat metalnom kopčom, širina 3,5 cm.',
    description_en: 'Full-grain leather belt with a matte metal buckle, 3.5 cm wide.',
    price_rsd: 4990, featured: true, isNew: false,
    colors: ['black', 'chocolate'],
  }),
  product({
    id: 17, slug: 'suede-belt', category: 'belts', sizes: 'belts',
    name_sr: 'Kaiš od brušene kože', name_en: 'Suede Belt',
    description_sr: 'Kaiš od brušene kože, mekan na dodir, širina 3 cm.',
    description_en: 'Soft suede belt, 3 cm wide.',
    price_rsd: 5490, featured: false, isNew: true,
    colors: ['camel', 'chocolate'],
  }),
]

export function getCategory(slug) {
  return CATEGORIES.find((c) => c.slug === slug)
}

export function getProduct(slug) {
  return PRODUCTS.find((p) => p.slug === slug)
}

export function garmentFor(product) {
  return getCategory(product.categorySlug)?.garment ?? 'tshirt'
}
