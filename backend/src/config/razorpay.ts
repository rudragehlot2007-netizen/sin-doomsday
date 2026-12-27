import Razorpay from 'razorpay';
import { env } from './env.js';

let razorpayInstance: Razorpay | null = null;

export function getRazorpayClient(): Razorpay | null {
  if (!isRazorpayConfigured()) {
    return null;
  }
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: env.razorpay.keyId,
      key_secret: env.razorpay.keySecret,
    });
  }
  return razorpayInstance;
}

export function isRazorpayConfigured(): boolean {
  return Boolean(
    env.razorpay.keyId &&
      env.razorpay.keySecret &&
      !env.razorpay.keyId.includes('sinverse_demo') &&
      !env.razorpay.keyId.includes('your_key_id')
  );
}
