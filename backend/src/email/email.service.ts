import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import * as fs from 'fs';
import * as path from 'path';

const PASSWORD_RESET_TEMPLATE = path.join(
  process.cwd(),
  'templates',
  'password-reset.hbs',
);

/**
 * EmailService - Handles email sending via Nodemailer
 */
@Injectable()
export class EmailService {
  private passwordResetTemplate?: string;

  constructor(private mailerService: MailerService) {}

  /**
   * Send the 6-digit password reset code.
   * @param email - Recipient address
   * @param code - The plain reset code (only its hash is stored)
   * @param expiresInMinutes - Shown in the email copy
   */
  async sendPasswordResetCode(
    email: string,
    code: string,
    expiresInMinutes: number,
  ) {
    const html = this.getPasswordResetTemplate()
      .replace(/\{\{code\}\}/g, code)
      .replace(/\{\{expiresInMinutes\}\}/g, String(expiresInMinutes));

    await this.mailerService.sendMail({
      to: email,
      subject: `${code} is your Urban Vogue reset code`,
      html,
      text: [
        `Your Urban Vogue password reset code is ${code}.`,
        `It expires in ${expiresInMinutes} minutes.`,
        "Didn't ask for this? You can ignore this email — your password stays the same.",
      ].join('\n\n'),
    });
  }

  private getPasswordResetTemplate() {
    this.passwordResetTemplate ??= fs.existsSync(PASSWORD_RESET_TEMPLATE)
      ? fs.readFileSync(PASSWORD_RESET_TEMPLATE, 'utf-8')
      : '<p>Your Urban Vogue reset code is <strong>{{code}}</strong>. It expires in {{expiresInMinutes}} minutes.</p>';
    return this.passwordResetTemplate;
  }
}
