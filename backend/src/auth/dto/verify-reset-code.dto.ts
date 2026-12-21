import { IsEmail, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * VerifyResetCodeDto - Exchange the emailed 6-digit code for a reset token
 */
export class VerifyResetCodeDto {
  @ApiProperty({ example: 'jane@example.com' })
  @IsEmail({}, { message: 'Enter a valid email, like name@example.com.' })
  email: string;

  @ApiProperty({ example: '482913' })
  @Matches(/^\d{6}$/, { message: 'Enter the 6-digit code from the email.' })
  code: string;
}
