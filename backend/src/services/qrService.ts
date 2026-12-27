import crypto from 'node:crypto';
import QRCode from 'qrcode';

export function generateQrToken(prefix = 'SIN'): string {
  const random = crypto.randomBytes(16).toString('hex').toUpperCase();
  return `${prefix}-${random}`;
}

export async function generateQrCodeDataUrl(payload: Record<string, unknown> | string): Promise<string> {
  const text = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 300,
    color: {
      dark: '#10b981',
      light: '#050a08',
    },
  });
}
