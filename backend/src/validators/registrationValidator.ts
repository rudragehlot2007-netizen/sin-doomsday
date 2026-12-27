import { z } from 'zod';

export const participantInputSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().min(7).max(20),
  collegeOrOrganization: z.string().trim().min(2).max(150),
  eventSpecificDetails: z.record(z.unknown()).optional(),
});

export const createRegistrationSchema = z.object({
  eventSlugOrId: z.string().trim().min(1),
  registrationType: z.enum(['individual', 'team', 'visitor']),
  teamName: z.string().trim().min(2).max(100).optional(),
  participants: z.array(participantInputSchema).min(1).max(10),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
});
