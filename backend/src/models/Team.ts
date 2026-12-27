import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ITeam extends Document {
  teamName: string;
  teamLeaderId: Types.ObjectId;
  eventId: Types.ObjectId;
  memberIds: Types.ObjectId[];
  teamSize: number;
  createdAt: Date;
  updatedAt: Date;
}

const teamSchema = new Schema<ITeam>(
  {
    teamName: { type: String, required: true, trim: true, maxlength: 100 },
    teamLeaderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    memberIds: [{ type: Schema.Types.ObjectId, ref: 'Participant' }],
    teamSize: { type: Number, required: true, min: 1 },
  },
  {
    timestamps: true,
  }
);

teamSchema.index({ eventId: 1, teamName: 1 });
teamSchema.index({ teamLeaderId: 1 });

export const Team = mongoose.model<ITeam>('Team', teamSchema);
