import { applyDecorators } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

/**
 * Shared rules for any new password (register, reset).
 * bcrypt only uses the first 72 bytes, so longer passwords are rejected.
 */
export function IsNewPassword() {
  return applyDecorators(
    ApiProperty({ example: 'Wardrobe2026' }),
    IsString(),
    MinLength(8, { message: 'Use at least 8 characters for your password.' }),
    MaxLength(72, { message: 'Use 72 characters or fewer for your password.' }),
    Matches(/(?=.*[A-Za-z])(?=.*\d)/, {
      message: 'Use at least one letter and one number in your password.',
    }),
  );
}
