import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Jane Cooper' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ example: '+1 212 555 0148' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  newDropsOptIn?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  marketingOptIn?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  wishlistAlerts?: boolean;
}

export class ChangePasswordDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  newPassword: string;
}

export class AddressDto {
  @ApiPropertyOptional({ example: 'Home' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  label?: string;

  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(100) fullName: string;
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  streetAddress: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  apartment?: string;

  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(100) city: string;
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(100) state: string;
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(20) zipCode: string;
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(60) country: string;
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(30) phone: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}

export class WishlistItemDto {
  @ApiPropertyOptional() @IsOptional() @IsString() color?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() size?: string;
}

export class WishlistNotifyDto {
  @ApiProperty() @IsBoolean() notify: boolean;
}

export class WishlistMergeItemDto extends WishlistItemDto {
  @ApiProperty() @IsString() @IsNotEmpty() productId: string;
}

export const PROFILE_FIELDS = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  newDropsOptIn: true,
  marketingOptIn: true,
  wishlistAlerts: true,
  createdAt: true,
} as const;
