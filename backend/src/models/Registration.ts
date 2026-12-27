import mongoose, { Document, Schema, Types } from 'mongoose';

export type RegistrationType = 'individual' | 'team' | 'visitor';
export type RegistrationPaymentStatus = 'pending' | 'successful' | 'failed' | 'refunded';
export type RegistrationStatus = 'pending' | 'confirmed' | 'cancelled';

export interface IRegistration extends Document {
  registrationId: string;
  userId: Types.ObjectId;
  eventId: Types.ObjectId;
  registrationType: RegistrationType;
  teamId?: Types.ObjectId;
  participantIds: Types.ObjectId[];
  participantCount: number;
  baseEntryFee: number;
  additionalEventFee: number;
  totalAmount: number;
  paymentStatus: RegistrationPaymentStatus;
  registrationStatus: RegistrationStatus;
  qrCodeToken: string;
  idempotencyKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

const registrationSchema = new Schema<IRegistration>(
  {
    registrationId: { type: String, required: true, unique: true, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    registrationType: {
      type: String,
      enum: ['individual', 'team', 'visitor'],
      required: true,
    },
    teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
    participantIds: [{ type: Schema.Types.ObjectId, ref: 'Participant' }],
    participantCount: { type: Number, required: true, min: 1 },
    baseEntryFee: { type: Number, required: true, min: 0 },
    additionalEventFee: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: ['pending', 'successful', 'failed', 'refunded'],
      default: 'pending',
    },
    registrationStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending',
    },
    qrCodeToken: { type: String, required: true, unique: true },
    idempotencyKey: { type: String, sparse: true, unique: true },
  },
  {
    timestamps: true,
  }
);

registrationSchema.index({ userId: 1, createdAt: -1 });
registrationSchema.index({ eventId: 1, registrationStatus: 1 });
registrationSchema.index({ paymentStatus: 1 });

export const Registration = mongoose.model<IRegistration>('Registration', registrationSchema);
