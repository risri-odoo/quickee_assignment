// Product catalogue. Plain data only, no React and no state.
// Brands and model names are made up for this mock store.

export const CATEGORIES = ['Runners', 'High-tops', 'Court', 'Slip-ons'] as const
export type Category = (typeof CATEGORIES)[number]

export type Product = {
  id: string
  brand: string
  name: string
  category: Category
  price: number // what the customer pays, in whole rupees
  mrp: number // printed maximum retail price, in whole rupees
  variants: {
    sizes: string[]
    colours: string[]
  }
  image: string
}

// The two choices a shopper makes for one product.
export type Variant = { size: string; colour: string }

// Discount % is derived from price and MRP, not stored, so the two numbers can never disagree.
export function discountPercent(product: Pick<Product, 'price' | 'mrp'>): number {
  if (product.mrp <= 0 || product.price >= product.mrp) return 0
  return Math.round(((product.mrp - product.price) / product.mrp) * 100)
}

// Small helper so every image URL asks Unsplash for the same size/crop.
const img = (photoId: string) =>
  `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=600&h=600&q=70`

const UK_SIZES = ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11']

export const PRODUCTS: Product[] = [
  {
    id: 'kb-dash-84',
    brand: 'Kickback',
    name: "Dash '84 Runner",
    category: 'Runners',
    price: 3499,
    mrp: 4999,
    variants: { sizes: UK_SIZES, colours: ['Tomato Red', 'Bone White'] },
    image: img('1658043521416-3b0362b7e4d6'),
  },
  {
    id: 'vc-paceline-77',
    brand: 'Velo Club',
    name: 'Paceline 77',
    category: 'Runners',
    price: 4299,
    mrp: 5499,
    variants: { sizes: UK_SIZES, colours: ['Grey Suede', 'Navy'] },
    image: img('1584369662616-c024e16f2ae9'),
  },
  {
    id: 'oc-court-classic',
    brand: 'Old Court',
    name: 'Court Classic Lo',
    category: 'Court',
    price: 2799,
    mrp: 3999,
    variants: { sizes: UK_SIZES, colours: ['Chalk', 'Chalk / Green'] },
    image: img('1727061180303-d91cdeca6f9c'),
  },
  {
    id: 'ar-skyline-hi',
    brand: 'Arcade',
    name: 'Skyline Hi',
    category: 'High-tops',
    price: 5999,
    mrp: 7499,
    variants: { sizes: UK_SIZES, colours: ['Black / White', 'Varsity Red'] },
    image: img('1562105962-2fbaaf107fe3'),
  },
  {
    id: 'tc-easy-rider',
    brand: 'Tread Co.',
    name: 'Easy Rider Slip',
    category: 'Slip-ons',
    price: 1899,
    mrp: 2499,
    variants: { sizes: UK_SIZES, colours: ['Checkerboard', 'Off Black'] },
    image: img('1631087606988-a6be38fccaf6'),
  },
  {
    id: 'kb-marathon-og',
    brand: 'Kickback',
    name: 'Marathon OG',
    category: 'Runners',
    price: 6499,
    mrp: 8999,
    variants: { sizes: UK_SIZES, colours: ['Sail / Orange', 'Triple Black'] },
    image: img('1616995794934-357fdf495fd1'),
  },
  {
    id: 'ar-ballroom-hi',
    brand: 'Arcade',
    name: 'Ballroom Hi',
    category: 'High-tops',
    price: 4799,
    mrp: 5999,
    variants: { sizes: UK_SIZES, colours: ['Cream Canvas', 'Washed Black'] },
    image: img('1616466583731-6cfe6d117b1b'),
  },
  {
    id: 'oc-terrace-gum',
    brand: 'Old Court',
    name: 'Terrace Gum',
    category: 'Court',
    price: 3299,
    mrp: 3999,
    variants: { sizes: UK_SIZES, colours: ['White / Gum', 'Forest / Gum'] },
    image: img('1620989928625-08536e746255'),
  },
  {
    id: 'vc-sunday-jogger',
    brand: 'Velo Club',
    name: 'Sunday Jogger',
    category: 'Runners',
    price: 2499,
    mrp: 4499,
    variants: { sizes: UK_SIZES, colours: ['Sky Blue', 'Lilac'] },
    image: img('1560769629-975ec94e6a86'),
  },
  {
    id: 'tc-checker-slip',
    brand: 'Tread Co.',
    name: 'Checker Slip Pro',
    category: 'Slip-ons',
    price: 2299,
    mrp: 2999,
    variants: { sizes: UK_SIZES, colours: ['Black / White', 'Mustard'] },
    image: img('1598342990854-b3f9742c9e49'),
  },
  {
    id: 'ar-hardwood-hi',
    brand: 'Arcade',
    name: 'Hardwood Hi',
    category: 'High-tops',
    price: 8499,
    mrp: 10999,
    variants: { sizes: UK_SIZES, colours: ['Royal / White', 'Bred'] },
    image: img('1645165113570-1f6ea64bee3e'),
  },
  {
    id: 'oc-lobby-lo',
    brand: 'Old Court',
    name: 'Lobby Lo',
    category: 'Court',
    price: 3999,
    mrp: 4299,
    variants: { sizes: UK_SIZES, colours: ['Triple White', 'Bone'] },
    image: img('1586556694812-fdae68467216'),
  },
  {
    id: 'kb-waffle-trainer',
    brand: 'Kickback',
    name: 'Waffle Trainer',
    category: 'Runners',
    price: 5299,
    mrp: 6999,
    variants: { sizes: UK_SIZES, colours: ['Orange / Blue', 'Sand'] },
    image: img('1584609226397-de5612afdfea'),
  },
  {
    id: 'tc-loafer-deck',
    brand: 'Tread Co.',
    name: 'Deck Loafer',
    category: 'Slip-ons',
    price: 1499,
    mrp: 1999,
    variants: { sizes: UK_SIZES, colours: ['Denim', 'Olive'] },
    image: img('1565953198075-db265882ee68'),
  },
  {
    // Deliberately under ₹999, so the ₹49 delivery fee can actually be seen in the bag.
    id: 'tc-canvas-lite',
    brand: 'Tread Co.',
    name: 'Canvas Slip Lite',
    category: 'Slip-ons',
    price: 799,
    mrp: 1299,
    variants: { sizes: UK_SIZES, colours: ['Natural', 'Charcoal'] },
    image: img('1649920566440-eb5678255340'),
  },
]

// Derived list for the brand filter, so adding a product with a new brand needs no other change.
export const BRANDS: string[] = [...new Set(PRODUCTS.map((p) => p.brand))].sort()

// Lookup used by the bag: the bag stores only ids, prices always come from here.
export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id)
}
