import mongoose, { Document, Schema } from 'mongoose';

export type ExhibitorApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface IExhibitor extends Document {
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  description: string;
  industry: string;
  website?: string;
  socialLinks: Record<string, string>;
  logoUrl?: string;
  galleryImages: string[];
  productsAndServices: string[];
  boothNumber?: string;
  applicationStatus: ExhibitorApplicationStatus;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const exhibitorSchema = new Schema<IExhibitor>(
  {
    companyName: { type: String, required: true, trim: true, maxlength: 150 },
    contactPerson: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    industry: { type: String, required: true, trim: true },
    website: { type: String, trim: true },
    socialLinks: { type: Schema.Types.Mixed, default: {} },
    logoUrl: { type: String, trim: true },
    galleryImages: [{ type: String }],
    productsAndServices: [{ type: String }],
    boothNumber: { type: String, trim: true },
    applicationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
    },
    isPublished: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

exhibitorSchema.index({ isPublished: 1, applicationStatus: 1 });
exhibitorSchema.index({ companyName: 1 });

export const Exhibitor = mongoose.model<IExhibitor>('Exhibitor', exhibitorSchema);
