// /apps/api/src/modules/users/users.service.ts
import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db } from "../../db/index.js";

export interface UserProfile {
  username: string;
  email: string;
  displayName: string;
  invitationToken: string;
}

export interface UserProfileInput {
  username: string | null;
  email: string | null;
  displayName: string | null;
}

export const usersService = {
  /**
   * Get user profile
   */
  async getProfile(userId: number): Promise<UserProfile> {
    return ;
  },

  /**
   * Update user profile
   */
  async updateProfile(input: UserProfileInput) {}
};
