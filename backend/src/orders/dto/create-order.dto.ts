import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DeliveryMethod, PaymentMethod } from '@prisma/client';

/** Simulated card: checked for format, never stored or charged. */
export class CardDto {
  @ApiProperty({ example: '4242 4242 4242 4242' })
  @IsString()
  @Matches(/^[\d ]{12,23}$/)
  number: string;

  @ApiProperty({ example: '08/28' })
  @IsString()
  @Matches(/^\d{2}\s?\/\s?\d{2}$/)
  expiry: string;

  @ApiProperty({ example: '123' })
  @IsString()
  @Matches(/^\d{3,4}$/)
  cvc: string;

  @ApiProperty({ example: 'Jane Cooper' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
}

export class CreateOrderDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  addressId: string;

  @ApiProperty({ enum: DeliveryMethod })
  @IsEnum(DeliveryMethod)
  deliveryMethod: DeliveryMethod;

  @ApiPropertyOptional({ enum: PaymentMethod, default: PaymentMethod.CARD })
  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  /** Required when paying by card; ignored for cash on delivery. */
  @ApiPropertyOptional({ type: CardDto })
  @ValidateIf(
    (o: CreateOrderDto) =>
      (o.paymentMethod ?? PaymentMethod.CARD) === PaymentMethod.CARD,
  )
  @ValidateNested()
  @Type(() => CardDto)
  card?: CardDto;

  /** Total the customer saw; a mismatch returns 409 so they can review. */
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  expectedTotal?: number;
}
