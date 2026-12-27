import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAdminLog extends Document {
  adminId: Types.ObjectId;
  action: string;
  targetCollection: string;
  targetId: string;
  details: Record<string, unknown>;
  ipAddress: string;
  createdAt: Date;
}

const adminLogSchema = new Schema<IAdminLog>(
  {
    adminId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true, trim: true },
    targetCollection: { type: String, required: true, trim: true },
    targetId: { type: String, required: true, trim: true },
    details: { type: Schema.Types.Mixed, default: {} },
    ipAddress: { type: String, required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

adminLogSchema.index({ adminId: 1, createdAt: -1 });
adminLogSchema.index({ targetCollection: 1, targetId: 1 });

export const AdminLog = mongoose.model<IAdminLog>('AdminLog', adminLogSchema);
