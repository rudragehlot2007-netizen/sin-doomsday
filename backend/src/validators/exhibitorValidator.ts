import { z } from 'zod';

export const exhibitorApplicationSchema = z.object({
  companyName: z.string().trim().min(2).max(150),
  contactPerson: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().min(7).max(20),
  companyDescription: z.string().trim().min(10).max(2000),
  industry: z.string().trim().min(2).max(100),
  website: z.string().trim().url().optional().or(z.literal('')),
  socialLinks: z.record(z.string()).optional(),
  logoUrl: z.string().trim().url().optional().or(z.literal('')),
  exhibitionRequirements: z.string().trim().max(1000).optional(),
  boothRequirements: z.string().trim().max(1000).optional(),
});

export const adminExhibitorUpdateSchema = z.object({
  applicationStatus: z.enum(['pending', 'approved', 'rejected']).optional(),
  boothNumber: z.string().trim().max(30).optional(),
  isPublished: z.boolean().optional(),
  adminNotes: z.string().trim().max(1000).optional(),
});
