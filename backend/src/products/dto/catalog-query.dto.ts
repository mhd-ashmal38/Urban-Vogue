import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export const CATALOG_SORTS = [
  'newest',
  'price-asc',
  'price-desc',
  'best-selling',
] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];

/** Comma-separated query value -> trimmed, non-empty list. */
const toList = ({ value }: { value: unknown }) =>
  (Array.isArray(value) ? value : String(value).split(','))
    .map((v) => String(v).trim())
    .filter(Boolean);

/**
 * Query for GET /products/catalog, e.g.
 * ?category=topwear&sub=t-shirts&minPrice=20&maxPrice=80&size=M,L&colour=Black&inStock=true&sort=price-asc&page=1&limit=12
 */
export class CatalogQueryDto {
  @ApiPropertyOptional({
    example: 'tee',
    description: 'Search product names',
  })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({
    example: 'topwear',
    description: 'Category slug; a group includes its subcategories',
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({
    example: 't-shirts,shirts',
    description: 'Subcategory slugs, comma-separated',
  })
  @IsOptional()
  @Transform(toList)
  @IsString({ each: true })
  sub?: string[];

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({ example: 80 })
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({
    example: 'M,L',
    description: 'Sizes, comma-separated; any one in stock matches',
  })
  @IsOptional()
  @Transform(toList)
  @IsString({ each: true })
  size?: string[];

  @ApiPropertyOptional({
    example: 'Black,White',
    description: 'Colours, comma-separated',
  })
  @IsOptional()
  @Transform(toList)
  @IsString({ each: true })
  colour?: string[];

  @ApiPropertyOptional({
    example: true,
    description: 'Only products with stock in some size',
  })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  inStock?: boolean;

  @ApiPropertyOptional({ enum: CATALOG_SORTS, default: 'newest' })
  @IsOptional()
  @IsIn(CATALOG_SORTS)
  sort?: CatalogSort;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ example: 12, default: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(48)
  limit?: number;
}
