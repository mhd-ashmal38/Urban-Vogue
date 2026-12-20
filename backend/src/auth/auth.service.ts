import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'crypto';
import {
  PASSWORD_SALT_ROUNDS,
  toPublicUser,
  UsersService,
} from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { VerifyResetCodeDto } from './dto/verify-reset-code.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { EmailService } from '../email/email.service';

export const RESET_CODE_TTL_MINUTES = 10;
const RESET_TOKEN_TTL_MINUTES = 15;
const MAX_RESET_CODE_ATTEMPTS = 5;
export const REFRESH_TOKEN_TTL_DAYS = 7;

/**
 * The reset flow stores one hashed secret in `resetToken`, prefixed with the
 * stage it belongs to, so an emailed code can never be used as a reset token.
 */
const CODE_PREFIX = 'code:';
const TOKEN_PREFIX = 'token:';

const FORGOT_PASSWORD_MESSAGE =
  "If an account exists for that email, we'll send a 6-digit code.";
const INVALID_CODE_MESSAGE =
  'That code is incorrect or has expired. Check the email or request a new code.';
const INVALID_CREDENTIALS_MESSAGE =
  'Email or password is incorrect. Check both and try again.';

const sha256 = (value: string) =>
  createHash('sha256').update(value).digest('hex');

const minutesFromNow = (minutes: number) =>
  new Date(Date.now() + minutes * 60_000);

const safeEqual = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/**
 * Compared against when an email has no account, so a failed login takes the
 * same time whether or not the email is registered.
 */
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
  'urban-vogue-timing-guard',
  PASSWORD_SALT_ROUNDS,
);

