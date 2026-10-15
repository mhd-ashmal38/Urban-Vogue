import { Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsNewPassword } from './password.rules';

/**
 * ResetPasswordDto - Set a new password with the token returned by
 * POST /auth/verify-reset-code. The token is single-use and short-lived.
 */
export class ResetPasswordDto {
  @ApiProperty({ example: '9f86d081884c7d65...' })
  @Matches(/^[a-f0-9]{64}$/, {
    message: 'This reset session is invalid. Request a new code.',
  })
  token: string;

  @IsNewPassword()
  password: string;
}
