import { z } from "zod";

export const createApplicationSchema = z.object({
  projectId: z.string().uuid("Invalid project ID"),
  roleId: z.string().uuid("Invalid role ID"),
  message: z.string().min(10, "Please provide at least 10 characters explaining your interest and skills"),
});

export const updateApplicationStatusSchema = z.object({
  applicationId: z.string().uuid("Invalid application ID"),
  status: z.enum(["accepted", "rejected"]),
});

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type UpdateApplicationStatusInput = z.infer<typeof updateApplicationStatusSchema>;
