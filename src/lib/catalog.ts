/**
 * Product catalog — the single source of truth for names, prices and variants.
 * Prices are in agorot (₪1 = 100). Checkout always re-prices from here on the server,
 * so the browser can never change what a customer pays.
 *
 * Every piece comes from an Itzak Melech SS27 tech pack (develop numbers SS27-0001 … 0010):
 * colours, fabric, construction details and the size charts below are taken from those specs.
 *
 * Product images live in /public/products/<slug>/<color>.jpg (+ <color>-detail.jpg), rendered from
 * the tech-pack colourway flats with the Alma Activa logo — swap in real photography with the same names.
 * Each product also has a looping video (video.mp4 + video.jpg poster) in the same folder.
 */

export const COLOR_IDS = ["black", "brown", "green", "blue"] as const;
export type ColorId = (typeof COLOR_IDS)[number];

export const SIZES = ["S", "M", "L"] as const;
export type Size = (typeof SIZES)[number];

export type ProductColor = { id: ColorId; name: string; hex: string };

/** Tech-pack colours: Pantone 19-4201 TSX, 19-0914 TSX, 17-0112 TSX, 16-4114 TPG. */
export const COLORS: Record<ColorId, ProductColor> = {
  black: { id: "black", name: "Black", hex: "#252629" },
  brown: { id: "brown", name: "Brown", hex: "#583D31" },
  green: { id: "green", name: "Green", hex: "#7E8872" },
  blue: { id: "blue", name: "Blue", hex: "#809CA7" },
};

export type SizeChartRow = {
  label: string;
  values: Partial<Record<Size, number>>;
  /** Optional section heading, e.g. "Top layer" on the layered bra. */
  group?: string;
};

export type Product = {
  slug: string;
  name: string;
  category: string;
  /** Tech-pack develop number, e.g. "SS27-0007". */
  styleNo: string;
  /** One-line hook shown on cards and in metadata. */
  tagline: string;
  description: string;
  price: number;
  colors: ProductColor[];
  sizes: readonly Size[];
  features: string[];
  fabric: string;
  care: string;
  fit: string;
  /** Shown as a "New" badge on cards. */
  isNew?: boolean;
  /** Garment measurements in cm, from the tech-pack spec sheet. */
  sizeChart?: SizeChartRow[];
  /** Looping product video in /public/products/<slug>/ (video.mp4 + video.jpg poster). */
  hasVideo?: boolean;
};

const allColors = COLOR_IDS.map((id) => COLORS[id]);
const INTERLOCK = "Interlock knit with high four-way stretch: 76% recycled polyester, 24% spandex, 250 g/m².";
const WOVEN = "Stretch woven with two-way stretch: 91% polyamide (nylon), 9% elastane, 145 g/m².";
const CARE = "Machine wash cold, inside out. Hang to dry. No fabric softener.";
const SECOND_FABRIC = "The contrast fabric is grey on Black, taupe on Brown and off-white on Green and Blue.";

/** Spec-sheet rows as [label, S, M, L]. */
const chart = (rows: [string, number, number, number][], group?: string): SizeChartRow[] =>
  rows.map(([label, S, M, L]) => ({ label, values: { S, M, L }, ...(group ? { group } : {}) }));

/** Waist-to-gusset rows shared by the interlock leggings and shorts. */
const LEGGINGS_TOP: [string, number, number, number][] = [
  ["Across waist ½", 27, 29, 31],
  ["Across front at waistband joint", 32, 34, 36],
  ["Waistband height, front", 10, 10, 10],
  ["Waistband height, back", 12, 12, 12],
  ["Across hip ½ (widest point)", 34, 36, 38],
  ["Front rise (excl. waistband)", 13.5, 14.5, 15.5],
  ["Back rise (excl. waistband)", 16.5, 17.5, 18.5],
  ["Across crotch ½", 17.5, 18.5, 19.5],
];
const GUSSET: [string, number, number, number][] = [
  ["Gusset width", 5, 5.3, 5.6],
  ["Gusset height", 6, 6.3, 6.6],
];

