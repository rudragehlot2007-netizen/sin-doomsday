import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ISettings extends Document {
  settingKey: string;
  settingValue: unknown;
  updatedBy?: Types.ObjectId;
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    settingKey: { type: String, required: true, unique: true, trim: true },
    settingValue: { type: Schema.Types.Mixed, required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
  }
);

export const Settings = mongoose.model<ISettings>('Settings', settingsSchema);
