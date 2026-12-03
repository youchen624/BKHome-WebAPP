// apps/web/src/features/auth/auth.service.ts
import { http } from "../../lib/api-client.js";

export interface AuthUser {
  id: number;
  uuid: string;
  email: string;
  username: string;
  displayName: string;
}

export interface LoginInput {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

export const authService = {
  async login(input: LoginInput): Promise<{ user: AuthUser }> {
    return await http<{ user: AuthUser }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({
        identifier: input.identifier,
        password: input.password,
        rememberMe: input.rememberMe,
      }),
    });
  },

  async logout(): Promise<void> {
    try {
      await http("/api/v1/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/login";
    }
  },

  async getMe(): Promise<{ user: AuthUser }> {
    return await http<{ user: AuthUser }>("/api/v1/auth/me");
  },
};
