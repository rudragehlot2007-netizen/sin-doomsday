import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICheckIn extends Document {
  participantId: Types.ObjectId;
  registrationId: Types.ObjectId;
  qrCodeToken: string;
  checkedInBy: Types.ObjectId;
  checkInTime: Date;
  status: 'checked_in' | 'revoked';
}

const checkInSchema = new Schema<ICheckIn>({
  participantId: {
    type: Schema.Types.ObjectId,
    ref: 'Participant',
    required: true,
    unique: true, // Prevents duplicate check-ins at DB level
  },
  registrationId: { type: Schema.Types.ObjectId, ref: 'Registration', required: true },
  qrCodeToken: { type: String, required: true, unique: true },
  checkedInBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  checkInTime: { type: Date, default: Date.now, required: true },
  status: { type: String, enum: ['checked_in', 'revoked'], default: 'checked_in' },
});

checkInSchema.index({ registrationId: 1 });

export const CheckIn = mongoose.model<ICheckIn>('CheckIn', checkInSchema);
