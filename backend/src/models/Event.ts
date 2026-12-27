import mongoose, { Document, Schema } from 'mongoose';

export type EventCategory =
  | 'general'
  | 'hackathon'
  | 'esports'
  | 'comic_con'
  | 'cosplay'
  | 'singing'
  | 'dancing';

export type ParticipationType = 'individual' | 'team' | 'both' | 'visitor';
export type EventStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

export interface IEvent extends Document {
  name: string;
  slug: string;
  description: string;
  category: EventCategory;
  startTime: string;
  endTime: string;
  date: Date;
  location: string;
  baseEntryFee: number;
  additionalFee: number;
  participationType: ParticipationType;
  minTeamSize: number;
  maxTeamSize: number;
  maxParticipants: number;
  registrationOpen: boolean;
  status: EventStatus;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['general', 'hackathon', 'esports', 'comic_con', 'cosplay', 'singing', 'dancing'],
      required: true,
    },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    date: { type: Date, required: true },
    location: { type: String, required: true, trim: true },
    baseEntryFee: { type: Number, required: true, min: 0, default: 200 },
    additionalFee: { type: Number, required: true, min: 0, default: 0 },
    participationType: {
      type: String,
      enum: ['individual', 'team', 'both', 'visitor'],
      required: true,
    },
    minTeamSize: { type: Number, default: 1, min: 1 },
    maxTeamSize: { type: Number, default: 1, min: 1 },
    maxParticipants: { type: Number, required: true, min: 1, default: 500 },
    registrationOpen: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ category: 1, status: 1 });
eventSchema.index({ registrationOpen: 1 });

export const Event = mongoose.model<IEvent>('Event', eventSchema);
