import { DeliveryMethod } from '@prisma/client';

/**
 * Delivery options and prices. Change them here: the checkout reads them
 * from GET /orders/delivery-options, and orders are priced with them.
 */
export const FREE_SHIPPING_THRESHOLD = 50;

export const DELIVERY_OPTIONS: Record<
  DeliveryMethod,
  {
    method: DeliveryMethod;
    name: string;
    minDays: number;
    maxDays: number;
    /** Fee below the free-shipping threshold. */
    fee: number;
    /** Express ignores the free-shipping threshold. */
    freeOverThreshold: boolean;
    /** Order before this local time (24h "HH:MM") to ship the same day. */
    cutoff?: string;
  }
> = {
  STANDARD: {
    method: 'STANDARD',
    name: 'Standard delivery',
    minDays: 3,
    maxDays: 5,
    fee: 5,
    freeOverThreshold: true,
  },
  EXPRESS: {
    method: 'EXPRESS',
    name: 'Express delivery',
    minDays: 1,
    maxDays: 2,
    fee: 15,
    freeOverThreshold: false,
    cutoff: '14:00',
  },
};

export function shippingFee(method: DeliveryMethod, subtotal: number): number {
  const option = DELIVERY_OPTIONS[method];
  if (option.freeOverThreshold && subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return option.fee;
}
