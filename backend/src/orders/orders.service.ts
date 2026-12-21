import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import {
  DELIVERY_OPTIONS,
  FREE_SHIPPING_THRESHOLD,
  shippingFee,
} from './delivery.config';
import { simulateCharge } from './payment';

const ORDER_INCLUDE = {
  items: { include: { product: { include: { variants: true } } } },
  address: true,
} satisfies Prisma.OrderInclude;

const ADMIN_INCLUDE = {
  ...ORDER_INCLUDE,
  user: { select: { id: true, name: true, email: true } },
} satisfies Prisma.OrderInclude;

/** Timestamp column set when an order moves into each status. */
const STATUS_DATE: Partial<Record<OrderStatus, keyof Prisma.OrderUpdateInput>> =
  {
    PROCESSING: 'processingAt',
    SHIPPED: 'shippedAt',
    DELIVERED: 'deliveredAt',
    CANCELLED: 'cancelledAt',
  };

type Tx = Prisma.TransactionClient;

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  deliveryOptions() {
    return {
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      options: Object.values(DELIVERY_OPTIONS),
    };
  }

  /**
   * Place an order from the user's cart: check stock and prices, take the
   * simulated payment, deduct stock and empty the cart in one transaction.
   */
  async createOrder(userId: string, dto: CreateOrderDto) {
    const [cart, address] = await Promise.all([
      this.prisma.cart.findUnique({
        where: { userId },
        include: {
          items: { include: { product: { include: { variants: true } } } },
        },
      }),
      this.prisma.address.findFirst({ where: { id: dto.addressId, userId } }),
    ]);

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Your bag is empty.');
    }
    if (!address) {
      throw new BadRequestException('Choose a delivery address.');
    }

    const changes: string[] = [];
    const lines = cart.items.map((item) => {
      const variant = item.product.variants.find((v) => v.color === item.color);
      const stock =
        (variant?.sizeStock as Record<string, number> | undefined)?.[
          item.size ?? ''
        ] ?? 0;
      if (!variant || stock < item.quantity) {
        changes.push(
          stock === 0
            ? `${item.product.name} (${item.color}, ${item.size}) is sold out.`
            : `Only ${stock} left of ${item.product.name} (${item.color}, ${item.size}).`,
        );
      }
      const price = Number(variant?.price ?? item.product.price);
      return { item, variant, price };
    });

    if (changes.length) {
      throw new ConflictException({ code: 'STOCK_CHANGED', changes });
    }

    const subtotal = lines.reduce(
      (sum, l) => sum + l.price * l.item.quantity,
      0,
    );
    const fee = shippingFee(dto.deliveryMethod, subtotal);
    const total = Math.round((subtotal + fee) * 100) / 100;

    if (
      dto.expectedTotal !== undefined &&
      Math.abs(dto.expectedTotal - total) > 0.005
    ) {
      throw new ConflictException({
        code: 'PRICE_CHANGED',
        changes: ['Prices in your bag have changed since you last looked.'],
        total,
      });
    }

    const paymentMethod = dto.paymentMethod ?? 'CARD';
    // Cash on delivery: nothing to charge now, so no card details are kept.
    const card = paymentMethod === 'CARD' ? simulateCharge(dto.card!) : null;

    return this.prisma.$transaction(async (tx) => {
      for (const { item, variant } of lines) {
        await this.adjustStock(
          tx,
          variant!.id,
          item.size ?? '',
          -item.quantity,
        );
      }
      const order = await tx.order.create({
        data: {
          userId,
          addressId: address.id,
          shippingAddress: formatAddress(address),
          deliveryMethod: dto.deliveryMethod,
          subtotal,
          shippingFee: fee,
          total,
          paymentMethod,
          cardBrand: card?.brand ?? null,
          cardLast4: card?.last4 ?? null,
          status: 'PENDING',
          items: {
            create: lines.map(({ item, variant, price }) => ({
              productId: item.productId,
              quantity: item.quantity,
              price,
              size: item.size,
              color: item.color,
              image: variant?.images[0] ?? null,
            })),
          },
        },
        include: ORDER_INCLUDE,
      });
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return order;
    });
  }

  getUserOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: ORDER_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  /** Accepts the order id or its number ("10482" or "UV-10482"). */
  async getOrderById(idOrNumber: string, userId: string, userRole: string) {
    const order = await this.prisma.order.findFirst({
      where: orderWhere(idOrNumber),
      include: ADMIN_INCLUDE,
    });
    if (!order) throw new NotFoundException('Order not found');
    if (order.userId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException(
        'You do not have permission to view this order',
      );
    }
    return order;
  }

  /** Customers can cancel their own order while it is still pending. */
  async cancelOwnOrder(idOrNumber: string, userId: string) {
    const order = await this.prisma.order.findFirst({
      where: { ...orderWhere(idOrNumber), userId },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (order.status !== 'PENDING') {
      throw new BadRequestException(
        "This order is already being prepared, so it can't be cancelled. Contact us for help.",
      );
    }
    return this.updateOrderStatus(order.id, { status: 'CANCELLED' });
  }

  /** Admin status change. Cancelling restores stock. */
  async updateOrderStatus(orderId: string, dto: UpdateOrderDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: ORDER_INCLUDE,
    });
    if (!order) throw new NotFoundException('Order not found');

    const data: Prisma.OrderUpdateInput = {
      carrier: dto.carrier,
      trackingNumber: dto.trackingNumber,
    };
    if (dto.status && dto.status !== order.status) {
      data.status = dto.status;
      const dateField = STATUS_DATE[dto.status];
      if (dateField) (data as Record<string, unknown>)[dateField] = new Date();
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.status === 'CANCELLED' && order.status !== 'CANCELLED') {
        for (const item of order.items) {
          const variant = item.product.variants.find(
            (v) => v.color === item.color,
          );
          if (variant) {
            await this.adjustStock(
              tx,
              variant.id,
              item.size ?? '',
              item.quantity,
            );
          }
        }
      }
      return tx.order.update({
        where: { id: orderId },
        data,
        include: ORDER_INCLUDE,
      });
    });
  }

  getAllOrders() {
    return this.prisma.order.findMany({
      include: ADMIN_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  private async adjustStock(
    tx: Tx,
    variantId: string,
    size: string,
    by: number,
  ) {
    const variant = await tx.productVariant.findUnique({
      where: { id: variantId },
    });
    if (!variant) return;
    const sizeStock = {
      ...((variant.sizeStock as Record<string, number>) ?? {}),
    };
    sizeStock[size] = (sizeStock[size] ?? 0) + by;
    await tx.productVariant.update({
      where: { id: variantId },
      data: { sizeStock },
    });
  }
}

function orderWhere(idOrNumber: string): Prisma.OrderWhereInput {
  const number = /^(UV-)?(\d+)$/i.exec(idOrNumber);
  return number ? { orderNumber: Number(number[2]) } : { id: idOrNumber };
}

function formatAddress(a: {
  fullName: string;
  streetAddress: string;
  apartment: string | null;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}): string {
  const street = a.apartment
    ? `${a.streetAddress}, ${a.apartment}`
    : a.streetAddress;
  return `${a.fullName}, ${street}, ${a.city}, ${a.state} ${a.zipCode}, ${a.country}`;
}
