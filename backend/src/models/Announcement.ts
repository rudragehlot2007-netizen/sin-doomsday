import mongoose, { Document, Schema } from 'mongoose';

export type AnnouncementCategory = 'general' | 'schedule' | 'venue' | 'urgent' | 'comic_con';

export interface IAnnouncement extends Document {
  title: string;
  description: string;
  category: AnnouncementCategory;
  isPublished: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const announcementSchema = new Schema<IAnnouncement>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['general', 'schedule', 'venue', 'urgent', 'comic_con'],
      default: 'general',
    },
    isPublished: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

announcementSchema.index({ isPublished: 1, publishedAt: -1 });

export const Announcement = mongoose.model<IAnnouncement>('Announcement', announcementSchema);
