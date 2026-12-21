import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

/**
 * UsersService - Handles all user-related business logic
 *
 * This service:
 * - Injects PrismaService to access the database
 * - Provides CRUD operations for users
 * - Handles errors (like user not found)
 *
 * Dependency Injection:
 * - The constructor receives PrismaService automatically
 * - NestJS creates and provides the PrismaService instance
 * - We can use this.prisma to access database methods
 */
export const PASSWORD_SALT_ROUNDS = 10;

/**
 * Strip credentials and one-time secrets before a user leaves the service.
 */
export function toPublicUser(user: User) {
  /* eslint-disable @typescript-eslint/no-unused-vars */
  const {
    password,
    resetToken,
    resetTokenExpiry,
    resetAttempts,
    refreshToken,
    refreshTokenExpiry,
    ...publicUser
  } = user;
  /* eslint-enable @typescript-eslint/no-unused-vars */
  return publicUser;
}

export type PublicUser = ReturnType<typeof toPublicUser>;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new user
   * @param createUserDto - User data from registration
   * @returns The created user (without password for security)
   */
  async create(createUserDto: CreateUserDto) {
    const user = await this.prisma.user.create({
      data: {
        ...createUserDto,
        email: createUserDto.email.toLowerCase(),
        password: await bcrypt.hash(
          createUserDto.password,
          PASSWORD_SALT_ROUNDS,
        ),
      },
    });

    return toPublicUser(user);
  }

  /**
   * Find all users
   * @returns Array of all users (without passwords)
   */
  async findAll() {
    const users = await this.prisma.user.findMany();
    return users.map(toPublicUser);
  }

  /**
   * Find a single user by ID
   * @param id - User's UUID
   * @returns The user (without password)
   * @throws NotFoundException if user doesn't exist
   */
  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return toPublicUser(user);
  }

  /**
   * Find a user by email (useful for authentication)
   * @param email - User's email address
   * @returns The user (including password for auth verification)
   * @throws NotFoundException if user doesn't exist
   */
  async findByEmail(email: string) {
    const user = await this.findByEmailOrNull(email);

    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }

    return user;
  }

  /**
   * Find a user by email without throwing, so auth flows can respond
   * identically whether or not the account exists.
   */
  findByEmailOrNull(email: string) {
    // Case-insensitive so accounts created before emails were normalised still match.
    return this.prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    });
  }

  /**
   * Update credential and token fields. Internal to auth: these fields are
   * never accepted from request bodies.
   */
  updateCredentials(id: string, data: Prisma.UserUpdateInput) {
    return this.prisma.user.update({ where: { id }, data });
  }

  /**
   * Find a user by reset token (for password reset)
   * @param resetToken - The password reset token
   * @returns The user (including password for auth verification)
   * @returns null if user not found
   */
  async findByResetToken(resetToken: string) {
    const user = await this.prisma.user.findFirst({
      where: { resetToken },
    });

    return user;
  }

  async findByRefreshToken(refreshToken: string) {
    const user = await this.prisma.user.findFirst({
      where: { refreshToken },
    });

    return user;
  }

  /**
   * Update a user
   * @param id - User's UUID
   * @param updateUserDto - Fields to update
   * @returns The updated user (without password)
   * @throws NotFoundException if user doesn't exist
   */
  async update(id: string, updateUserDto: UpdateUserDto) {
    // Check if user exists first
    await this.findOne(id);

    const { password, email, ...rest } = updateUserDto;
    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...rest,
        ...(email && { email: email.toLowerCase() }),
        ...(password && {
          password: await bcrypt.hash(password, PASSWORD_SALT_ROUNDS),
        }),
      },
    });

    return toPublicUser(user);
  }

  /**
   * Delete a user
   * @param id - User's UUID
   * @returns The deleted user (without password)
   * @throws NotFoundException if user doesn't exist
   */
  async remove(id: string) {
    // Check if user exists first
    await this.findOne(id);

    const user = await this.prisma.user.delete({
      where: { id },
    });

    return toPublicUser(user);
  }

  /**
   * Delete multiple users at once
   * @param ids - Array of user UUIDs to delete
   * @returns Count of deleted users
   */
  async bulkRemove(ids: string[]) {
    const result = await this.prisma.user.deleteMany({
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
}
