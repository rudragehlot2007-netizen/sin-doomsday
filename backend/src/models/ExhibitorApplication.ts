import mongoose, { Document, Schema } from 'mongoose';

export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface IExhibitorApplication extends Document {
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  companyDescription: string;
  industry: string;
  website?: string;
  socialLinks: Record<string, string>;
  logoUrl?: string;
  exhibitionRequirements?: string;
  boothRequirements?: string;
  applicationStatus: ApplicationStatus;
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const exhibitorApplicationSchema = new Schema<IExhibitorApplication>(
  {
    companyName: { type: String, required: true, trim: true, maxlength: 150 },
    contactPerson: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    companyDescription: { type: String, required: true, trim: true },
    industry: { type: String, required: true, trim: true },
    website: { type: String, trim: true },
    socialLinks: { type: Schema.Types.Mixed, default: {} },
    logoUrl: { type: String, trim: true },
    exhibitionRequirements: { type: String, trim: true },
    boothRequirements: { type: String, trim: true },
    applicationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    adminNotes: { type: String, trim: true },
  },
  {
    timestamps: true,
  }
);

exhibitorApplicationSchema.index({ applicationStatus: 1, createdAt: -1 });
exhibitorApplicationSchema.index({ email: 1 });

export const ExhibitorApplication = mongoose.model<IExhibitorApplication>(
  'ExhibitorApplication',
  exhibitorApplicationSchema
);
