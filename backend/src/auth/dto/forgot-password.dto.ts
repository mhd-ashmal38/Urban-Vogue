import { IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * ForgotPasswordDto - Request a 6-digit password reset code
 *
 * Flow:
 * 1. POST /auth/forgot-password { email } → code emailed (if the account exists)
 * 2. POST /auth/verify-reset-code { email, code } → single-use resetToken
 * 3. POST /auth/reset-password { token, password } → password updated
 */
export class ForgotPasswordDto {
  @ApiProperty({ example: 'jane@example.com' })
  @IsEmail({}, { message: 'Enter a valid email, like name@example.com.' })
  email: string;
}
