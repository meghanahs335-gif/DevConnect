import { z } from "zod";

export const updateProfileSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  college: z.string().min(2, "University name is required"),
  gradYear: z.string().regex(/^\d{4}$/, "Graduation year must be a 4-digit year (e.g. 2026)"),
  roleTitle: z.string().min(2, "Role title is required"),
  bio: z.string().max(500, "Bio cannot exceed 500 characters").optional(),
  skills: z.array(z.string()).min(1, "Select or enter at least one skill"),
  githubHandle: z.string().max(50).optional().or(z.literal("")),
  linkedinUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  availableForHackathons: z.boolean().default(true),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
