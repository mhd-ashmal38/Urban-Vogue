import api from './api'

// Define types matching your backend DTOs
export interface Category {
  id: string
  name: string
  /** URL key, e.g. "t-shirts". */
  slug: string
  description: string | null
  /** Null for top-level groups (Topwear, Bottomwear, Footwear). */
  parentId: string | null
  /** Included on product detail, for breadcrumbs. */
  parent?: Category | null
  createdAt: string
  updatedAt: string
}

/** A top-level group with its subcategories (GET /categories/tree). */
export interface CategoryGroup extends Category {
  children: Category[]
}

export type CatalogSort = 'newest' | 'price-asc' | 'price-desc' | 'best-selling'

export interface CatalogQuery {
  q?: string
  category?: string
  sub?: string[]
  minPrice?: number
  maxPrice?: number
  size?: string[]
  colour?: string[]
  inStock?: boolean
  sort?: CatalogSort
  page?: number
  limit?: number
}

export interface CatalogFacets {
  colours: string[]
  sizes: string[]
  price: { min: number; max: number }
  /** The chosen group's subcategories with product counts. */
  subcategories: { slug: string; name: string; count: number }[]
}

export interface CatalogPage {
  items: Product[]
  total: number
  page: number
  limit: number
  facets: CatalogFacets
}

export interface ProductVariant {
  id: string
  productId: string
  color: string
  images: string[]
  sizeStock: Record<string, number> // { "XS": 5, "S": 10, "M": 8, "L": 0, "XL": 3, "XXL": 0 }
  price: number | null
  createdAt: string
  updatedAt: string
}

export interface Product {
  id: string
  name: string
  description: string | null
  price: number
  /** Original price when on sale. */
  compareAtPrice: number | null
  categoryId: string
  category: Category
  variants: ProductVariant[]
  createdAt: string
  updatedAt: string
}

interface CreateCategoryDto {
  name: string
  description?: string
}

interface UpdateCategoryDto {
  name?: string
  description?: string
}

interface CreateVariantDto {
  color: string
  images: string[]
  sizeStock: Record<string, number>
  price?: number
}

interface CreateProductDto {
  name: string
  description?: string
  price: number
  categoryId: string
  variants: CreateVariantDto[]
}

interface UpdateProductDto {
  name?: string
  description?: string
  price?: number
  categoryId?: string
  variants?: CreateVariantDto[]
}

interface DeleteResponse {
  message: string
  category?: Category
  product?: Product
}

interface UploadResponse {
  message: string
  images: string[]
}

interface DeleteImageResponse {
  message: string
  filename: string
}

interface BulkDeleteResponse {
  message: string
  count: number
}

interface BulkDeleteCategoriesResponse {
  message: string
  count: number
}

// Categories API methods
export const categoriesApi = {
  /** Groups with their subcategories, for navigation and filters. */
  getTree: async (): Promise<CategoryGroup[]> => {
    const response = await api.get<CategoryGroup[]>('/categories/tree')
    return response.data
  },

  // Get all categories
  getAll: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>('/categories')
    return response.data
  },

  // Get category by ID
  getById: async (id: string): Promise<Category> => {
    const response = await api.get<Category>(`/categories/${id}`)
    return response.data
  },

  // Create category (admin only)
  create: async (data: CreateCategoryDto): Promise<Category> => {
    const response = await api.post<Category>('/categories', data)
    return response.data
  },

  // Update category (admin only)
  update: async (id: string, data: UpdateCategoryDto): Promise<Category> => {
    const response = await api.patch<Category>(`/categories/${id}`, data)
    return response.data
  },

  // Delete category (admin only)
  delete: async (id: string): Promise<DeleteResponse> => {
    const response = await api.delete<DeleteResponse>(`/categories/${id}`)
    return response.data
  },

  // Bulk delete categories (admin only)
  bulkDelete: async (ids: string[]): Promise<BulkDeleteCategoriesResponse> => {
    const response = await api.delete<BulkDeleteCategoriesResponse>('/categories/bulk-delete', {
      data: { ids },
    })
    return response.data
  },
}

// Products API methods
export const productsApi = {
  /** Shop listing: filters, sort and paging, with filter facets. */
  catalog: async (query: CatalogQuery, signal?: AbortSignal): Promise<CatalogPage> => {
    const params = {
      ...query,
      sub: query.sub?.length ? query.sub.join(',') : undefined,
      size: query.size?.length ? query.size.join(',') : undefined,
      colour: query.colour?.length ? query.colour.join(',') : undefined,
      inStock: query.inStock || undefined,
    }
    const response = await api.get<CatalogPage>('/products/catalog', { params, signal })
    return response.data
  },

  /** "You may also like": same subcategory, then the same group. */
  related: async (id: string, limit = 4): Promise<Product[]> => {
    const response = await api.get<Product[]>(`/products/${id}/related`, { params: { limit } })
    return response.data
  },

  // Get all products (optional category filter)
  getAll: async (categoryId?: string): Promise<Product[]> => {
    const params = categoryId ? { categoryId } : {}
    const response = await api.get<Product[]>('/products', { params })
    return response.data
  },

  // Get product by ID
  getById: async (id: string): Promise<Product> => {
    const response = await api.get<Product>(`/products/${id}`)
    return response.data
  },

  // Search products by name
  search: async (query: string): Promise<Product[]> => {
    const response = await api.get<Product[]>('/products/search', {
      params: { q: query },
    })
    return response.data
  },

  // Create product (admin only)
  create: async (data: CreateProductDto): Promise<Product> => {
    const response = await api.post<Product>('/products', data)
    return response.data
  },

  // Update product (admin only)
  update: async (id: string, data: UpdateProductDto): Promise<Product> => {
    const response = await api.patch<Product>(`/products/${id}`, data)
    return response.data
  },

  // Delete product (admin only)
  delete: async (id: string): Promise<DeleteResponse> => {
    const response = await api.delete<DeleteResponse>(`/products/${id}`)
    return response.data
  },

  // Upload product images (admin only)
  uploadImages: async (files: File[]): Promise<UploadResponse> => {
    const formData = new FormData()
    files.forEach((file) => {
      formData.append('images', file)
    })

    const response = await api.post<UploadResponse>('/products/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  // Delete individual image (admin only)
  deleteImage: async (imageUrl: string): Promise<DeleteImageResponse> => {
    const response = await api.delete<DeleteImageResponse>('/products/delete-image', {
      data: { imageUrl },
    })
    return response.data
  },

  // Bulk delete products (admin only)
  bulkDelete: async (ids: string[]): Promise<BulkDeleteResponse> => {
    const response = await api.delete<BulkDeleteResponse>('/products/bulk-delete', {
      data: { ids },
    })
    return response.data
  },
}
