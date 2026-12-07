export type CategoryFilter = 'All' | 'Skincare' | 'Lip & Cheek' | 'Base & SPF' | 'Gift Sets';

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  swatchHex?: string;
}

export interface Product {
  id: string;
  name: string;
  koreanName: string;
  category: Exclude<CategoryFilter, 'All'>;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  volumeLabel: string;
  rating: number;
  reviewCount: number;
  noteTag?: string;
  skinTypes: string;
  keyBotanicals: string[];
  ingredients: string;
  variants: ProductVariant[];
}

export interface RitualStep {
  stepNumber: string;
  stepTitle: string;
  timing: string;
  technique: string;
  textureNote: string;
  productId: string;
}

export const PRODUCTS: Product[] = [
  {
    id: 'blossom-hydro-serum',
    name: 'Blossom Hydro-Glow Serum',
    koreanName: '수분 보습 세럼',
    category: 'Skincare',
    tagline: 'Weightless fermented rice & cherry blossom hydration',
    description:
      'A silky, non-sticky glass-skin essence serum formulated with 68% fermented rice water, cherry blossom extract, and 2% niacinamide to brighten dullness and calm redness.',
    image: '/src/assets/images/product_rice_glow_serum_1796673616281.jpg',
    imageAlt: 'Pastel pink frosted glass Blossom Hydro-Glow Serum dropper bottle on blush porcelain pedestal',
    volumeLabel: '50 ml · 1.7 fl oz',
    rating: 4.9,
    reviewCount: 418,
    noteTag: 'Bestseller',
    skinTypes: 'All skin types · Sensitive safe',
    keyBotanicals: ['68% Rice Ferment', 'Sakura Extract', '2% Niacinamide', 'Plant Squalane'],
    ingredients:
      'Oryza Sativa (Rice) Bran Water, Prunus Serrulata Flower Extract, Glycerin, Niacinamide, Butylene Glycol, Squalane, Sodium Hyaluronate, Panthenol, Centella Asiatica Extract.',
    variants: [
      { id: '50ml', label: '50 ml Full', price: 28 },
      { id: '30ml', label: '30 ml Travel', price: 22 },
    ],
  },
  {
    id: 'dewy-cherry-lip-tint',
    name: 'Dewy Cherry Lip Glaze',
    koreanName: '체리 로지 글로우 틴트',
    category: 'Lip & Cheek',
    tagline: 'Tanghulu-shine serum tint that stains softly without stickiness',
    description:
      'Coats lips in a cushiony sugar-glaze sheen infused with rosehip oil and camellia seed. Leaves behind an even, buildable watercolor tint that lasts through iced lattes.',
    image: '/src/assets/images/product_velvet_lip_tint_1796673616915.jpg',
    imageAlt: 'Two pastel pink and cherry rose Dewy Cherry Lip Glaze tubes beside a glossy strawberry swatch',
    volumeLabel: '4.5 g · 0.16 oz',
    rating: 4.9,
    reviewCount: 612,
    noteTag: 'Viral in Seoul',
    skinTypes: 'Buildable gloss · Lip & cheek safe',
    keyBotanicals: ['Rosehip Seed Oil', 'Camellia Japonica', 'Vitamin E', 'Cherry Extract'],
    ingredients:
      'Diisostearyl Malate, Bis-Diglyceryl Polyacyladipate-2, Aqua, Rosa Canina Fruit Oil, Camellia Japonica Seed Oil, Prunus Avium Fruit Extract, Tocopherol, CI 15850.',
    variants: [
      { id: 'pastel-pink', label: 'Pastel Pink', price: 18, swatchHex: '#F0A4BC' },
      { id: 'cherry-rose', label: 'Cherry Rose', price: 18, swatchHex: '#CF456B' },
      { id: 'peach-jelly', label: 'Peach Jelly', price: 18, swatchHex: '#F08B7B' },
      { id: 'berry-milk', label: 'Berry Milk', price: 18, swatchHex: '#B64670' },
    ],
  },
  {
    id: 'moist-berry-cloud-cream',
    name: 'Moist-Berry Cloud Cream',
    koreanName: '스트로베리 클라우드 크림',
    category: 'Skincare',
    tagline: 'Whipped strawberry-milk ceramide gel that seals in bounce',
    description:
      'An airy, meringue-soft moisturizer enriched with fermented berry complex, 5-layer ceramides, and soothing centella to cushion the moisture barrier overnight and under makeup.',
    image: '/src/assets/images/product_cloud_moisturizer_1796673617328.jpg',
    imageAlt: 'Open pastel pink matte jar of Moist-Berry Cloud Cream showing whipped strawberry-milk swirl texture',
    volumeLabel: '50 ml · 1.69 fl oz',
    rating: 4.8,
    reviewCount: 294,
    skinTypes: 'Dry, combo & redness-prone',
    keyBotanicals: ['5-Ceramide Complex', 'Strawberry Milk', 'Centella Asiatica', 'Panthenol'],
    ingredients:
      'Aqua, Propanediol, Fragaria Chiloensis Fruit Extract, Ceramide NP, Ceramide AP, Ceramide EOP, Madecassoside, Panthenol, Betaine, Hydrogenated Lecithin.',
    variants: [
      { id: 'jar-50ml', label: '50 ml Matte Jar', price: 32 },
      { id: 'refill-pod', label: '50 ml Refill Pod', price: 26 },
    ],
  },
  {
    id: 'luna-dew-pearl-cushion',
    name: 'Seoul Dew Glow Cushion',
    koreanName: '펄 글로우 쿠션',
    category: 'Base & SPF',
    tagline: 'Breathable satin-pearl cushion with ruby puff & skincare serum base',
    description:
      'Weightless medium-buildable coverage suspended in 62% hydrating essence. Soft-focus mineral pearl pigments blur pores while leaving a fresh, lit-from-within blush glow.',
    image: '/src/assets/images/product_cherry_cushion_1796673617466.jpg',
    imageAlt: 'Pearlized pastel pink Seoul Dew Glow Cushion compact opened with plush pink puff on rose quartz',
    volumeLabel: '15 g + Refill',
    rating: 4.9,
    reviewCount: 505,
    noteTag: 'Includes Refill',
    skinTypes: 'SPF 50+ PA++++ · Non-comedogenic',
    keyBotanicals: ['Pearl Extract', 'Hyaluronic Acid', 'Centella Water', 'Niacinamide'],
    ingredients:
      'Aqua, Titanium Dioxide, Cyclopentasiloxane, Centella Asiatica Leaf Water, Pearl Extract, Niacinamide, Sodium Hyaluronate, Adenosine, Iron Oxides.',
    variants: [
      { id: '19-porcelain', label: '19 Porcelain Milk', price: 36, swatchHex: '#FBE8DE' },
      { id: '21-rose-ivory', label: '21 Rose Ivory', price: 36, swatchHex: '#F3D4C8' },
      { id: '23-warm-honey', label: '23 Warm Honey', price: 36, swatchHex: '#E3B9A3' },
      { id: '25-amber-glow', label: '25 Amber Glow', price: 36, swatchHex: '#C79277' },
    ],
  },
  {
    id: 'peach-daily-sun-milk',
    name: 'Peach Sun Milk + Heart Balm',
    koreanName: '피치 선밀크 & 하트 밤',
    category: 'Base & SPF',
    tagline: 'Zero-white-cast probiotic sun milk paired with a heart-shaped lip & cheek stick',
    description:
      'Our airy peach-milk UV lotion dries down velvety-dewy with zero pilling under makeup, paired with a pocket-sized heart-molded tinted peach balm for rosy cheeks on the go.',
    image: '/src/assets/images/product_peach_sun_milk_1796673618408.jpg',
    imageAlt: 'Pastel peach-pink Daily Sun Milk bottle beside a miniature heart-shaped tinted pink balm stick',
    volumeLabel: '50 ml + 1.5 g',
    rating: 4.9,
    reviewCount: 389,
    noteTag: 'Cute Duo',
    skinTypes: 'Zero white cast · Sensitive eyes safe',
    keyBotanicals: ['Peach Blossom', 'Lactobacillus Ferment', 'Shea Butter', 'SPF 50+ PA++++'],
    ingredients:
      'Aqua, Dibutyl Adipate, Propanediol, Prunus Persica (Peach) Flower Extract, Lactobacillus Ferment, Butyrospermum Parkii Butter, Ethylhexyl Triazone, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine.',
    variants: [
      { id: 'duo-set', label: 'Sun Milk + Heart Balm', price: 26 },
      { id: 'sun-milk-only', label: 'Sun Milk 50 ml Only', price: 19 },
    ],
  },
  {
    id: 'seoul-pink-atelier-set',
    name: 'Seoul Pink Atelier 4-Piece Set',
    koreanName: '서울 핑크 아틀리에 세트',
    category: 'Gift Sets',
    tagline: 'All four pink atelier icons boxed with sakura tissue & satin ribbon',
    description:
      'The complete morning glass-skin routine in one keepsake pastel gift box: Blossom Hydro-Glow Serum (30 ml), Moist-Berry Cloud Cream (50 ml), Dew Glow Cushion, and Dewy Cherry Lip Glaze.',
    image: '/src/assets/images/hero_pink_kbeauty_1796673616405.jpg',
    imageAlt: 'Complete Seoul Pink Atelier four-piece skincare and makeup set on blush travertine with cherry blossoms',
    volumeLabel: '4 Full-Size Icons',
    rating: 5.0,
    reviewCount: 164,
    noteTag: 'Save $16',
    skinTypes: 'Gift wrapped · Free express shipping',
    keyBotanicals: ['Rice Ferment', '5-Ceramides', 'Pearl Cushion', 'Cherry Lip Oil'],
    ingredients:
      'Includes full ingredient cards inside the ribbon box for Blossom Hydro-Glow Serum, Moist-Berry Cloud Cream, Seoul Dew Glow Cushion (Shade 21 Rose Ivory), and Dewy Cherry Lip Glaze (Cherry Rose).',
    variants: [
      { id: 'ribbon-box', label: 'Classic Ribbon Box', price: 78 },
      { id: 'with-silk-pouch', label: 'Box + Quilted Pink Pouch', price: 86 },
    ],
  },
];

