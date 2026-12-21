import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * LoginDto - Defines the structure for user login
 *
 * Password rules are deliberately not enforced here: accounts created under
 * older rules must still be able to log in.
 */
export class LoginDto {
  @ApiProperty({ example: 'jane@example.com' })
  @IsEmail({}, { message: 'Enter a valid email, like name@example.com.' })
  email: string;

  @ApiProperty({ example: 'Wardrobe2026' })
  @IsString()
  @IsNotEmpty({ message: 'Enter your password.' })
  password: string;
}
