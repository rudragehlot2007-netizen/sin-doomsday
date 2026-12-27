import mongoose, { Document, Schema, Types } from 'mongoose';

export type PaymentMethod = 'online' | 'offline';
export type PaymentGateway = 'razorpay' | 'offline';
export type PaymentStatus = 'pending' | 'successful' | 'failed' | 'refunded';

export interface IPayment extends Document {
  registrationId: Types.ObjectId;
  userId: Types.ObjectId;
  paymentMethod: PaymentMethod;
  paymentGateway: PaymentGateway;
  amount: number;
  currency: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignatureVerified: boolean;
  transactionReference?: string;
  paymentStatus: PaymentStatus;
  verifiedBy?: Types.ObjectId;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    registrationId: { type: Schema.Types.ObjectId, ref: 'Registration', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    paymentMethod: { type: String, enum: ['online', 'offline'], required: true },
    paymentGateway: { type: String, enum: ['razorpay', 'offline'], required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR', uppercase: true },
    razorpayOrderId: { type: String, sparse: true, unique: true },
    razorpayPaymentId: { type: String, sparse: true, unique: true },
    razorpaySignatureVerified: { type: Boolean, default: false },
    transactionReference: { type: String, sparse: true, unique: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'successful', 'failed', 'refunded'],
      default: 'pending',
    },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ registrationId: 1 });
paymentSchema.index({ userId: 1, paymentStatus: 1 });

export const Payment = mongoose.model<IPayment>('Payment', paymentSchema);