export const products: Product[] = [
  {
    slug: "wren-sports-bra",
    name: "Wren Sports Bra",
    category: "Sports bras",
    styleNo: "SS27-0009",
    tagline: "A deep-V, double-layer bra with a curved hem and adjustable straps.",
    description:
      "The Wren Sports Bra is doubled with every seam enclosed, so it feels smooth against the skin. A deep V neckline, self-fabric straps that adjust at the back, a curved back and a curved hem that frames the ribs. Brushed inside, matte outside, with the Alma Activa logo on the front.",
    price: 18000,
    colors: allColors,
    sizes: SIZES,
    features: ["Deep V neckline", "Doubled with seams enclosed", "Adjustable self-fabric straps", "Curved hem and curved back", "Brushed interior, matte finish"],
    fabric: `${INTERLOCK} Brushed interior, super soft.`,
    care: CARE,
    fit: "Regular fit. Take your usual size; the straps adjust for a closer hold.",
    hasVideo: true,
    sizeChart: chart([
      ["CF length", 5, 6, 7],
      ["CB length", 4, 5, 6],
      ["Front strap to strap", 20, 21, 22],
      ["Back strap to strap", 10, 11, 12],
      ["Underarm to underarm", 34.5, 36, 37.5],
      ["Across hem ½", 29.5, 31, 32.5],
      ["Front neck drop", 9.5, 10, 10.5],
      ["Back neck drop", 13, 13.5, 13.8],
      ["Front armhole, straight", 12.8, 13.5, 14.2],
      ["Strap length, fully extended", 35, 36, 37],
      ["Strap width", 1, 1, 1],
      ["Curved hem", 4, 4, 4],
    ]),
  },
  {
    slug: "plume-layered-sports-bra",
    name: "Plume Layered Sports Bra",
    category: "Sports bras",
    styleNo: "SS27-0008",
    tagline: "Two bras in one: a curved-hem top layer over a contrast bottom layer.",
    description:
      "The Plume Layered Sports Bra joins two layers at the side seams. The top layer is doubled with seams enclosed and finished with a curved hem; underneath, a contrast bottom layer with bound neck and armholes and adjustable straps peeks out at the hem and straps. Brushed inside, matte outside, with the Alma Activa logo at the centre front.",
    price: 22000,
    colors: allColors,
    sizes: SIZES,
    features: [
      "Double-layer bra joined at the side seams",
      "Top layer doubled with seams enclosed, curved hem",
      "Contrast bottom layer with bound neck and armholes",
      "Adjustable straps on the bottom layer",
      "Brushed interior, matte finish",
    ],
    fabric: `${INTERLOCK} Brushed interior, super soft. ${SECOND_FABRIC}`,
    care: CARE,
    fit: "Regular fit. Take your usual size.",
    hasVideo: true,
    sizeChart: [
      ...chart(
        [
          ["CF length", 12, 13, 14],
          ["CB length", 13, 14, 15],
          ["Front neck opening", 20, 21, 22],
          ["Back neck opening", 19, 20, 21],
          ["Underarm to underarm", 30.5, 32, 33.5],
          ["Across hem ½", 29, 30.5, 32],
          ["Front neck drop", 18, 18.5, 19],
          ["Back neck drop", 16, 16.5, 16.8],
          ["Armhole straight ½", 8.8, 9.5, 10.2],
          ["Strap length, all round", 24, 25, 26],
          ["Strap width", 1, 1, 1],
          ["Curved hem", 2, 2, 2],
        ],
        "Top layer",
      ),
      ...chart(
        [
          ["CF length", 14, 15, 16],
          ["CB length", 15, 16, 17],
          ["Front neck opening", 20, 21, 22],
          ["Back neck opening", 19, 20, 21],
          ["Underarm to underarm", 30.5, 32, 33.5],
          ["Across hem ½", 29, 30.5, 32],
          ["Front neck drop", 16.5, 17, 17.5],
          ["Back neck drop", 14.5, 15, 15.3],
          ["Armhole straight ½", 7.8, 8.5, 9.2],
          ["Strap length, all round", 24, 25, 26],
          ["Strap length, fully extended", 35, 36, 37],
          ["Strap width", 1, 1, 1],
        ],
        "Bottom layer",
      ),
    ],
  },
  {
    slug: "drift-hooded-jacket",
    name: "Drift Hooded Jacket",
    category: "Jackets",
    styleNo: "SS27-0010",
    tagline: "An oversized, cropped hooded jacket in stretch woven with rip-stop panels.",
    description:
      "The Drift Hooded Jacket is oversized and cropped, with dropped shoulders, a metal #5 zip and a hood with a cut-and-sew panel. Rip-stop panels add texture front and back, two pockets close with hidden metal zips and silicone pullers, and interior toggle drawstrings at the hem and cuffs let you cinch it in. Finished with the Alma Activa logo on the chest.",
    price: 42000,
    colors: allColors,
    sizes: SIZES,
    features: [
      "Oversized, cropped fit with dropped shoulders",
      "Metal #5 zip, hood with cut-and-sew panel",
      "Rip-stop textured cut-and-sew panels",
      "Pockets with hidden metal zips and silicone pullers",
      "Interior toggle drawstrings at hem and cuffs",
    ],
    fabric: `${WOVEN} Smooth with rip-stop panels, matte, moisture-wicking and quick-dry. Zips and toggles match the fabric colour.`,
    care: CARE,
    fit: "Oversized and cropped — 59 cm long in size M. Take your usual size for the intended roomy fit.",
    hasVideo: true,
    sizeChart: chart([
      ["Across shoulders ½", 53, 55, 57],
      ["Armhole to armhole", 57, 59, 61],
      ["Across hem ½, fully extended", 60, 62, 64],
      ["Armhole straight ½", 27, 28, 29],
      ["Across bicep ½", 25.5, 26.5, 27.5],
      ["Sleeve opening ½, fully extended", 18, 19, 20],
      ["Sleeve length", 46, 48, 50],
      ["Hood cut-and-sew panel width", 9.5, 9.8, 10.1],
      ["Body length (shoulder to hem)", 57, 59, 61],
      ["Neck opening ½", 18, 20, 22],
      ["Front neck drop", 8, 8.5, 9],
      ["Back neck drop", 2, 2, 2],
      ["Hood length", 35, 36.5, 38],
      ["Hood width at widest point", 24, 25, 26],
      ["Hood collar height", 6, 6.3, 6.6],
    ]),
  },
  {
    slug: "flight-leggings",
    name: "Flight Leggings",
    category: "Leggings",
    styleNo: "SS27-0002",
    tagline: "High-waisted leggings with a doubled waistband and a flash of contrast at the top.",
    description:
      "The Flight Leggings have a self-fabric, double-layer waistband made from a cut-and-sew panel folded over — with a 2.5 cm band of contrast fabric at the top. Seamless at the front and sides, flatlocked at the inseam and centre back, with a gusset for easy movement and a laser-cut bonded hem. Brushed inside, matte outside, with the Alma Activa logo on the hip.",
    price: 25000,
    colors: allColors,
    sizes: SIZES,
    features: [
      "High waist with a doubled, folded-over waistband",
      "2.5 cm contrast band at the top of the waistband",
      "Seamless front and side seams",
      "Flatlocked inseam and centre back, gusset",
      "Laser-cut bonded hem",
    ],
    fabric: `${INTERLOCK} Brushed interior, matte, moisture-wicking and quick-dry. ${SECOND_FABRIC}`,
    care: CARE,
    fit: "High-waisted, regular fit — 66 cm inseam in size M. Take your usual size.",
    hasVideo: true,
    sizeChart: chart([
      ...LEGGINGS_TOP,
      ["Across knee ½", 14.5, 15.3, 16.1],
      ["Across hem ½", 9.5, 10.5, 11.5],
      ["Inseam", 65, 66, 67],
      ...GUSSET,
      ["Contrast fabric width", 2.5, 2.5, 2.5],
    ]),
  },
  {
    slug: "glide-bonded-leggings",
    name: "Glide Bonded Leggings",
    category: "Leggings",
    styleNo: "SS27-0003",
    tagline: "High-waisted leggings with a smooth bonded waistband and a soft sheen.",
    description:
      "The Glide Bonded Leggings have a bonded waistband at the front that lies completely flat, a seamless centre front and flatlocked side seams, inseam and centre back. A gusset gives freedom to move and the laser-cut bonded hem disappears under trainers. Super-soft fabric with a shiny finish and the Alma Activa logo on the hip.",
    price: 25000,
    colors: allColors,
    sizes: SIZES,
    features: [
      "High waist with a bonded front waistband",
      "Seamless centre front, flatlocked side seams",
      "Flatlocked inseam and centre back, gusset",
      "Laser-cut bonded hem",
      "Shiny finish, moisture-wicking and quick-dry",
    ],
    fabric: `${INTERLOCK} Super soft, with a shiny finish.`,
    care: CARE,
    fit: "High-waisted, regular fit — 66 cm inseam in size M. Take your usual size.",
    hasVideo: true,
    sizeChart: chart([
      ...LEGGINGS_TOP,
      ["Across knee ½", 14.5, 15.3, 16.1],
      ["Across hem ½", 9.5, 10.5, 11.5],
      ["Inseam", 65, 66, 67],
      ...GUSSET,
    ]),
  },
  {
    slug: "soar-flare-leggings",
    name: "Soar Flare Leggings",
    category: "Leggings",
    styleNo: "SS27-0001",
    tagline: "High-waisted flares with a folded, double-layer waistband and a brushed, buttery feel.",
    description:
      "The Soar Flare Leggings sit high on the waist with a folded-over, double-layer waistband that smooths without digging in. Seamless at the front and sides, with flatlocked seams and a gusset for easy movement, they ease into a flared leg with a laser-cut bonded hem. Brushed inside, matte outside, with the Alma Activa logo on the hip.",
    price: 25000,
    colors: allColors,
    sizes: SIZES,
    features: [
      "High waist with a folded, double-layer waistband",
      "Seamless front and side seams",
      "Flatlocked inseam and gusset",
      "Flared leg with a laser-cut bonded hem",
      "Brushed interior, matte finish",
    ],
    fabric: `${INTERLOCK} Brushed interior, moisture-wicking and quick-dry.`,
    care: CARE,
    fit: "High-waisted with a flared leg — 79 cm inseam in size M. Take your usual size.",
    hasVideo: true,
    sizeChart: chart([
      ...LEGGINGS_TOP,
      ["Across knee ½", 18.5, 19.3, 20.1],
      ["Across hem ½", 24, 25, 26],
      ["Inseam", 78, 79, 80],
      ...GUSSET,
    ]),
  },
  {
    slug: "flight-5-inch-shorts",
    name: "Flight 5-Inch Shorts",
    category: "Shorts",
    styleNo: "SS27-0005",
    tagline: "High-waisted bike shorts with the doubled Flight waistband and a contrast top band.",
    description:
      "The Flight 5-Inch Shorts share the Flight Leggings' doubled, folded-over waistband with a 2.5 cm contrast band at the top. Seamless at the front and sides, flatlocked at the inseam and centre back, with a gusset and a laser-cut bonded hem that never digs in. Brushed inside, matte outside, with the Alma Activa logo by the hem.",
    price: 18000,
    colors: allColors,
    sizes: SIZES,
    features: [
      "High waist with a doubled, folded-over waistband",
      "2.5 cm contrast band at the top of the waistband",
      "Seamless front and side seams",
      "Flatlocked inseam and centre back, gusset",
      "Laser-cut bonded hem",
    ],
    fabric: `${INTERLOCK} Brushed interior, matte, moisture-wicking and quick-dry. ${SECOND_FABRIC}`,
    care: CARE,
    fit: "High-waisted bike short — 13.7 cm inseam in size M. Take your usual size.",
    hasVideo: true,
    sizeChart: chart([
      ...LEGGINGS_TOP,
      ["Contrast fabric width", 2.5, 2.5, 2.5],
      ["Across hem ½", 18, 19, 20],
      ["Inseam", 12.7, 13.7, 14.7],
      ...GUSSET,
    ]),
  },
  {
    slug: "glide-3-inch-shorts",
    name: "Glide 3-Inch Shorts",
    category: "Shorts",
    styleNo: "SS27-0004",
    tagline: "Short, high-waisted shorts with the smooth Glide bonded waistband.",
    description:
      "The Glide 3-Inch Shorts have the same bonded front waistband as the Glide Leggings, a seamless centre front, flatlocked side seams and inseam, a gusset and a laser-cut bonded hem. Super-soft fabric with a shiny finish and the Alma Activa logo by the hem.",
    price: 16000,
    colors: allColors,
    sizes: SIZES,
    features: [
      "High waist with a bonded front waistband",
      "Seamless centre front, flatlocked side seams",
      "Flatlocked inseam and centre back, gusset",
      "Laser-cut bonded hem",
      "Shiny finish, moisture-wicking and quick-dry",
    ],
    fabric: `${INTERLOCK} Super soft, with a shiny finish.`,
    care: CARE,
    fit: "High-waisted short — 8.6 cm inseam in size M. Take your usual size.",
    hasVideo: true,
    sizeChart: chart([...LEGGINGS_TOP, ["Across hem ½", 18.5, 19.5, 20.5], ["Inseam", 7.6, 8.6, 9.6], ...GUSSET]),
  },
  {
    slug: "drift-tracksuit-pants",
    name: "Drift Tracksuit Pants",
    category: "Pants",
    styleNo: "SS27-0006",
    tagline: "Barrel-leg tracksuit pants in stretch woven, with zip pockets and a toggle drawstring.",
    description:
      "The Drift Tracksuit Pants have a gathered, grown-on waistband with elastic and an interior toggle drawstring, side pockets with metal #4.5 zips and silicone pullers, and a barrel leg shaped by knee darts and a cut-and-sew back panel. Coverstitched hems, a smooth matte stretch woven, and the Alma Activa logo on the hip. Pair with the Drift Hooded Jacket.",
    price: 32000,
    colors: allColors,
    sizes: SIZES,
    features: [
      "Barrel leg with knee darts",
      "Grown-on waistband with elastic and interior toggle drawstring",
      "Side pockets with metal #4.5 zips and silicone pullers",
      "Cut-and-sew back panel, coverstitched hems",
      "Smooth, matte, moisture-wicking stretch woven",
    ],
    fabric: `${WOVEN} Smooth and matte, moisture-wicking and quick-dry. Zips and drawstring match the fabric colour.`,
    care: CARE,
    fit: "Barrel leg — 73 cm inseam in size M. The waistband stretches from 36 to 50 cm across (size M).",
    hasVideo: true,
    sizeChart: chart([
      ["Across waist ½, relaxed", 34, 36, 38],
      ["Across waist ½, stretched", 48, 50, 52],
      ["Waistband width", 4, 4, 4],
      ["Across hip ½ (widest point)", 51, 53, 55],
      ["Front rise (excl. waistband)", 24, 25, 26],
      ["Back rise (excl. waistband)", 30, 31, 32],
      ["Across crotch ½", 31, 32, 33],
      ["Across widest part of leg ½", 34, 34.8, 35.6],
      ["Across hem ½", 27, 28, 29],
      ["Inseam", 72, 73, 74],
      ["Dart length", 10, 10.2, 10.4],
    ]),
  },
  {
    slug: "nest-bra-tank",
    name: "Nest Bra Tank",
    category: "Tops",
    styleNo: "SS27-0007",
    tagline: "A fitted, cropped tank with the bra built in — one layer, all the support.",
    description:
      "The Nest Bra Tank has a bra built right in: a self-fabric facing with sewn-in pads and a 2.5 cm elastic underband, so there's no extra layer to wear. A higher back neck, a curved, coverstitched cropped hem and a super-soft interlock knit with a subtle sheen that wicks sweat and dries fast. Finished with the Alma Activa logo on the chest.",
    price: 25000,
    colors: allColors,
    sizes: SIZES,
    features: [
      "Built-in bra with sewn-in pads",
      "2.5 cm elastic underband",
      "Higher back neck",
      "Curved, coverstitched cropped hem",
      "Moisture-wicking and quick-dry",
    ],
    fabric: `${INTERLOCK} Super soft, with a shiny finish.`,
    care: CARE,
    fit: "Fitted and cropped — 42 cm long in size M, measured from the high point of the shoulder.",
    hasVideo: true,
    sizeChart: chart([
      ["Body length (from shoulder)", 41, 42, 43],
      ["Neck opening", 21, 22, 23],
      ["Underarm to underarm", 37.5, 39, 40.5],
      ["Across front at narrowest ½", 31.5, 33, 34.5],
      ["Across hem ½", 32, 33.5, 35],
      ["Front neck drop", 14.5, 15, 15.5],
      ["Back neck drop", 11.5, 12, 12.3],
      ["Armhole opening, straight", 19.3, 20, 20.7],
      ["Shoulder width", 4.5, 4.5, 4.5],
      ["Hem drop", 4, 4, 4],
    ]),
  },
];

