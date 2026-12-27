import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IParticipant extends Document {
  registrationId: Types.ObjectId;
  userId?: Types.ObjectId;
  fullName: string;
  email: string;
  phone: string;
  collegeOrOrganization: string;
  eventSpecificDetails?: Record<string, unknown>;
  qrCodeToken: string;
  checkedIn: boolean;
  checkInTime?: Date;
  createdAt: Date;
}

const participantSchema = new Schema<IParticipant>(
  {
    registrationId: { type: Schema.Types.ObjectId, ref: 'Registration', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    collegeOrOrganization: { type: String, required: true, trim: true, maxlength: 150 },
    eventSpecificDetails: { type: Schema.Types.Mixed, default: {} },
    qrCodeToken: { type: String, required: true, unique: true },
    checkedIn: { type: Boolean, default: false },
    checkInTime: { type: Date },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

participantSchema.index({ registrationId: 1 });
participantSchema.index({ email: 1 });

export const Participant = mongoose.model<IParticipant>('Participant', participantSchema);
