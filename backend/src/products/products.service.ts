import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CatalogQueryDto } from './dto/catalog-query.dto';
import { Prisma } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

/**
 * ProductsService - Handles all product-related business logic
 *
 * This service:
 * - Injects PrismaService to access the database
 * - Provides CRUD operations for products
 * - Handles errors (like product not found)
 * - Includes category relationship handling
 *
 * Dependency Injection:
 * - The constructor receives PrismaService automatically
 * - NestJS creates and provides the PrismaService instance
 * - We can use this.prisma to access database methods
 */
@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new product
   * @param createProductDto - Product data
   * @returns The created product with category and variants
   */
  async create(createProductDto: CreateProductDto) {
    const { variants, ...productData } = createProductDto;

    const product = await this.prisma.product.create({
      data: {
        ...productData,
        variants: variants
          ? {
              create: variants.map((variant) => ({
                color: variant.color,
                images: variant.images,
                sizeStock: variant.sizeStock,
                price: variant.price,
              })),
            }
          : undefined,
      },
      include: {
        category: true,
        variants: true,
      },
    });

    return product;
  }

  /**
   * Find all products
   * @param categoryId - Optional filter by category ID
   * @returns Array of all products with categories and variants
   */
  async findAll(categoryId?: string) {
    const products = await this.prisma.product.findMany({
      where: categoryId ? { categoryId } : undefined,
      include: {
        category: true,
        variants: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return products;
  }

  /**
   * Shop catalog: filter, sort and page products.
   *
   * Category, sub, price and colour filter in the database. Size, stock and
   * best-selling need the JSON sizeStock / order totals, so they run in memory
   * on that narrowed set before paging. Fine at catalog sizes in the hundreds.
   *
   * @returns The page of items, the total match count and the filter facets
   *          (colours, sizes, price range) available in the chosen category.
   */
  async catalog(query: CatalogQueryDto) {
    const {
      q,
      minPrice,
      maxPrice,
      size,
      colour,
      inStock,
      sort = 'newest',
    } = query;
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;

    const categoryIds = await this.resolveCategoryIds(
      query.category,
      query.sub,
    );
    if (categoryIds && categoryIds.length === 0) {
      return {
        items: [],
        total: 0,
        page,
        limit,
        facets: {
          ...emptyFacets(),
          subcategories: await this.subcategoryCounts(query.category),
        },
      };
    }

    const inCategory: Prisma.ProductWhereInput = categoryIds
      ? { categoryId: { in: categoryIds } }
      : {};
    const where: Prisma.ProductWhereInput = {
      ...inCategory,
      ...(q && { name: { contains: q, mode: 'insensitive' as const } }),
      price: {
        ...(minPrice !== undefined && { gte: minPrice }),
        ...(maxPrice !== undefined && { lte: maxPrice }),
      },
      ...(colour?.length && {
        variants: {
          some: {
            OR: colour.map((c) => ({
              color: { equals: c, mode: 'insensitive' as const },
            })),
          },
        },
      }),
    };

    const [candidates, inCategoryAll] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: { category: true, variants: true },
      }),
      this.prisma.product.findMany({
        where: inCategory,
        select: {
          price: true,
          variants: { select: { color: true, sizeStock: true } },
        },
      }),
    ]);

    let items = candidates.filter((p) => {
      const stock = p.variants.map(
        (v) => v.sizeStock as Record<string, number>,
      );
      if (
        size?.length &&
        !stock.some((s) => size.some((sz) => (s[sz] ?? 0) > 0))
      )
        return false;
      if (inStock && !stock.some((s) => Object.values(s).some((n) => n > 0)))
        return false;
      return true;
    });

    if (sort === 'best-selling') {
      const sold = await this.prisma.orderItem.groupBy({
        by: ['productId'],
        where: { productId: { in: items.map((p) => p.id) } },
        _sum: { quantity: true },
      });
      const units = new Map(
        sold.map((r) => [r.productId, r._sum.quantity ?? 0]),
      );
      items.sort(
        (a, b) =>
          (units.get(b.id) ?? 0) - (units.get(a.id) ?? 0) ||
          +b.createdAt - +a.createdAt,
      );
    } else if (sort === 'price-asc') {
      items.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === 'price-desc') {
      items.sort((a, b) => Number(b.price) - Number(a.price));
    } else {
      items.sort((a, b) => +b.createdAt - +a.createdAt);
    }

    const total = items.length;
    items = items.slice((page - 1) * limit, page * limit);
    return {
      items,
      total,
      page,
      limit,
      facets: {
        ...buildFacets(inCategoryAll),
        subcategories: await this.subcategoryCounts(query.category),
      },
    };
  }

  /**
   * Up to `limit` products like this one: same subcategory first, then the
   * rest of its group, newest first.
   */
  async related(id: string, limit = 4) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    const include = { category: true, variants: true };
    const same = await this.prisma.product.findMany({
      where: { categoryId: product.categoryId, id: { not: id } },
      include,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    if (same.length >= limit || !product.category.parentId) return same;

    const siblings = await this.prisma.product.findMany({
      where: {
        category: { parentId: product.category.parentId },
        id: { notIn: [id, ...same.map((p) => p.id)] },
      },
      include,
      orderBy: { createdAt: 'desc' },
      take: limit - same.length,
    });
    return [...same, ...siblings];
  }

  /**
   * Category IDs for ?category=&sub=. `sub` may list several subcategories
   * ("t-shirts,shirts"). undefined = no category filter; [] = unknown slug(s),
   * so nothing matches. Subs outside the given group are ignored.
   */
  private async resolveCategoryIds(category?: string, sub?: string[]) {
    if (sub?.length) {
      const subs = await this.prisma.category.findMany({
        where: {
          slug: { in: sub },
          ...(category && { parent: { slug: category } }),
        },
        select: { id: true },
      });
      return subs.map((c) => c.id);
    }
    if (!category) return undefined;
    const found = await this.prisma.category.findUnique({
      where: { slug: category },
      include: { children: { select: { id: true } } },
    });
    if (!found) return [];
    return [found.id, ...found.children.map((c) => c.id)];
  }

  /**
   * Subcategories of a group with how many products each holds, for the
   * Category filter. Empty when no group is chosen.
   */
  private async subcategoryCounts(category?: string) {
    if (!category) return [];
    const children = await this.prisma.category.findMany({
      where: { parent: { slug: category } },
      orderBy: [{ position: 'asc' }, { name: 'asc' }],
      select: {
        slug: true,
        name: true,
        _count: { select: { products: true } },
      },
    });
    return children.map((c) => ({
      slug: c.slug,
      name: c.name,
      count: c._count.products,
    }));
  }

  /**
   * Find a single product by ID
   * @param id - Product's UUID
   * @returns The product with category and variants
   * @throws NotFoundException if product doesn't exist
   */
  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: { include: { parent: true } },
        variants: true,
      },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return product;
  }

  /**
   * Find products by category ID
   * @param categoryId - Category's UUID
   * @returns Array of products in the category with variants
   */
  async findByCategory(categoryId: string) {
    const products = await this.prisma.product.findMany({
      where: { categoryId },
      include: {
        category: true,
        variants: true,
      },
      orderBy: { name: 'asc' },
    });

    return products;
  }

  /**
   * Search products by name
   * @param query - Search query string
   * @returns Array of matching products with variants
   */
  async search(query: string) {
    const products = await this.prisma.product.findMany({
      where: {
        name: {
          contains: query,
          mode: 'insensitive',
        },
      },
      include: {
        category: true,
        variants: true,
      },
    });

    return products;
  }

  /**
   * Update a product
   * @param id - Product's UUID
   * @param updateProductDto - Fields to update
   * @returns The updated product with category and variants
   * @throws NotFoundException if product doesn't exist
   */
  async update(id: string, updateProductDto: UpdateProductDto) {
    const { variants, ...productData } = updateProductDto;

    // Check if product exists first
    await this.findOne(id);

    const product = await this.prisma.product.update({
      where: { id },
      data: {
        ...productData,
        variants: variants
          ? {
              deleteMany: {}, // Delete existing variants
              create: variants.map((variant) => ({
                color: variant.color,
                images: variant.images,
                sizeStock: variant.sizeStock,
                price: variant.price,
              })),
            }
          : undefined,
      },
      include: {
        category: true,
        variants: true,
      },
    });

    return product;
  }

  /**
   * Delete a product
   * @param id - Product's UUID
   * @returns The deleted product
   * @throws NotFoundException if product doesn't exist
   */
  async remove(id: string) {
    // Check if product exists first
    await this.findOne(id);

    const product = await this.prisma.product.delete({
      where: { id },
      include: {
        category: true,
      },
    });

    return product;
  }

  /**
   * Delete multiple products at once
   * @param ids - Array of product UUIDs to delete
   * @returns Count of deleted products
   */
  async bulkRemove(ids: string[]) {
    const result = await this.prisma.product.deleteMany({
      where: {
        id: {
          in: ids,
        },
      },
    });

    return {
      count: result.count,
    };
  }

  /**
   * Delete an individual image file
   * @param imageUrl - The URL of the image to delete
   * @returns Success message
   */
  deleteImage(imageUrl: string) {
    // Extract filename from URL
    const filename = imageUrl.split('/').pop();

    if (!filename) {
      throw new Error('Invalid image URL');
    }

    const filePath = path.join(process.cwd(), 'uploads', filename);

    // Check if file exists
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return {
        message: 'Image deleted successfully',
        filename,
      };
    }

    throw new Error('Image file not found');
  }
}

const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

function emptyFacets() {
  return {
    colours: [] as string[],
    sizes: [] as string[],
    price: { min: 0, max: 0 },
  };
}

/** Colours, sizes and price range across a category, for the filter sidebar. */
function buildFacets(
  products: {
    price: Prisma.Decimal;
    variants: { color: string; sizeStock: Prisma.JsonValue }[];
  }[],
) {
  if (products.length === 0) return emptyFacets();
  const colours = new Set<string>();
  const sizes = new Set<string>();
  const prices = products.map((p) => Number(p.price));
  for (const p of products) {
    for (const v of p.variants) {
      colours.add(v.color);
      Object.keys((v.sizeStock ?? {}) as Record<string, number>).forEach((s) =>
        sizes.add(s),
      );
    }
  }
  const rank = (s: string) =>
    SIZE_ORDER.includes(s) ? SIZE_ORDER.indexOf(s) : SIZE_ORDER.length;
  return {
    colours: [...colours].sort(),
    sizes: [...sizes].sort(
      (a, b) =>
        rank(a) - rank(b) || a.localeCompare(b, undefined, { numeric: true }),
    ),
    price: {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices)),
    },
  };
}
