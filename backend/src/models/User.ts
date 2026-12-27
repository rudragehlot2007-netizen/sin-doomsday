import mongoose, { Document, Schema } from 'mongoose';

export type UserRole = 'participant' | 'admin' | 'super_admin';

export interface IUser extends Document {
  fullName: string;
  email: string;
  phone: string;
  passwordHash?: string;
  role: UserRole;
  emailVerified: boolean;
  refreshTokenHash?: string;
  resetPasswordTokenHash?: string;
  resetPasswordExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      minlength: 7,
      maxlength: 20,
    },
    passwordHash: {
      type: String,
      select: false,
    },
    role: {
      type: String,
      enum: ['participant', 'admin', 'super_admin'],
      default: 'participant',
      required: true,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    refreshTokenHash: {
      type: String,
      select: false,
    },
    resetPasswordTokenHash: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ role: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
