// packages/core/src/auth/auth.schema.ts
import { z } from "zod";

export const RegisterSchema = z.object({
  email: z.email("email invalid").max(255),
  username: z
    .string()
    .min(6, "Username need at least 6 characters")
    .max(32, "Username supports at most 32 characters only")
    .regex(
      /^[a-z_][a-z0-9_-]+$/,
      "Username only supports lowercase letters, numbers, underscores, and dashes, and must start with a letter or underscore",
    ),
  displayName: z.string().min(1, "Display name is required").max(64),
  password: z.string().min(8, "Password need at least 8 characters").max(128),
  inviteToken: z.uuid("Invalid invitation token"),
});

export const LoginSchema = z.object({
  identifier: z.string().min(1, "Please enter email or username"),
  password: z.string().min(1, "Please enter the password"),
  rememberMe: z.boolean().optional().default(false),
});

export const ChangePasswordSchema = z.object({
  oldPassword: z.string().min(1, "Please enter current password"),
  newPassword: z.string().min(8, "New password need at least 8 characters").max(128),
});

export const AuthUserSchema = z.object({
  id: z.number(),
  uuid: z.uuid(),
  email: z.email(),
  username: z.string(),
  displayName: z.string(),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;
export type AuthUser = z.infer<typeof AuthUserSchema>;
