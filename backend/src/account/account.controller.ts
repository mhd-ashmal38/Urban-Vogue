import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseArrayPipe,
  Patch,
  Post,
  Put,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthRequest } from '../common/types';
import { AccountService } from './account.service';
import {
  AddressDto,
  ChangePasswordDto,
  UpdateProfileDto,
  WishlistItemDto,
  WishlistMergeItemDto,
  WishlistNotifyDto,
} from './dto/account.dto';

@ApiTags('account')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('account')
export class AccountController {
  constructor(private readonly account: AccountService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get my profile and email preferences' })
  getProfile(@Request() req: AuthRequest) {
    return this.account.getProfile(req.user.id);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update my name, phone or email preferences' })
  updateProfile(@Request() req: AuthRequest, @Body() dto: UpdateProfileDto) {
    return this.account.updateProfile(req.user.id, dto);
  }

  @Post('password')
  @ApiOperation({ summary: 'Change my password (logs out other devices)' })
  changePassword(@Request() req: AuthRequest, @Body() dto: ChangePasswordDto) {
    return this.account.changePassword(req.user.id, dto);
  }

  @Get('addresses')
  listAddresses(@Request() req: AuthRequest) {
    return this.account.listAddresses(req.user.id);
  }

  @Post('addresses')
  createAddress(@Request() req: AuthRequest, @Body() dto: AddressDto) {
    return this.account.createAddress(req.user.id, dto);
  }

  @Put('addresses/:id')
  updateAddress(
    @Request() req: AuthRequest,
    @Param('id') id: string,
    @Body() dto: AddressDto,
  ) {
    return this.account.updateAddress(req.user.id, id, dto);
  }

  @Post('addresses/:id/default')
  setDefaultAddress(@Request() req: AuthRequest, @Param('id') id: string) {
    return this.account.setDefaultAddress(req.user.id, id);
  }

  @Delete('addresses/:id')
  removeAddress(@Request() req: AuthRequest, @Param('id') id: string) {
    return this.account.removeAddress(req.user.id, id);
  }

  @Get('wishlist')
  listWishlist(@Request() req: AuthRequest) {
    return this.account.listWishlist(req.user.id);
  }

  @Post('wishlist/merge')
  @ApiOperation({ summary: 'Add items saved while logged out' })
  mergeWishlist(
    @Request() req: AuthRequest,
    @Body(new ParseArrayPipe({ items: WishlistMergeItemDto }))
    items: WishlistMergeItemDto[],
  ) {
    return this.account.mergeWishlist(req.user.id, items);
  }

  @Put('wishlist/:productId')
  saveWishlistItem(
    @Request() req: AuthRequest,
    @Param('productId') productId: string,
    @Body() dto: WishlistItemDto,
  ) {
    return this.account.saveWishlistItem(req.user.id, productId, dto);
  }

  @Patch('wishlist/:productId')
  setWishlistNotify(
    @Request() req: AuthRequest,
    @Param('productId') productId: string,
    @Body() dto: WishlistNotifyDto,
  ) {
    return this.account.setWishlistNotify(req.user.id, productId, dto.notify);
  }

  @Delete('wishlist/:productId')
  removeWishlistItem(
    @Request() req: AuthRequest,
    @Param('productId') productId: string,
  ) {
    return this.account.removeWishlistItem(req.user.id, productId);
  }
}
