import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderStatus } from '@prisma/client';

export class UpdateOrderDto {
  @ApiProperty({ example: 'PROCESSING', enum: OrderStatus, required: false })
  @IsEnum(OrderStatus)
  @IsOptional()
  status?: OrderStatus;

  @ApiPropertyOptional({ example: 'UPS' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  carrier?: string;

  @ApiPropertyOptional({ example: '1Z 999 AA1 0123 4567 84' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  trackingNumber?: string;
}