export const RITUAL_STEPS: RitualStep[] = [
  {
    stepNumber: '01',
    stepTitle: 'Drench & Brighten',
    timing: '30 seconds · Damp skin',
    technique:
      'Press 3 drops of Blossom Hydro-Glow Serum into slightly damp cheeks using warm palms so fermented rice water absorbs deeper.',
    textureNote: 'Watery silk essence · Zero tackiness',
    productId: 'blossom-hydro-serum',
  },
  {
    stepNumber: '02',
    stepTitle: 'Cloud Cushion Seal',
    timing: '45 seconds · Morning & Night',
    technique:
      'Smooth a pearl-sized scoop of Moist-Berry Cloud Cream from the center of the face outward to lock hydration behind 5 ceramides.',
    textureNote: 'Whipped strawberry-milk gel · Plump bounce',
    productId: 'moist-berry-cloud-cream',
  },
  {
    stepNumber: '03',
    stepTitle: 'Peach UV Veil + Glow Base',
    timing: '60 seconds · Daytime prep',
    technique:
      'Layer Peach Sun Milk first, let set for 60 seconds, then gently tap Seoul Dew Glow Cushion with the pink puff across T-zone and cheeks.',
    textureNote: 'Satin-dewy finish · Never cakes',
    productId: 'luna-dew-pearl-cushion',
  },
  {
    stepNumber: '04',
    stepTitle: 'Tanghulu Lip & Cheek',
    timing: '15 seconds · Finishing touch',
    technique:
      'Swipe Dewy Cherry Lip Glaze along the inner lip for a soft Korean gradient bite, or dot Peach Heart Balm high on cheekbones.',
    textureNote: 'Cushiony sugar gloss · All-day stain',
    productId: 'dewy-cherry-lip-tint',
  },
];
