import api from './api'
import type { Address } from './account'

export interface OrderItem {
  id: string
  productId: string
  quantity: number
  price: number
  size?: string | null
  color?: string | null
  image?: string | null
  product: {
    id: string
    name: string
    price: number
    variants?: Array<{
      id: string
      color: string
      images: string[]
    }>
  }
}

export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
export type DeliveryMethod = 'STANDARD' | 'EXPRESS'

export interface Order {
  id: string
  /** Shown as "UV-10482". */
  orderNumber: number
  userId: string
  subtotal: number | string
  shippingFee: number | string
  total: number
  status: OrderStatus
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
  cardBrand: string | null
  cardLast4: string | null
  carrier: string | null
  trackingNumber: string | null
  processingAt: string | null
  shippedAt: string | null
  deliveredAt: string | null
  cancelledAt: string | null
  shippingAddress: string
  address?: Address | null
  items: OrderItem[]
  createdAt: string
  updatedAt: string
  user?: {
    id: string
    name: string | null
    email: string
  }
}

export type PaymentMethod = 'CARD' | 'CASH_ON_DELIVERY'

export interface CardDetails {
  number: string
  expiry: string
  cvc: string
  name: string
}

export interface CreateOrderDto {
  addressId: string
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
  /** Required for CARD; left out for cash on delivery. */
  card?: CardDetails
  /** Total the customer saw; the API answers 409 if it no longer matches. */
  expectedTotal?: number
}

export interface DeliveryOption {
  method: DeliveryMethod
  name: string
  minDays: number
  maxDays: number
  fee: number
  freeOverThreshold: boolean
  cutoff?: string
}

export interface DeliveryOptions {
  freeShippingThreshold: number
  options: DeliveryOption[]
}

export interface UpdateOrderDto {
  status?: OrderStatus
  carrier?: string
  trackingNumber?: string
}

// Order API methods
export const orderApi = {
  // Create order from cart
  createOrder: async (data: CreateOrderDto): Promise<Order> => {
    const response = await api.post<Order>('/orders', data)
    return response.data
  },

  // Get current user's orders
  cancelOrder: async (orderId: string): Promise<Order> => {
    const response = await api.post<Order>(`/orders/${orderId}/cancel`)
    return response.data
  },

  deliveryOptions: async (): Promise<DeliveryOptions> => {
    const response = await api.get<DeliveryOptions>('/orders/delivery-options')
    return response.data
  },

  getUserOrders: async (): Promise<Order[]> => {
    const response = await api.get<Order[]>('/orders')
    return response.data
  },

  // Get specific order by ID
  getOrderById: async (orderId: string): Promise<Order> => {
    const response = await api.get<Order>(`/orders/${orderId}`)
    return response.data
  },

  // Update order status (admin only)
  updateOrderStatus: async (
    orderId: string,
    data: UpdateOrderDto,
  ): Promise<Order> => {
    const response = await api.patch<Order>(`/orders/${orderId}`, data)
    return response.data
  },

  // Get all orders (admin only)
  getAllOrders: async (): Promise<Order[]> => {
    const response = await api.get<Order[]>('/orders/admin/all')
    return response.data
  },
}
