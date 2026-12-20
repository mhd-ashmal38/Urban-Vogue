import { BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import { CardDto } from './dto/create-order.dto';

/** Test number that is always declined, to exercise the error state. */
export const DECLINED_TEST_CARD = '4000000000000002';

function luhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

function brandOf(digits: string): string {
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Card';
}

/**
 * Simulated payment. Checks the card's format and expiry and returns only
 * the brand and last 4 digits. Nothing is charged or stored.
 */
export function simulateCharge(card: CardDto): {
  brand: string;
  last4: string;
} {
  const digits = card.number.replace(/\s/g, '');
  if (!luhn(digits)) {
    throw new BadRequestException({
      message: 'Check the card number and try again.',
      field: 'number',
    });
  }
  const [mm, yy] = card.expiry.replace(/\s/g, '').split('/').map(Number);
  const now = new Date();
  const expiresAt = new Date(2000 + yy, mm, 1);
  if (mm < 1 || mm > 12 || expiresAt <= now) {
    throw new BadRequestException({
      message: 'This card has expired. Use another card.',
      field: 'expiry',
    });
  }
  if (digits === DECLINED_TEST_CARD) {
    throw new HttpException(
      {
        code: 'CARD_DECLINED',
        message:
          'Your card was declined. Try another card or contact your bank.',
      },
      HttpStatus.PAYMENT_REQUIRED,
    );
  }
  return { brand: brandOf(digits), last4: digits.slice(-4) };
}
