import {
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsNewPassword } from './password.rules';

/**
 * RegisterDto - Defines the structure for user registration
 *
 * - email: Must be a valid email format
 * - password: At least 8 characters with a letter and a number
 * - name: Optional, up to 100 characters
 * - marketingOptIn: Optional, defaults to false (never pre-checked)
 */
export class RegisterDto {
  @ApiProperty({ example: 'jane@example.com' })
  @IsEmail({}, { message: 'Enter a valid email, like name@example.com.' })
  email: string;

  @IsNewPassword()
  password: string;

  @ApiProperty({ example: 'Jane Cooper', required: false })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  name?: string;

  @ApiProperty({ example: false, required: false })
  @IsBoolean()
  @IsOptional()
  marketingOptIn?: boolean;
}
