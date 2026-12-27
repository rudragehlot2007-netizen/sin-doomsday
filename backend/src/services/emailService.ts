import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (!env.email.host || !env.email.user || !env.email.pass) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.email.host,
      port: env.email.port,
      secure: env.email.port === 465,
      auth: {
        user: env.email.user,
        pass: env.email.pass,
      },
    });
  }
  return transporter;
}

export async function sendRegistrationConfirmationEmail(params: {
  to: string;
  fullName: string;
  registrationId: string;
  eventName: string;
  totalAmount: number;
  participantCount: number;
}): Promise<void> {
  const mailer = getTransporter();
  const subject = `SINVERSE DOOMSDAY — Pass Confirmed (${params.registrationId})`;
  const html = `
    <div style="background:#050a08;color:#ecfdf5;padding:24px;font-family:sans-serif;border:1px solid #10b981;">
      <h1 style="color:#10b981;margin:0 0 8px;">SINVERSE DOOMSDAY</h1>
      <p style="color:#6ee7b7;font-size:12px;letter-spacing:2px;">THE WORLD ENDS. THE SINVERSE BEGINS.</p>
      <hr style="border-color:#065f46;margin:16px 0;" />
      <p>Survivor <strong>${params.fullName}</strong>,</p>
      <p>Your registration for <strong>${params.eventName}</strong> is confirmed.</p>
      <ul>
        <li><strong>Registration ID:</strong> ${params.registrationId}</li>
        <li><strong>Participants:</strong> ${params.participantCount}</li>
        <li><strong>Total Paid:</strong> ₹${params.totalAmount} INR</li>
      </ul>
      <p>Log in to your Sinverse Dashboard to view individual participant QR passes.</p>
    </div>
  `;

  if (!mailer) {
    if (env.nodeEnv !== 'test') {
      console.log(`[EmailService] (Dev/Mock) Confirmation email queued for ${params.to}: ${subject}`);
    }
    return;
  }

  await mailer.sendMail({
    from: env.email.from,
    to: params.to,
    subject,
    html,
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  fullName: string;
  resetToken: string;
}): Promise<void> {
  const mailer = getTransporter();
  const resetUrl = `${env.frontendUrl}/reset-password?token=${encodeURIComponent(params.resetToken)}`;
  const subject = 'SINVERSE DOOMSDAY — Password Reset Request';
  const html = `
    <div style="background:#050a08;color:#ecfdf5;padding:24px;font-family:sans-serif;border:1px solid #10b981;">
      <h2 style="color:#10b981;">Password Reset</h2>
      <p>Hello ${params.fullName},</p>
      <p>Use the link below to reset your Sinverse Doomsday password (valid for 30 minutes):</p>
      <p><a href="${resetUrl}" style="color:#34d399;">${resetUrl}</a></p>
    </div>
  `;

  if (!mailer) {
    if (env.nodeEnv !== 'test') {
      console.log(`[EmailService] (Dev/Mock) Reset email queued for ${params.to}`);
    }
    return;
  }

  await mailer.sendMail({
    from: env.email.from,
    to: params.to,
    subject,
    html,
  });
}
