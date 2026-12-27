import mongoose, { Document, Schema, Types } from 'mongoose';

export type MediaCategory = 'company_logo' | 'company_gallery' | 'cosplay_reference' | 'participant_submission' | 'event_media';

export interface IMediaAsset extends Document {
  uploadedBy?: Types.ObjectId;
  category: MediaCategory;
  publicId: string;
  url: string;
  secureUrl: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  mimeType: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const mediaAssetSchema = new Schema<IMediaAsset>(
  {
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    category: {
      type: String,
      enum: ['company_logo', 'company_gallery', 'cosplay_reference', 'participant_submission', 'event_media'],
      required: true,
    },
    publicId: { type: String, required: true, unique: true },
    url: { type: String, required: true },
    secureUrl: { type: String, required: true },
    format: { type: String, required: true },
    bytes: { type: Number, required: true },
    width: { type: Number },
    height: { type: Number },
    mimeType: { type: String, required: true },
    isPublic: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

mediaAssetSchema.index({ uploadedBy: 1, category: 1 });

export const MediaAsset = mongoose.model<IMediaAsset>('MediaAsset', mediaAssetSchema);