/** Shop filters (and header links): product categories grouped for browsing. */
export const SHOP_TYPES = [
  { id: "tops", label: "Tops & bras", categories: ["Tops", "Sports bras", "Jackets"] },
  { id: "leggings", label: "Leggings", categories: ["Leggings"] },
  { id: "bottoms", label: "Shorts & pants", categories: ["Shorts", "Pants"] },
] as const;
export type ShopTypeId = (typeof SHOP_TYPES)[number]["id"];

export function inShopType(product: Product, type: string | null): boolean {
  const group = SHOP_TYPES.find((t) => t.id === type);
  return !group || (group.categories as readonly string[]).includes(product.category);
}

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function isColorId(value: unknown): value is ColorId {
  return typeof value === "string" && (COLOR_IDS as readonly string[]).includes(value);
}

export function isSize(value: unknown): value is Size {
  return typeof value === "string" && (SIZES as readonly string[]).includes(value);
}

export function productImage(slug: string, color: ColorId, variant: "front" | "detail" = "front"): string {
  return `/products/${slug}/${color}${variant === "detail" ? "-detail" : ""}.jpg`;
}

export function productUrl(slug: string, color?: ColorId): string {
  return color ? `/products/${slug}?color=${color}` : `/products/${slug}`;
}

export function productVideo(slug: string): { src: string; poster: string } {
  return { src: `/products/${slug}/video.mp4`, poster: `/products/${slug}/video.jpg` };
}

export const PRODUCT_IMAGE = { width: 1200, height: 1500 } as const;
