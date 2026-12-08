// Fixed site content that is not stored in the database.
// Products, categories, colours, photos and stock come from the API (GET /api/catalog).

// Menu groups, in display order (each category in the database has one of these).
export const CATEGORY_GROUPS = ['tops', 'bottoms', 'accessories']

// All sizes in display order (used by the shop size filter).
export const SIZE_ORDER = ['S', 'M', 'L', 'XL', 'XXL', '30', '31', '32', '33', '34', '36', '38', '85', '90', '95', '100', '105']

// Campaign photos with models for the home page hero. Each look links to the product
// (slug) and colour the model is wearing.
export const LOOKS = [
  { id: 'burgundy-quarter-zip', image: '/images/looks/look-burgundy-quarter-zip.webp', product: 'merino-quarter-zip', color: 'burgundy' },
  { id: 'navy-polo', image: '/images/looks/look-navy-polo.webp', product: 'pique-polo', color: 'navy' },
  { id: 'black-quarter-zip', image: '/images/looks/look-black-quarter-zip.webp', product: 'merino-quarter-zip', color: 'black' },
  { id: 'burgundy-polo', image: '/images/looks/look-burgundy-polo.webp', product: 'pique-polo', color: 'burgundy' },
  { id: 'black-oxford', image: '/images/looks/look-black-oxford.webp', product: 'oxford-shirt', color: 'black' },
  { id: 'black-turtleneck', image: '/images/looks/look-black-turtleneck.webp', product: 'cotton-turtleneck', color: 'black' },
]

// Which product photo represents each category on the home page
// (a category without a matching product falls back to an illustration).
export const CATEGORY_COVERS = {
  't-shirts': ['essential-cotton-tee', 'navy'],
  polo: ['pique-polo', 'burgundy'],
  shirts: ['oxford-shirt', 'white'],
  turtlenecks: ['cotton-turtleneck', 'black'],
  'quarter-zips': ['merino-quarter-zip', 'grey'],
  sweaters: ['cotton-crewneck', 'beige'],
  hoodies: ['cotton-hoodie', 'olive'],
  trousers: ['chino-trousers', 'stone'],
  jeans: ['slim-jeans', 'indigo'],
  belts: ['leather-belt', 'chocolate'],
}

// Photos for the two editorial blocks and the mega menu promo.
export const EDITORIAL = [
  { to: '/shop/sweaters', product: 'cotton-crewneck', color: 'green' },
  { to: '/shop/trousers', product: 'chino-trousers', color: 'black' },
]
export const MEGA_PROMO = { to: '/shop/quarter-zips', product: 'merino-quarter-zip', color: 'grey' }
