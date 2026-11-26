export type Lang = 'en' | 'fr'
export type Model = 'no19' | 'sauvage' | 'cream-jar' | 'shopping-bag'

export interface Product {
  slug: string
  model: Model
  brand: string
  name: Record<Lang, string>
  kind: Record<Lang, string>
  size: string
  price: number
  /** a soft wash behind its card, picked from the bottle */
  tint: string
  lede: Record<Lang, string>
  notes: Record<Lang, string>
  ritual: Record<Lang, string>
  facts: Record<Lang, [string, string]>
}

export const products: Product[] = [
  {
    slug: 'no19-eau-de-parfum',
    model: 'no19',
    brand: 'Chanel',
    name: { en: 'N°19 Eau de Parfum', fr: 'N°19 Eau de Parfum' },
    kind: { en: 'Green floral', fr: 'Floral vert' },
    size: '100 ml',
    price: 168,
    tint: '#e9e2d6',
    lede: {
      en: 'A green iris that refuses to be sweet. Cold at first, then powdery, then it stays on a scarf for two days.',
      fr: 'Un iris vert qui refuse d’être sucré. Froid au début, poudré ensuite, et il reste deux jours sur une écharpe.',
    },
    notes: { en: 'Galbanum, iris pallida, vetiver, oakmoss', fr: 'Galbanum, iris pallida, vétiver, mousse de chêne' },
    ritual: {
      en: 'Two sprays on the collarbone, one in the hair. It opens loud and settles within the hour, so wear it before you leave, not on the way.',
      fr: 'Deux vaporisations sur la clavicule, une dans les cheveux. L’ouverture est franche et se pose en une heure : à porter avant de sortir, pas en chemin.',
    },
    facts: { en: ['Family', 'Chypre, green'], fr: ['Famille', 'Chypré, vert'] },
  },
  {
    slug: 'sauvage-parfum',
    model: 'sauvage',
    brand: 'Dior',
    name: { en: 'Sauvage Parfum', fr: 'Sauvage Parfum' },
    kind: { en: 'Amber woods', fr: 'Bois ambrés' },
    size: '100 ml',
    price: 142,
    tint: '#dfe3e6',
    lede: {
      en: 'The parfum, not the cologne: mandarin up top, then a sandalwood that has been left in the sun.',
      fr: 'Le parfum, pas l’eau de toilette : de la mandarine en tête, puis un santal resté au soleil.',
    },
    notes: { en: 'Calabrian mandarin, sandalwood, tonka, olibanum', fr: 'Mandarine de Calabre, santal, tonka, oliban' },
    ritual: {
      en: 'Less than you think. One spray on the neck carries a room; two is a statement you will be asked about.',
      fr: 'Moins que vous ne pensez. Une vaporisation dans le cou remplit une pièce ; deux, et on vous posera la question.',
    },
    facts: { en: ['Family', 'Woody, amber'], fr: ['Famille', 'Boisé, ambré'] },
  },
  {
    slug: 'velvet-barrier-cream',
    model: 'cream-jar',
    brand: 'Sillage',
    name: { en: 'Velvet Barrier Cream', fr: 'Crème Barrière Velours' },
    kind: { en: 'Face cream', fr: 'Crème visage' },
    size: '50 ml',
    price: 64,
    tint: '#f1e2cf',
    lede: {
      en: 'Our own cream, made for skin that has had a long winter. Ceramides, squalane and nothing that smells of anything.',
      fr: 'Notre propre crème, pour les peaux qui sortent d’un long hiver. Céramides, squalane, et rien qui sente quoi que ce soit.',
    },
    notes: { en: 'Ceramide NP, squalane, panthenol, oat lipids', fr: 'Céramide NP, squalane, panthénol, lipides d’avoine' },
    ritual: {
      en: 'A pea-sized amount, warmed between two fingers and pressed in rather than rubbed. Morning and night, after anything watery.',
      fr: 'L’équivalent d’un petit pois, chauffé entre deux doigts et pressé plutôt que frotté. Matin et soir, après les textures aqueuses.',
    },
    facts: { en: ['Skin', 'Dry, reactive'], fr: ['Peau', 'Sèche, réactive'] },
  },
  {
    slug: 'the-discovery-bag',
    model: 'shopping-bag',
    brand: 'Sillage',
    name: { en: 'The Discovery Bag', fr: 'Le Sac Découverte' },
    kind: { en: 'Five minis, gift wrapped', fr: 'Cinq miniatures, emballées' },
    size: '5 × 7 ml',
    price: 85,
    tint: '#ead3cf',
    lede: {
      en: 'Five of our quietest bestsellers in travel sizes, folded into tissue and our cerise bag. The easiest present we know.',
      fr: 'Cinq de nos best-sellers les plus discrets en format voyage, plissés dans du papier de soie et notre sac cerise. Le cadeau le plus simple que l’on connaisse.',
    },
    notes: { en: 'Two fragrances, a cream, a serum, a balm', fr: 'Deux parfums, une crème, un sérum, un baume' },
    ritual: {
      en: 'Give it, or keep it in a drawer for the week you go away. Every mini is a full week of use.',
      fr: 'À offrir, ou à garder dans un tiroir pour la semaine où vous partez. Chaque miniature tient une semaine.',
    },
    facts: { en: ['Wrapping', 'Included, with a card'], fr: ['Emballage', 'Inclus, avec une carte'] },
  },
]

