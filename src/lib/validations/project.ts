import { z } from "zod";

export const projectCategoryEnum = z.enum([
  "AI & ML",
  "Web Apps",
  "Mobile & IoT",
  "Open Source",
  "Web3 / Crypto",
  "Game Dev",
]);

export const projectStageEnum = z.enum([
  "Idea",
  "Prototyping",
  "In Development",
  "Beta Launch",
  "Hackathon",
]);

export const projectRoleSchema = z.object({
  title: z.string().min(2, "Role title must be at least 2 characters"),
  openSlots: z.number().int().min(1, "At least 1 slot is required").max(10, "Maximum 10 slots"),
  skillsNeeded: z.array(z.string()).default([]),
});

export const createProjectSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100, "Title is too long"),
  tagline: z.string().min(5, "Tagline must be at least 5 characters").max(160, "Tagline is too long"),
  description: z.string().min(20, "Please provide a detailed description (at least 20 characters)"),
  category: projectCategoryEnum,
  stage: projectStageEnum,
  tags: z.array(z.string()).min(1, "Add at least one tech stack tag"),
  githubUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  demoUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  roles: z.array(projectRoleSchema).min(1, "Please define at least one open role for your team"),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
