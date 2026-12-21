import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

/**
 * 20 sample products across the category tree, so every browse state has data:
 * sale prices, sold-out sizes, one sold-out product, newest-first dates and
 * one empty subcategory (Skirts). Images are tinted 4:5 SVG placeholders
 * written to uploads/seed/, like the mockups' wells.
 *
 * Idempotent: a product whose name already exists is skipped.
 */

type Stock = Record<string, number>;
interface SampleVariant {
  color: string;
  /** Placeholder tint for the image well. */
  tint: string;
  sizeStock: Stock;
}
interface Sample {
  name: string;
  sub: string;
  price: number;
  compareAtPrice?: number;
  description: string;
  variants: SampleVariant[];
}

const APPAREL = (n: number, out: string[] = []): Stock =>
  Object.fromEntries(
    ['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((s) => [s, out.includes(s) ? 0 : n]),
  );
const SHOES = (n: number, out: string[] = []): Stock =>
  Object.fromEntries(
    ['39', '40', '41', '42', '43', '44', '45'].map((s) => [
      s,
      out.includes(s) ? 0 : n,
    ]),
  );

const BLACK = { color: 'Black', tint: '#2b2b2b' };
const WHITE = { color: 'White', tint: '#ece9e4' };
const NAVY = { color: 'Navy', tint: '#27324a' };
const OLIVE = { color: 'Olive', tint: '#5d6142' };
const SAND = { color: 'Sand', tint: '#cbb896' };
const GREY = { color: 'Grey', tint: '#8c8a86' };
const OXBLOOD = { color: 'Oxblood', tint: '#6e1f33' };
const BROWN = { color: 'Brown', tint: '#6b4a32' };
const INDIGO = { color: 'Indigo', tint: '#33416b' };

const SAMPLES: Sample[] = [
  {
    name: 'Oversized heavyweight tee',
    sub: 't-shirts',
    price: 38,
    description:
      'A boxy 280gsm cotton tee with a dropped shoulder and a ribbed crew neck.',
    variants: [
      { ...BLACK, sizeStock: APPAREL(12) },
      { ...WHITE, sizeStock: APPAREL(9, ['XS']) },
      { ...OLIVE, sizeStock: APPAREL(4, ['XS', 'XXL']) },
    ],
  },
  {
    name: 'Essential crew tee',
    sub: 't-shirts',
    price: 24,
    description: 'Mid-weight jersey with a clean neckline. The everyday layer.',
    variants: [
      { ...WHITE, sizeStock: APPAREL(20) },
      { ...GREY, sizeStock: APPAREL(15) },
    ],
  },
  {
    name: 'Striped long-sleeve tee',
    sub: 't-shirts',
    price: 34,
    compareAtPrice: 45,
    description: 'Breton-style stripes in soft-washed cotton.',
    variants: [{ ...NAVY, sizeStock: APPAREL(2, ['XS', 'S']) }],
  },
  {
    name: 'Oxford button-down shirt',
    sub: 'shirts',
    price: 62,
    description:
      'Brushed Oxford cotton with a button-down collar and a curved hem.',
    variants: [
      { ...WHITE, sizeStock: APPAREL(8) },
      { ...NAVY, sizeStock: APPAREL(6, ['XXL']) },
    ],
  },
  {
    name: 'Linen camp-collar shirt',
    sub: 'shirts',
    price: 58,
    compareAtPrice: 78,
    description: 'Breathable linen with an open camp collar for warm evenings.',
    variants: [
      { ...SAND, sizeStock: APPAREL(5) },
      { ...OLIVE, sizeStock: APPAREL(1, ['XS', 'S', 'XXL']) },
    ],
  },
  {
    name: 'Relaxed washed hoodie',
    sub: 'hoodies',
    price: 72,
    description: 'Garment-washed loopback cotton with a double-layer hood.',
    variants: [
      { ...GREY, sizeStock: APPAREL(10) },
      { ...BLACK, sizeStock: APPAREL(7) },
      { ...OXBLOOD, sizeStock: APPAREL(3, ['XS']) },
    ],
  },
  {
    name: 'Zip-through fleece hoodie',
    sub: 'hoodies',
    price: 79,
    description:
      'Heavy brushed fleece with a two-way zip and kangaroo pockets.',
    variants: [{ ...NAVY, sizeStock: APPAREL(6) }],
  },
  {
    name: 'Waxed field jacket',
    sub: 'jackets',
    price: 189,
    description:
      'Waxed cotton shell, corduroy collar and four bellows pockets.',
    variants: [
      { ...OLIVE, sizeStock: APPAREL(3) },
      { ...BROWN, sizeStock: APPAREL(2, ['XS', 'XXL']) },
    ],
  },
  {
    name: 'Cropped bomber jacket',
    sub: 'jackets',
    price: 129,
    compareAtPrice: 165,
    description:
      'Satin-finish nylon bomber with rib trims and a quilted lining.',
    variants: [{ ...BLACK, sizeStock: APPAREL(4) }],
  },
  {
    name: 'Wool overshirt jacket',
    sub: 'jackets',
    price: 149,
    description: 'Melton wool blend overshirt. Sold out for now.',
    variants: [{ ...GREY, sizeStock: APPAREL(0) }],
  },
  {
    name: 'Pleated wide-leg trousers',
    sub: 'trousers',
    price: 84,
    compareAtPrice: 110,
    description: 'Double pleats, a high rise and a fluid wide leg.',
    variants: [
      { ...BLACK, sizeStock: APPAREL(6) },
      { ...SAND, sizeStock: APPAREL(4, ['XS']) },
    ],
  },
  {
    name: 'Tapered cargo trousers',
    sub: 'trousers',
    price: 76,
    description:
      'Ripstop cotton with low-profile cargo pockets and a tapered ankle.',
    variants: [
      { ...OLIVE, sizeStock: APPAREL(9) },
      { ...BLACK, sizeStock: APPAREL(9) },
    ],
  },
  {
    name: 'Straight-leg selvedge jeans',
    sub: 'jeans',
    price: 98,
    description: '13.5oz Japanese selvedge denim in a straight, mid-rise cut.',
    variants: [{ ...INDIGO, sizeStock: APPAREL(7) }],
  },
  {
    name: 'Loose-fit washed jeans',
    sub: 'jeans',
    price: 88,
    description: 'Vintage-washed denim with a relaxed seat and thigh.',
    variants: [
      { ...GREY, sizeStock: APPAREL(5, ['XXL']) },
      { ...INDIGO, sizeStock: APPAREL(2, ['XS', 'S']) },
    ],
  },
  {
    name: 'Nylon running shorts',
    sub: 'shorts',
    price: 42,
    description: 'Lightweight nylon with a brief liner and a zip back pocket.',
    variants: [
      { ...BLACK, sizeStock: APPAREL(14) },
      { ...NAVY, sizeStock: APPAREL(11) },
    ],
  },
  {
    name: 'Pleated chino shorts',
    sub: 'shorts',
    price: 48,
    compareAtPrice: 60,
    description: 'Cotton twill shorts with a single pleat and a 7-inch inseam.',
    variants: [{ ...SAND, sizeStock: APPAREL(8) }],
  },
  {
    name: 'Leather city sneaker',
    sub: 'sneakers',
    price: 129,
    description: 'Full-grain leather low-top on a stitched cupsole.',
    variants: [
      { ...WHITE, sizeStock: SHOES(6, ['45']) },
      { ...BLACK, sizeStock: SHOES(4) },
    ],
  },
  {
    name: 'Suede runner sneaker',
    sub: 'sneakers',
    price: 112,
    compareAtPrice: 140,
    description: 'Suede and mesh runner with a cushioned EVA midsole.',
    variants: [{ ...GREY, sizeStock: SHOES(2, ['39', '40']) }],
  },
  {
    name: 'Chelsea boot',
    sub: 'boots',
    price: 179,
    description:
      'Pull-on leather Chelsea boot with elastic gussets and a commando sole.',
    variants: [
      { ...BROWN, sizeStock: SHOES(3) },
      { ...BLACK, sizeStock: SHOES(5) },
    ],
  },
  {
    name: 'Penny loafer',
    sub: 'loafers',
    price: 149,
    description: 'Hand-stitched moccasin construction in polished leather.',
    variants: [
      { ...OXBLOOD, sizeStock: SHOES(4, ['44', '45']) },
      { ...BLACK, sizeStock: SHOES(6) },
    ],
  },
];

const BASE_URL = process.env.PUBLIC_API_URL ?? 'http://localhost:3000';
const SEED_DIR = path.join(process.cwd(), 'uploads', 'seed');

/** Tinted 4:5 well with a faint garment-neutral mark, written once per tint. */
function placeholder(tint: string): string {
  const file = `well-${tint.slice(1)}.svg`;
  const target = path.join(SEED_DIR, file);
  if (!fs.existsSync(target)) {
    fs.writeFileSync(
      target,
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="${tint}"/><rect x="250" y="300" width="300" height="400" rx="150" fill="#ffffff" fill-opacity="0.08"/></svg>`,
    );
  }
  return `${BASE_URL}/uploads/seed/${file}`;
}

export async function seedProducts(prisma: PrismaClient) {
  fs.mkdirSync(SEED_DIR, { recursive: true });
  const categories = await prisma.category.findMany({
    select: { id: true, slug: true },
  });
  const bySlug = new Map(categories.map((c) => [c.slug, c.id]));

  let created = 0;
  // Oldest first, a day apart, so the first sample is the oldest and "newest" sorts sensibly.
  const start = Date.now() - SAMPLES.length * 24 * 60 * 60 * 1000;
  for (const [i, sample] of SAMPLES.entries()) {
    const categoryId = bySlug.get(sample.sub);
    if (!categoryId)
      throw new Error(
        `Seed category "${sample.sub}" is missing; run the category seed first.`,
      );
    if (await prisma.product.findFirst({ where: { name: sample.name } }))
      continue;

    const createdAt = new Date(start + i * 24 * 60 * 60 * 1000);
    await prisma.product.create({
      data: {
        name: sample.name,
        description: sample.description,
        price: sample.price,
        compareAtPrice: sample.compareAtPrice,
        categoryId,
        createdAt,
        variants: {
          create: sample.variants.map((v) => ({
            color: v.color,
            images: [placeholder(v.tint)],
            sizeStock: v.sizeStock,
          })),
        },
      },
    });
    created++;
  }
  console.log(
    `Sample products: ${created} created, ${SAMPLES.length - created} already there`,
  );
}
