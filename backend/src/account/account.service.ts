import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { REFRESH_TOKEN_TTL_DAYS } from '../auth/auth.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  AddressDto,
  ChangePasswordDto,
  PROFILE_FIELDS,
  UpdateProfileDto,
  WishlistItemDto,
  WishlistMergeItemDto,
} from './dto/account.dto';

const SALT_ROUNDS = 10;

@Injectable()
export class AccountService {
  constructor(private readonly prisma: PrismaService) {}

  // Profile

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: PROFILE_FIELDS,
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  updateProfile(userId: string, dto: UpdateProfileDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: dto,
      select: PROFILE_FIELDS,
    });
  }

  /** Changing the password ends every other session (refresh token cleared). */
  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const ok = await bcrypt.compare(dto.currentPassword, user.password);
    if (!ok) {
      throw new BadRequestException({
        message: "That's not your current password. Check it and try again.",
        field: 'currentPassword',
      });
    }
    // One refresh token per user: replacing it signs out every other device
    // while this one keeps its session.
    const refreshToken = randomBytes(64).toString('hex');
    const refreshTokenExpiry = new Date();
    refreshTokenExpiry.setDate(
      refreshTokenExpiry.getDate() + REFRESH_TOKEN_TTL_DAYS,
    );
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        password: await bcrypt.hash(dto.newPassword, SALT_ROUNDS),
        refreshToken,
        refreshTokenExpiry,
      },
    });
    return { refreshToken };
  }

  // Addresses

  listAddresses(userId: string) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: [{ isPrimary: 'desc' }, { createdAt: 'asc' }],
    });
  }

  async createAddress(userId: string, dto: AddressDto) {
    const count = await this.prisma.address.count({ where: { userId } });
    const isPrimary = dto.isPrimary || count === 0;
    return this.prisma.$transaction(async (tx) => {
      if (isPrimary) {
        await tx.address.updateMany({
          where: { userId },
          data: { isPrimary: false },
        });
      }
      return tx.address.create({ data: { ...dto, userId, isPrimary } });
    });
  }

  async updateAddress(userId: string, id: string, dto: AddressDto) {
    await this.ownAddress(userId, id);
    return this.prisma.$transaction(async (tx) => {
      if (dto.isPrimary) {
        await tx.address.updateMany({
          where: { userId },
          data: { isPrimary: false },
        });
      }
      return tx.address.update({ where: { id }, data: dto });
    });
  }

  async setDefaultAddress(userId: string, id: string) {
    await this.ownAddress(userId, id);
    await this.prisma.$transaction([
      this.prisma.address.updateMany({
        where: { userId },
        data: { isPrimary: false },
      }),
      this.prisma.address.update({ where: { id }, data: { isPrimary: true } }),
    ]);
    return this.listAddresses(userId);
  }

  /** Removing the default makes the oldest remaining address the default. */
  async removeAddress(userId: string, id: string) {
    const address = await this.ownAddress(userId, id);
    await this.prisma.address.delete({ where: { id } });
    if (address.isPrimary) {
      const next = await this.prisma.address.findFirst({
        where: { userId },
        orderBy: { createdAt: 'asc' },
      });
      if (next) {
        await this.prisma.address.update({
          where: { id: next.id },
          data: { isPrimary: true },
        });
      }
    }
    return this.listAddresses(userId);
  }

  private async ownAddress(userId: string, id: string) {
    const address = await this.prisma.address.findFirst({
      where: { id, userId },
    });
    if (!address) throw new NotFoundException('Address not found');
    return address;
  }

  // Wishlist

  listWishlist(userId: string) {
    return this.prisma.wishlistItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        product: {
          include: {
            variants: true,
            category: { include: { parent: true } },
          },
        },
      },
    });
  }

  async saveWishlistItem(
    userId: string,
    productId: string,
    dto: WishlistItemDto,
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) throw new NotFoundException('Product not found');
    await this.prisma.wishlistItem.upsert({
      where: { userId_productId: { userId, productId } },
      create: {
        userId,
        productId,
        color: dto.color,
        size: dto.size,
        savedPrice: product.price,
      },
      update: { color: dto.color, size: dto.size },
    });
    return this.listWishlist(userId);
  }

  async setWishlistNotify(userId: string, productId: string, notify: boolean) {
    await this.prisma.wishlistItem.updateMany({
      where: { userId, productId },
      data: { notify },
    });
    return this.listWishlist(userId);
  }

  async removeWishlistItem(userId: string, productId: string) {
    await this.prisma.wishlistItem.deleteMany({ where: { userId, productId } });
    return this.listWishlist(userId);
  }

  /** Adds items saved while logged out; existing items are kept as they are. */
  async mergeWishlist(userId: string, items: WishlistMergeItemDto[]) {
    const products = await this.prisma.product.findMany({
      where: { id: { in: items.map((i) => i.productId) } },
    });
    const price = new Map(products.map((p) => [p.id, p.price]));
    await this.prisma.wishlistItem.createMany({
      data: items
        .filter((i) => price.has(i.productId))
        .map((i) => ({
          userId,
          productId: i.productId,
          color: i.color,
          size: i.size,
          savedPrice: price.get(i.productId)!,
        })),
      skipDuplicates: true,
    });
    return this.listWishlist(userId);
  }
}