export const bySlug = (slug: string) => products.find(p => p.slug === slug)

const copy = {
  menu: { en: 'Menu', fr: 'Menu' },
  bagShort: { en: 'Bag', fr: 'Sac' },
  otherLang: { en: 'Français', fr: 'English' },
  homeHint: { en: 'The shelf, in focus', fr: 'L’étagère, au point' },
  editHint: { en: 'Four pieces, worn for a season', fr: 'Quatre pièces, portées une saison' },
  storyHint: { en: 'Why so few, and the credits', fr: 'Pourquoi si peu, et les crédits' },
  credits: { en: 'Credits & licences', fr: 'Crédits et licences' },
  turn: { en: 'Drag to turn', fr: 'Glisser pour tourner' },
  close: { en: 'Close', fr: 'Fermer' },
  home: { en: 'Home', fr: 'Accueil' },
  edit: { en: 'The Edit', fr: 'La Sélection' },
  story: { en: 'Our Story', fr: 'Notre Histoire' },
  bag: { en: 'Your bag', fr: 'Votre sac' },
  add: { en: 'Add to bag', fr: 'Ajouter au sac' },
  added: { en: 'In your bag', fr: 'Dans votre sac' },
  notes: { en: 'Notes', fr: 'Notes' },
  ritual: { en: 'How to wear it', fr: 'Le geste' },
  size: { en: 'Size', fr: 'Contenance' },
  others: { en: 'Also on the shelf', fr: 'Aussi sur l’étagère' },
  empty: { en: 'Nothing in here yet.', fr: 'Rien pour l’instant.' },
  total: { en: 'Total', fr: 'Total' },
  checkout: { en: 'Checkout', fr: 'Commander' },
  remove: { en: 'Remove', fr: 'Retirer' },
  concept: {
    en: 'A concept store built as a portfolio piece. Nothing here is for sale.',
    fr: 'Une boutique concept, faite pour un portfolio. Rien n’est à vendre ici.',
  },
  trail: {
    en: 'what stays in the room after you leave ~ chosen slowly, wrapped by hand ~ ',
    fr: 'ce qui reste dans la pièce après votre départ ~ choisi lentement, emballé à la main ~ ',
  },
  top: { en: 'Top', fr: 'Tête' },
  heart: { en: 'Heart', fr: 'Cœur' },
  base: { en: 'Base', fr: 'Fond' },
} satisfies Record<string, Record<Lang, string>>

export let lang: Lang = (localStorage.getItem('lang') as Lang) || (navigator.language.startsWith('fr') ? 'fr' : 'en')
export function setLang(l: Lang) {
  lang = l
  localStorage.setItem('lang', l)
  document.documentElement.lang = l
}
export const t = (k: keyof typeof copy) => copy[k][lang]
export const price = (n: number) => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