/**
 * AuthService - Handles authentication logic
 *
 * - Registers and logs in users (bcrypt password hashes)
 * - Issues short-lived JWT access tokens and rotating refresh tokens
 * - Runs the 3-step password reset: email code → verify → new password
 *
 * Every response that could reveal whether an email is registered
 * (login, forgot password, verify code) is identical for unknown emails.
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private emailService: EmailService,
  ) {}

  /**
   * Register a new user and sign them in.
   * The password is hashed by UsersService.create.
   */
  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmailOrNull(
      registerDto.email,
    );

    if (existingUser) {
      throw new ConflictException(
        'An account with this email already exists. Log in instead.',
      );
    }

    const user = await this.usersService.create(registerDto);
    return this.issueSession(user);
  }

  /**
   * Log in with email and password.
   * The password is checked before account status so an inactive account
   * is only revealed to someone who knows its password.
   */
  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmailOrNull(loginDto.email);

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user?.password ?? DUMMY_PASSWORD_HASH,
    );

    if (!user || !isPasswordValid) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }

    if (!user.isActive) {
      throw new UnauthorizedException(
        'This account is inactive. Contact support to restore access.',
      );
    }

    return this.issueSession(toPublicUser(user));
  }

  private async issueSession<T extends { id: string; email: string }>(user: T) {
    const accessToken = this.generateAccessToken(user.id, user.email);
    const { refreshToken, refreshTokenExpiry } =
      await this.generateRefreshToken(user.id);

    return { user, accessToken, refreshToken, refreshTokenExpiry };
  }

  /**
   * JWT payload: sub (user ID) and email; iat/exp are added by JwtService.
   */
  private generateAccessToken(userId: string, email: string): string {
    return this.jwtService.sign({ sub: userId, email });
  }

  private async generateRefreshToken(
    userId: string,
  ): Promise<{ refreshToken: string; refreshTokenExpiry: Date }> {
    const refreshToken = randomBytes(64).toString('hex');
    const refreshTokenExpiry = new Date();
    refreshTokenExpiry.setDate(
      refreshTokenExpiry.getDate() + REFRESH_TOKEN_TTL_DAYS,
    );

    await this.usersService.updateCredentials(userId, {
      refreshToken,
      refreshTokenExpiry,
    });

    return { refreshToken, refreshTokenExpiry };
  }

  /**
   * Rotate tokens: every use of a refresh token replaces it, so a stolen
   * refresh token works at most once.
   */
  async refreshTokens(refreshTokenDto: RefreshTokenDto) {
    const user = await this.usersService.findByRefreshToken(
      refreshTokenDto.refreshToken,
    );

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (user.refreshTokenExpiry && user.refreshTokenExpiry < new Date()) {
      await this.usersService.updateCredentials(user.id, {
        refreshToken: null,
        refreshTokenExpiry: null,
      });
      throw new UnauthorizedException(
        'Refresh token has expired, please log in again',
      );
    }

    const accessToken = this.generateAccessToken(user.id, user.email);
    const { refreshToken, refreshTokenExpiry } =
      await this.generateRefreshToken(user.id);

    return { accessToken, refreshToken, refreshTokenExpiry };
  }

  async logout(userId: string) {
    await this.usersService.updateCredentials(userId, {
      refreshToken: null,
      refreshTokenExpiry: null,
    });

    return { message: 'Logged out successfully' };
  }

  /**
   * Step 1 of password reset: email a 6-digit code.
   *
   * Requesting again replaces the previous code. The email is sent in the
   * background so the response time doesn't reveal whether the account exists.
   */
  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const user = await this.usersService.findByEmailOrNull(
      forgotPasswordDto.email,
    );

    if (user?.isActive) {
      const code = randomInt(0, 1_000_000).toString().padStart(6, '0');

      await this.usersService.updateCredentials(user.id, {
        resetToken: CODE_PREFIX + sha256(code),
        resetTokenExpiry: minutesFromNow(RESET_CODE_TTL_MINUTES),
        resetAttempts: 0,
      });

      this.emailService
        .sendPasswordResetCode(user.email, code, RESET_CODE_TTL_MINUTES)
        .catch((error: unknown) =>
          this.logger.error('Failed to send password reset code', error),
        );
    }

    return { message: FORGOT_PASSWORD_MESSAGE };
  }

  /**
   * Step 2 of password reset: exchange the code for a single-use reset token.
   * After MAX_RESET_CODE_ATTEMPTS wrong guesses the code is discarded.
   */
  async verifyResetCode({ email, code }: VerifyResetCodeDto) {
    const user = await this.usersService.findByEmailOrNull(email);
    const storedHash = user?.resetToken?.startsWith(CODE_PREFIX)
      ? user.resetToken.slice(CODE_PREFIX.length)
      : null;

    if (
      !user ||
      !storedHash ||
      !user.resetTokenExpiry ||
      user.resetTokenExpiry < new Date()
    ) {
      throw new BadRequestException(INVALID_CODE_MESSAGE);
    }

    if (!safeEqual(sha256(code), storedHash)) {
      const attempts = user.resetAttempts + 1;
      const tooManyAttempts = attempts >= MAX_RESET_CODE_ATTEMPTS;

      await this.usersService.updateCredentials(
        user.id,
        tooManyAttempts
          ? { resetToken: null, resetTokenExpiry: null, resetAttempts: 0 }
          : { resetAttempts: attempts },
      );

      throw new BadRequestException(
        tooManyAttempts
          ? 'Too many incorrect attempts. Request a new code to try again.'
          : INVALID_CODE_MESSAGE,
      );
    }

    const resetToken = randomBytes(32).toString('hex');

    await this.usersService.updateCredentials(user.id, {
      resetToken: TOKEN_PREFIX + sha256(resetToken),
      resetTokenExpiry: minutesFromNow(RESET_TOKEN_TTL_MINUTES),
      resetAttempts: 0,
    });

    return { resetToken };
  }

  /**
   * Step 3 of password reset: set the new password.
   * Clears the reset token and signs out every existing session.
   */
  async resetPassword({ token, password }: ResetPasswordDto) {
    const user = await this.usersService.findByResetToken(
      TOKEN_PREFIX + sha256(token),
    );

    if (!user || !user.resetTokenExpiry || user.resetTokenExpiry < new Date()) {
      throw new BadRequestException(
        'This reset session has expired. Request a new code to try again.',
      );
    }

    await this.usersService.updateCredentials(user.id, {
      password: await bcrypt.hash(password, PASSWORD_SALT_ROUNDS),
      resetToken: null,
      resetTokenExpiry: null,
      resetAttempts: 0,
      refreshToken: null,
      refreshTokenExpiry: null,
    });

    return { message: 'Password updated. Log in with your new password.' };
  }

  /**
   * Used by the JWT strategy for protected routes.
   * Deactivated users lose access immediately, not when their token expires.
   */
  async validateUser(payload: { sub: string }) {
    try {
      const user = await this.usersService.findOne(payload.sub);
      return user.isActive ? user : null;
    } catch {
      return null;
    }
  }
}
