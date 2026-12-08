// packages/core/src/users/users.schema.ts
import { z } from "zod";

export const UserProfileSchema = z.object({
  username: z.string(),
  email: z.email(),
  displayName: z.string(),
  invitationToken: z.string().nullable(),
});

export const UpdateUserProfileSchema = z.object({
  username: z
    .string()
    .min(6, "Username need at least 6 characters")
    .max(32, "Username supports at most 32 characters only")
    .regex(/^[a-z_][a-z0-9_-]+$/, "Invalid username format")
    .optional(),
  email: z.email("Invalid email").max(255).optional(),
  displayName: z.string().min(1, "Display name is required").max(64).optional(),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;
export type UserProfileInput = z.infer<typeof UpdateUserProfileSchema>;